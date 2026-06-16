import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { Graph } from '@antv/g6';
import type { GraphData, NodeData } from '@antv/g6';
import type { EnterpriseGraphData, EnterpriseNode, EnterpriseStatus } from '../types';

interface RelationshipGraphProps {
  data: EnterpriseGraphData;
  onNodeClick?: (node: EnterpriseNode) => void;
}

interface GraphViewport {
  width: number;
  height: number;
}

interface NodePosition {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  node: EnterpriseNode;
}

const GRAPH_HEIGHT = 660;
const MIN_GRAPH_WIDTH = 960;

const statusPalette: Record<EnterpriseStatus, { fill: string; stroke: string; text: string; pill: string }> = {
  target: { fill: '#ff6b72', stroke: '#ff878e', text: '#ffffff', pill: 'rgba(110, 24, 27, 0.22)' },
  internal: { fill: '#3b8cff', stroke: '#74a8ff', text: '#ffffff', pill: 'rgba(9, 51, 120, 0.24)' },
  pending: { fill: '#ff5a5f', stroke: '#ff1f25', text: '#ffffff', pill: 'rgba(132, 17, 19, 0.24)' },
  external: { fill: '#ffcc33', stroke: '#ffd666', text: '#4b3100', pill: 'rgba(94, 70, 0, 0.18)' },
};

/**
 * 根据当前容器宽高，计算所有节点的布局坐标。
 * 这里使用“固定布局”而不是 G6 自动布局，原因有两个：
 * 1. 业务上需要中间企业永远居中，左右上下游节点固定分布；
 * 2. 节点卡片是 React 覆盖层绘制，必须和箭头共享同一套像素坐标。
 */
function createNodePositions(source: EnterpriseGraphData, viewport: GraphViewport): NodePosition[] {
  const upstreamCount = source.upstream.length;
  const downstreamCount = source.downstream.length;

  const center: NodePosition = {
    id: source.center.id,
    x: viewport.width / 2,
    y: viewport.height / 2,
    width: 226,
    height: 146,
    node: source.center,
  };

  // 左右两侧的水平位置保持固定，避免随着节点数量变化而左右漂移。
  const upstreamX = Math.max(190, viewport.width * 0.2);
  const downstreamX = Math.min(viewport.width - 190, viewport.width * 0.8);

  // 根据节点数量自动计算纵向间距，保证节点不重叠且尽可能均匀分布。
  const buildYList = (count: number) => {
    if (count <= 0) {
      return [] as number[];
    }

    const topPadding = 110;
    const bottomPadding = 110;
    const usableHeight = Math.max(viewport.height - topPadding - bottomPadding, 220);
    const slotHeight = usableHeight / (count + 1);
    const minGap = 132;
    const gap = Math.max(slotHeight, minGap);

    const totalHeight = gap * (count - 1);
    const startY = Math.max(topPadding, viewport.height / 2 - totalHeight / 2);
    const maxStartY = viewport.height - bottomPadding - totalHeight;
    const finalStartY = Math.min(startY, maxStartY);

    return Array.from({ length: count }, (_, index) => finalStartY + index * gap);
  };

  const upstreamYList = buildYList(upstreamCount);
  const downstreamYList = buildYList(downstreamCount);

  return [
    center,
    ...source.upstream.map((node, index) => ({
      id: node.id,
      x: upstreamX,
      y: upstreamYList[index] ?? viewport.height / 2,
      width: node.status === 'pending' ? 158 : 214,
      height: node.status === 'pending' ? 136 : 126,
      node,
    })),
    ...source.downstream.map((node, index) => ({
      id: node.id,
      x: downstreamX,
      y: downstreamYList[index] ?? viewport.height / 2,
      width: node.status === 'pending' ? 158 : 214,
      height: node.status === 'pending' ? 136 : 126,
      node,
    })),
  ];
}

/**
 * 构造 G6 需要的最小数据结构。
 * 这里的 G6 画布只负责承载、拖拽、缩放等交互能力，
 * 真正的节点样式由 React 覆盖层负责渲染。
 */
function createGraphData(positions: NodePosition[]): GraphData {
  const nodes: NodeData[] = positions.map((item) => ({
    id: item.id,
    type: 'rect',
    style: {
      x: item.x,
      y: item.y,
      size: [item.width, item.height],
      radius: 28,
      fill: 'rgba(255,255,255,0.01)',
      stroke: 'rgba(255,255,255,0)',
      lineWidth: 0,
    },
  }));

  return { nodes, edges: [] };
}

/**
 * 计算节点边缘锚点。
 * 箭头不是连接节点中心，而是连接到卡片左右边缘，
 * 这样能避免箭头穿过卡片主体。
 */
function getAnchorPoint(item: NodePosition, side: 'left' | 'right') {
  const offset = item.width / 2 - 10;
  const x = side === 'left' ? item.x - offset : item.x + offset;
  return { x, y: item.y };
}

/**
 * 使用贝塞尔曲线绘制节点之间的流向。
 * 上游流向使用蓝色，下游流向使用黄色，符合页面图例说明。
 */
function createArrowPath(source: NodePosition, target: NodePosition) {
  const sourceAnchor = getAnchorPoint(source, source.x < target.x ? 'right' : 'left');
  const targetAnchor = getAnchorPoint(target, source.x < target.x ? 'left' : 'right');
  const delta = Math.abs(targetAnchor.x - sourceAnchor.x);
  const controlOffset = Math.max(36, delta * 0.18);

  return `M ${sourceAnchor.x} ${sourceAnchor.y} C ${sourceAnchor.x + controlOffset} ${sourceAnchor.y}, ${targetAnchor.x - controlOffset} ${targetAnchor.y}, ${targetAnchor.x} ${targetAnchor.y}`;
}

/**
 * 单个企业节点卡片。
 * 说明：
 * 1. 外层 div 负责定位和视觉样式；
 * 2. 内层 button 负责点击；
 * 3. 由于需要完整显示文字，这里采用信息优先的卡片布局。
 */
function EnterpriseCard({ item, onClick }: { item: NodePosition; onClick?: () => void }) {
  const palette = statusPalette[item.node.status];
  const className = [
    'enterprise-card',
    `enterprise-card--${item.node.status}`,
    item.node.status === 'target' ? 'enterprise-card--center' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const style = {
    left: `${item.x}px`,
    top: `${item.y}px`,
    width: `${item.width}px`,
    height: `${item.height}px`,
    '--card-fill': palette.fill,
    '--card-stroke': palette.stroke,
    '--card-text': palette.text,
    '--card-pill': palette.pill,
  } as CSSProperties;

  return (
    <div className={className} style={style}>
      <div className="enterprise-card__glow" />
      <button
        type="button"
        className="enterprise-card__surface"
        onClick={onClick}
        aria-label={`查看 ${item.node.name} 的企业详情`}
      >
        <div className="enterprise-card__name">{item.node.name}</div>
        <div className="enterprise-card__tag">{item.node.tag}</div>
        <div className="enterprise-card__info">
          <div className="enterprise-card__row">
            <span className="enterprise-card__label">客户经理</span>
            <span className="enterprise-card__value">
              {item.node.manager}
              {item.node.customerNo !== 'N/A' ? ` / ${item.node.customerNo}` : ''}
            </span>
          </div>
          <div className="enterprise-card__row">
            <span className="enterprise-card__label">客群</span>
            <span className="enterprise-card__value">{item.node.segment}</span>
          </div>
        </div>
      </button>
    </div>
  );
}

export function RelationshipGraph({ data, onNodeClick }: RelationshipGraphProps) {
  const graphHostRef = useRef<HTMLDivElement | null>(null);
  const graphRef = useRef<Graph | null>(null);
  const [viewport, setViewport] = useState<GraphViewport>({ width: MIN_GRAPH_WIDTH, height: GRAPH_HEIGHT });

  // 布局和箭头都依赖这份 positions，所以先计算一次，再分别用于画布和覆盖层。
  const positions = useMemo(() => createNodePositions(data, viewport), [data, viewport]);
  const graphData = useMemo(() => createGraphData(positions), [positions]);
  const centerNode = positions[0];
  const upstreamNodes = positions.filter((item) => item.x < centerNode.x);
  const downstreamNodes = positions.filter((item) => item.x > centerNode.x);

  // 监听容器尺寸变化，保证图形在不同屏幕宽度下仍然居中显示。
  useEffect(() => {
    if (!graphHostRef.current) {
      return;
    }

    const updateViewport = () => {
      const width = Math.max(graphHostRef.current?.clientWidth ?? MIN_GRAPH_WIDTH, MIN_GRAPH_WIDTH);
      setViewport({ width, height: GRAPH_HEIGHT });
    };

    updateViewport();
    window.addEventListener('resize', updateViewport);

    return () => {
      window.removeEventListener('resize', updateViewport);
    };
  }, []);

  // 初始化 G6 画布。
  // 这里不依赖 G6 做节点渲染，只用它提供交互底盘，避免复杂业务卡片和库内部样式相互冲突。
  useEffect(() => {
    if (!graphHostRef.current) {
      return;
    }

    if (!graphRef.current) {
      graphRef.current = new Graph({
        container: graphHostRef.current,
        width: viewport.width,
        height: viewport.height,
        animation: true,
        data: graphData,
        node: {
          style: {
            label: false,
          },
        },
        edge: {
          type: 'polyline',
        },
        behaviors: ['drag-canvas', 'zoom-canvas'],
      });
    } else {
      graphRef.current.setSize(viewport.width, viewport.height);
      graphRef.current.setData(graphData);
    }

    graphRef.current.render();
  }, [graphData, viewport]);

  // 组件卸载时销毁图实例，避免残留事件和内存泄漏。
  useEffect(() => {
    return () => {
      graphRef.current?.destroy();
      graphRef.current = null;
    };
  }, []);

  return (
    <div className="relationship-graph">
      {/* G6 画布底层，只负责交互底盘和拖拽缩放能力 */}
      <div className="relationship-graph__canvas" ref={graphHostRef} />

      {/* 自绘箭头层：通过 SVG 保证箭头方向、颜色和曲线完全可控 */}
      <svg className="relationship-graph__arrows" viewBox={`0 0 ${viewport.width} ${viewport.height}`} preserveAspectRatio="none">
        <defs>
          <marker id="arrow-blue" markerWidth="10" markerHeight="10" refX="8" refY="3.5" orient="auto">
            <path d="M 0 0 L 8 3.5 L 0 7 Z" fill="#3b8cff" />
          </marker>
          <marker id="arrow-yellow" markerWidth="10" markerHeight="10" refX="8" refY="3.5" orient="auto">
            <path d="M 0 0 L 8 3.5 L 0 7 Z" fill="#ffcc33" />
          </marker>
        </defs>

        {upstreamNodes.map((item) => (
          <path
            key={`up-${item.id}`}
            d={createArrowPath(item, centerNode)}
            className="relationship-graph__path relationship-graph__path--upstream"
            markerEnd="url(#arrow-blue)"
          />
        ))}

        {downstreamNodes.map((item) => (
          <path
            key={`down-${item.id}`}
            d={createArrowPath(centerNode, item)}
            className="relationship-graph__path relationship-graph__path--downstream"
            markerEnd="url(#arrow-yellow)"
          />
        ))}
      </svg>

      {/* React 覆盖层：真正承载企业卡片内容，并负责点击交互 */}
      <div className="relationship-graph__overlay">
        {positions.map((item) => (
          <EnterpriseCard key={item.id} item={item} onClick={() => onNodeClick?.(item.node)} />
        ))}
      </div>
    </div>
  );
}
