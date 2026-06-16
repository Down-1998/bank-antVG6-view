# bank-g6-echarts

一个基于 React、Ant Design、G6 和 ECharts 的企业资金关系可视化演示项目。

页面围绕“企业资金地图”场景展开，支持企业检索、上下游关系展示、统计指标查看、图表分析、节点详情弹窗，以及图片上传预览，适合用于银行客户经理、产业链关系分析、企业交易画像等场景的前端原型演示。

## 功能特性

- 企业搜索与快捷选择
- 企业上下游关系图展示
- 按月 / 按年切换统计视角
- 交易指标卡片与汇总信息展示
- 图表化展示交易趋势与分类占比
- 点击企业节点查看详情
- 本地图片上传与预览

## 技术栈

- React 18
- TypeScript
- Vite 5
- Ant Design 5
- @antv/g6
- ECharts

## 本地开发

安装依赖：

```bash
npm install
```

启动开发环境：

```bash
npm run dev
```

默认情况下，Vite 会在本地启动开发服务。

## 构建项目

执行生产构建：

```bash
npm run build
```

本地预览构建结果：

```bash
npm run preview
```

## 当前实现说明

- 当前页面数据来自本地 `mockData`，适合演示和联调前的原型阶段
- 上传功能目前为前端本地预览，不会自动提交到服务端
- 关系图交互基于 G6，节点内容使用 React 覆盖层渲染
- 统计图表用于展示企业交易趋势和结构分布

## 目录结构

```text
src/
  components/
    EnterpriseDetailModal.tsx
    GraphLegend.tsx
    RelationshipGraph.tsx
    StatCharts.tsx
  App.tsx
  main.tsx
  mockData.ts
  styles.css
  types.ts
```

## 后续可扩展方向

- 接入真实企业检索接口
- 接入关系图与资金流水后端数据
- 增加筛选条件、缩放控制和导出能力
- 支持节点分组、风险标记和更多业务标签
- 对接图片识别或附件解析能力

## 适用场景

- 银行对公客户经理工作台原型
- 企业产业链上下游关系分析
- 客户资金流向与交易画像可视化
- 营销机会挖掘与客户拓展辅助展示
