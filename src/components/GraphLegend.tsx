const legendItems = [
  { label: '搜索企业（红色）', color: '#ff6b72', type: 'dot' },
  { label: '上游企业（蓝色）', color: '#3b8cff', type: 'dot' },
  { label: '下游企业（黄色）', color: '#ffcc33', type: 'dot' },
  { label: '上游流向（蓝色）', color: '#3b8cff', type: 'line' },
  { label: '下游流向（黄色）', color: '#ffcc33', type: 'line' },
] as const;

export function GraphLegend() {
  return (
    <div className="graph-legend">
      <div className="graph-legend__title">图例说明</div>
      {legendItems.map((item) => (
        <div className="graph-legend__item" key={item.label}>
          {item.type === 'dot' ? (
            <span className="graph-legend__dot" style={{ background: item.color }} />
          ) : (
            <span className="graph-legend__line" style={{ color: item.color }} />
          )}
          <span>{item.label}</span>
        </div>
      ))}
    </div>
  );
}
