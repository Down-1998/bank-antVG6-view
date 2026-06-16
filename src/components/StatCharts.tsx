import { useEffect, useRef } from 'react';
import * as echarts from 'echarts';
import { Card } from 'antd';
import type { EnterpriseProfile } from '../types';

interface StatChartsProps {
  profile: EnterpriseProfile;
  periodLabel: string;
}

export function StatCharts({ profile, periodLabel }: StatChartsProps) {
  const trendRef = useRef<HTMLDivElement | null>(null);
  const pieRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!trendRef.current || !pieRef.current) {
      return;
    }

    const trendChart = echarts.init(trendRef.current);
    const pieChart = echarts.init(pieRef.current);

    trendChart.setOption({
      grid: { left: 24, right: 18, top: 24, bottom: 24 },
      xAxis: {
        type: 'category',
        boundaryGap: false,
        data: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'],
        axisLine: { lineStyle: { color: '#cfd8e3' } },
        axisLabel: { color: '#6b7280' },
      },
      yAxis: {
        type: 'value',
        splitLine: { lineStyle: { color: 'rgba(15, 23, 42, 0.08)' } },
        axisLabel: { color: '#6b7280' },
      },
      tooltip: { trigger: 'axis' },
      series: [
        {
          data: profile.monthlyTrend,
          type: 'line',
          smooth: true,
          symbol: 'circle',
          symbolSize: 8,
          lineStyle: { width: 3, color: '#ff7a45' },
          itemStyle: { color: '#ff7a45' },
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: 'rgba(255, 122, 69, 0.3)' },
              { offset: 1, color: 'rgba(255, 122, 69, 0.02)' },
            ]),
          },
        },
      ],
    });

    pieChart.setOption({
      tooltip: { trigger: 'item' },
      legend: {
        bottom: 0,
        icon: 'circle',
        textStyle: { color: '#6b7280' },
      },
      series: [
        {
          type: 'pie',
          radius: ['48%', '72%'],
          center: ['50%', '42%'],
          itemStyle: {
            borderRadius: 10,
            borderColor: '#fff',
            borderWidth: 2,
          },
          label: { show: false },
          emphasis: { scale: true },
          data: profile.categoryShare,
          color: ['#ff6b72', '#3b8cff', '#ffcc33', '#52c41a'],
        },
      ],
    });

    const resize = () => {
      trendChart.resize();
      pieChart.resize();
    };

    window.addEventListener('resize', resize);
    return () => {
      window.removeEventListener('resize', resize);
      trendChart.dispose();
      pieChart.dispose();
    };
  }, [profile]);

  return (
    <div className="chart-grid">
      <Card className="chart-card" bordered={false}>
        <div className="chart-card__header">
          <span>交易走势</span>
          <span>{periodLabel}</span>
        </div>
        <div className="chart-card__body" ref={trendRef} />
      </Card>
      <Card className="chart-card" bordered={false}>
        <div className="chart-card__header">
          <span>资金场景分布</span>
          <span>结构占比</span>
        </div>
        <div className="chart-card__body" ref={pieRef} />
      </Card>
    </div>
  );
}
