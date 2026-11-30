import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Tabs } from 'radix-ui';
import { BarTrendChart, TrendLineChart } from '../components/charts';
import { DashboardPanel, MetricCard, SectionTitle } from '../components/common';
import { getOverviewData } from '../services';
import { useDashboardStore } from '../store';
import type { OverviewData } from '../types';
import { cn } from '../utils/cn';

type AnalyticsSection = 'generation' | 'power' | 'revenue';

const isSection = (value: string | undefined): value is AnalyticsSection =>
  value === 'generation' || value === 'power' || value === 'revenue';

const sections = [
  { value: 'generation', label: '发电分析' },
  { value: 'power', label: '功率与负荷' },
  { value: 'revenue', label: '收益分析' },
] as const satisfies readonly { value: AnalyticsSection; label: string }[];

export function AnalyticsPage() {
  const { section } = useParams<{ section?: string }>();
  const navigate = useNavigate();
  const siteId = useDashboardStore((state) => state.siteId);
  const [data, setData] = useState<OverviewData>();
  const activeSection: AnalyticsSection = isSection(section) ? section : 'generation';

  useEffect(() => {
    let active = true;
    void getOverviewData(siteId).then((nextData) => {
      if (active) setData(nextData);
    });
    return () => {
      active = false;
    };
  }, [siteId]);

  return (
    <main className="auxiliary-page min-h-full px-6 pb-7 pt-5 text-text max-lg:px-4">
      <div className="mb-4">
        <SectionTitle title="数据分析" subtitle="发电、负荷与收益数据对比" />
      </div>
      <DashboardPanel
        className="auxiliary-panel rounded-md bg-surface"
        headerClassName="min-h-[40px] mb-4 pb-3 border-b border-border"
        title={<h2 className="m-0 text-[18px] font-[650] text-text">能源数据分析</h2>}
      >
        <Tabs.Root
          value={activeSection}
          onValueChange={(next) => navigate(`/analytics/${next}`)}
          activationMode="manual"
        >
          <Tabs.List
            aria-label="数据分析维度"
            className="mb-4 flex gap-1 overflow-x-auto rounded-sm border border-border bg-surface-raised p-1"
          >
            {sections.map(({ value, label }) => (
              <Tabs.Trigger
                key={value}
                value={value}
                className={cn(
                  'min-h-[36px] min-w-[120px] rounded-md border border-transparent px-[14px] py-[7px] text-[13px]',
                  value === activeSection
                    ? 'border-success/40 bg-primary-soft text-primary'
                    : 'text-text-secondary hover:text-text',
                )}
              >
                {label}
              </Tabs.Trigger>
            ))}
          </Tabs.List>

          <Tabs.Content value="generation" className="min-h-[390px]">
            <div className="analytics-metrics mb-4 grid grid-cols-3 gap-4 max-[680px]:grid-cols-2">
              <MetricCard
                label="今日发电量"
                value={data?.todayValues.find((item) => item.id === 'generation')?.value.toFixed(1) ?? '—'}
                unit="kWh"
                tone="positive"
              />
              <MetricCard label="装机容量" value={data?.assets.pvCapacityMw ?? '—'} unit="MW" />
              <MetricCard label="辐照度" value={data?.environment.irradianceWm2 ?? '—'} unit="W/m²" />
            </div>
            <BarTrendChart data={data?.generation7d ?? []} title="近 7 日发电量" height={320} unit="kWh" />
          </Tabs.Content>

          <Tabs.Content value="power" className="min-h-[390px]">
            <div className="grid grid-cols-2 gap-4 max-lg:grid-cols-1">
              <div className="rounded-sm border border-border p-3">
                <h3 className="m-0 mb-2 text-[14px] text-text-secondary">光伏功率</h3>
                <TrendLineChart data={data?.power24h ?? []} title="光伏功率" height={280} unit="kW" />
              </div>
              <div className="rounded-sm border border-border p-3">
                <h3 className="m-0 mb-2 text-[14px] text-text-secondary">负荷功率</h3>
                <TrendLineChart data={data?.load24h ?? []} title="负荷功率" height={280} unit="kW" />
              </div>
            </div>
          </Tabs.Content>

          <Tabs.Content value="revenue" className="min-h-[390px]">
            <div className="analytics-metrics mb-4 grid grid-cols-3 gap-4 max-[680px]:grid-cols-2">
              <MetricCard
                label="今日收益"
                value={data?.todayValues.find((item) => item.id === 'revenue')?.value.toLocaleString('zh-CN') ?? '—'}
                unit="元"
                tone="positive"
              />
              <MetricCard label="绿电收益占比" value={data?.revenueComposition[0]?.value ?? '—'} unit="%" />
              <MetricCard label="碳收益占比" value={data?.revenueComposition[2]?.value ?? '—'} unit="%" />
            </div>
            <BarTrendChart data={data?.revenue7d ?? []} title="近 7 日收益" height={320} unit="元" />
          </Tabs.Content>
        </Tabs.Root>
      </DashboardPanel>
    </main>
  );
}
