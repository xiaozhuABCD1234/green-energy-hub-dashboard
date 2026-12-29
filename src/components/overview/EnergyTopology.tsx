import type { ComponentType, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import {
  BatteryCharging,
  BatteryMedium,
  Bot,
  PanelsTopLeft as SolarPanel,
  ServerCog,
  UtilityPole,
  Zap,
} from 'lucide-react';
import { deviceStatusLabels } from '../../config/statusLabels';
import type { GridFlowDirection, OverviewAssets, OverviewEnvironment, StorageMode, TopologyNode } from '../../types';

interface EnergyTopologyProps {
  nodes: TopologyNode[];
  assets: OverviewAssets;
  onSelect: (deviceId: string, displayName: string) => void;
}

interface CampusDeviceProps {
  className: string;
  icon: ComponentType<{ 'aria-hidden'?: boolean }>;
  label: string;
  value?: ReactNode;
  node?: TopologyNode;
  onSelect: EnergyTopologyProps['onSelect'];
}

const formatNodeValue = (node?: TopologyNode): string =>
  !node || node.value === undefined ? '运行正常' : `${node.value.toLocaleString('zh-CN')} ${node.unit ?? ''}`.trim();

function CampusDevice({ className, icon: Icon, label, value, node, onSelect }: CampusDeviceProps) {
  const content = (
    <>
      <span className="campus-device__icon">
        <Icon aria-hidden={true} />
      </span>
      <span className="campus-device__copy">
        <strong>{label}</strong>
        <small>{value ?? formatNodeValue(node)}</small>
      </span>
      {node && (
        <em className={`campus-device__status campus-device__status--${node.status}`}>
          {deviceStatusLabels[node.status]}
        </em>
      )}
    </>
  );
  return node ? (
    <button
      className={`campus-device ${className}`}
      type="button"
      aria-label={`查看${node.name}详情`}
      onClick={() => onSelect(node.id, node.name)}
    >
      {content}
    </button>
  ) : (
    <article className={`campus-device ${className}`}>{content}</article>
  );
}

/** 面板头里的园区环境行：天气与辐照放在场景上方一行，不占场景高度。 */
export function TopologyEnvironment({ environment }: { environment: OverviewEnvironment }) {
  return (
    <div
      className="energy-topology__environment flex flex-wrap items-center gap-x-3 whitespace-nowrap text-[16px] text-text-secondary"
      aria-label="园区环境数据"
    >
      <span className="energy-topology__environment-optional">
        {environment.weather} · 辐照 {environment.irradianceWm2.toLocaleString('zh-CN')} W/m²
      </span>
      <span>
        {environment.temperatureRangeC[0]}–{environment.temperatureRangeC[1]}℃ · 湿度 {environment.humidityPercent}%
      </span>
      <span className="energy-topology__environment-optional">风速 {environment.windSpeedMs} m/s</span>
    </div>
  );
}

/** 能源流图例：储能与电网两项同时反映当前流向（充电/放电、购电/上网）。 */
export function TopologyFlowLegend({ assets }: { assets: OverviewAssets }) {
  return (
    <div className="topology-legend flex flex-wrap items-center gap-x-3" aria-label="能源流图例">
      <span>
        <i className="energy-flow-key energy-flow-key--pv" />
        光伏发电
      </span>
      <span>
        <i className="energy-flow-key energy-flow-key--storage" />
        {assets.storageMode === 'charging' ? '储能充电' : '储能放电'}
      </span>
      <span>
        <i className="energy-flow-key energy-flow-key--grid" />
        {assets.gridFlowDirection === 'import' ? '电网购电' : '余电上网'}
      </span>
    </div>
  );
}

type FlowKind = 'dc' | 'ac' | 'communication' | `grid-${GridFlowDirection}` | `storage-${StorageMode}`;

interface FlowLineProps {
  kind: FlowKind;
  className: string;
  layout?: 'vertical' | 'horizontal';
}

/** 能流线：SVG 线段复用既有的描边虚线动画，百分比端点跟随所在单元格伸缩。 */
function FlowLine({ kind, className, layout = 'vertical' }: FlowLineProps) {
  const flowClass =
    kind === 'dc' || kind === 'ac' || kind === 'communication'
      ? `campus-flow campus-flow--${kind} energy-flow energy-flow--${kind}`
      : `campus-flow energy-flow energy-flow--${kind}`;
  return layout === 'vertical' ? (
    <svg className={`topology-flow topology-flow--v ${className}`} width="3" height="100%" aria-hidden="true">
      <line className={flowClass} x1="1.5" y1="0" x2="1.5" y2="100%" />
    </svg>
  ) : (
    <svg className={`topology-flow topology-flow--h ${className}`} width="100%" height="3" aria-hidden="true">
      <line className={flowClass} x1="0" y1="1.5" x2="100%" y2="1.5" />
    </svg>
  );
}

/** 单排光伏支架（局部画布 267×132）。 */
function SolarRack({ x = 0, y = 0 }: { x?: number; y?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path className="campus-solar-shadow" d="M10 102 244 102 267 119 31 119Z" />
      <path className="campus-solar-stand" d="M34 94v38m190-38v38M21 132h222" />
      <path className="campus-solar-panel" d="M0 88 42 0h220l-33 88Z" />
      {/* 组件格线：4 道横线 × 8 道竖线，沿面板的斜边收口 */}
      {[1, 2, 3, 4].map((row) => (
        <path key={`row-${row}`} d={`M${(row * 42) / 5} ${88 - (row * 88) / 5}H${262 - (row * 33) / 5}`} />
      ))}
      {[1, 2, 3, 4, 5, 6, 7, 8].map((column) => (
        <path key={`column-${column}`} d={`M${(column * 229) / 9} 88 ${42 + (column * 220) / 9} 0`} />
      ))}
      <path className="campus-solar-highlight" d="M8 82 46 7h207" />
    </g>
  );
}

interface SolarField {
  variant: 'wide' | 'single' | 'double' | 'triple';
  viewBox: string;
  racks: ReadonlyArray<readonly [number, number]>;
}

/** 光伏地块的四种纵深：地块越"高"，阵列排数越多，把高度吃满而不是在顶上留天空；
 * 画布顶部预留 24 单位天空给地平线。显示哪一种由 CSS 按地块长宽比决定。 */
const solarFields: SolarField[] = [
  {
    variant: 'wide',
    viewBox: '0 0 564 156',
    racks: [
      [0, 24],
      [297, 24],
    ],
  },
  { variant: 'single', viewBox: '0 0 267 156', racks: [[0, 24]] },
  {
    variant: 'double',
    viewBox: '-14 0 281 274',
    racks: [
      [14, 24],
      [0, 142],
    ],
  },
  {
    variant: 'triple',
    viewBox: '0 0 267 392',
    racks: [
      [0, 24],
      [0, 142],
      [0, 260],
    ],
  },
];

const treePositions = [
  ['4px', '18px', 'calc(100% - 30px)', 'calc(100% - 16px)'],
  ['calc(100% - 30px)', 'calc(100% - 16px)'],
  ['calc(100% - 30px)', 'calc(100% - 16px)'],
];

/** 一块光伏地块：地面、地块轮廓、道路与树木都跟随地平线，阵列立在地块底部。 */
function SolarBay({ index }: { index: number }) {
  return (
    <div className={`topology-solar topology-solar--${String.fromCharCode(97 + index)}`}>
      <div className="topology-solar__box">
        <div className="topology-solar__layer">
          <div className="topology-ground" aria-hidden="true" />
          <div className="campus-plot-tile" aria-hidden="true" />
          {index < 2 && <div className="topology-road topology-road--vertical" aria-hidden="true" />}
          {treePositions[index]!.map((left) => (
            <svg key={left} className="campus-tree" style={{ left }} viewBox="0 0 22 38" aria-hidden="true">
              <path d="M11 16v21" />
              <circle cx="11" cy="10" r="8.5" />
            </svg>
          ))}
          {solarFields.map((field) => (
            <svg
              key={field.variant}
              className={`campus-field campus-field--${field.variant}`}
              viewBox={field.viewBox}
              preserveAspectRatio="xMidYMax meet"
              aria-hidden="true"
            >
              <g className={`campus-solar-field ${field.variant === 'single' ? 'campus-solar-rack' : ''}`}>
                {field.racks.map(([x, y], rackIndex) => (
                  <SolarRack key={rackIndex} x={x} y={y} />
                ))}
              </g>
            </svg>
          ))}
        </div>
      </div>
    </div>
  );
}

function GridTower() {
  return (
    <svg className="campus-tower" viewBox="-40 -8 110 180" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
      <g className="campus-grid-tower-art">
        <path className="campus-tower-shadow" d="M-32 158 48 158 65 169-18 169Z" />
        <path
          className="campus-tower-frame"
          d="M7 0-30 158M7 0l40 158M-22 126h59M-15 96h45M-9 65h33M-2 34h18M-30 158 30 96-15 96 37 158M-15 126 24 65-9 65 37 126M-34 49H48M-25 58-6 34M39 58 18 34"
        />
        <path className="campus-tower-wire" d="M-34 49C-85 40-120 43-160 55M48 49c55-10 91-7 125 4" />
      </g>
    </svg>
  );
}

/** 设备机柜（局部画布 66/94 宽、98 高，含投影）。 */
function Cabinet({ wide = false }: { wide?: boolean }) {
  const width = wide ? 94 : 66;
  return (
    <svg
      className="topology-cell__cabinet"
      viewBox={wide ? '-10 0 138 100' : '-10 0 110 100'}
      preserveAspectRatio="xMidYMax meet"
      aria-hidden="true"
    >
      <g className="campus-equipment-cabinet">
        <path className="campus-cabinet-shadow" d={`M-8 91 ${width + 19} 91 ${width + 29} 98 2 98Z`} />
        <path className="campus-cabinet-top" d={`M0 12 15 0h${width}L${width} 12Z`} />
        <path className="campus-cabinet-side" d={`M${width} 12  ${width + 15} 0v76L${width} 88Z`} />
        <path className="campus-cabinet-front" d={`M0 12h${width}v76H0Z`} />
        <rect className="campus-cabinet-screen" x="10" y="23" width="12" height="7" rx="1" />
        <path
          className="campus-cabinet-vents"
          d={`M9 43h${width - 18}M9 50h${width - 18}M9 57h${width - 18}M9 70h${width - 18}`}
        />
        {wide && (
          <>
            <rect className="campus-cabinet-door" x="45" y="18" width="37" height="59" rx="2" />
            <circle className="campus-cabinet-meter" cx="63" cy="37" r="8" />
          </>
        )}
      </g>
    </svg>
  );
}

/** 渐变与投影滤镜全场景共用一份（SVG 的 id 在文档内全局可见）。 */
function SceneDefs() {
  return (
    <svg className="topology-defs" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="solar-blue" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" className="scene-solar-1" />
          <stop offset=".55" className="scene-solar-2" />
          <stop offset="1" className="scene-solar-3" />
        </linearGradient>
        <linearGradient id="cabinet-front" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" className="scene-cabinet-front-1" />
          <stop offset="1" className="scene-cabinet-front-2" />
        </linearGradient>
        <filter id="campus-soft-shadow" x="-30%" y="-30%" width="160%" height="180%">
          <feDropShadow dx="0" dy="5" stdDeviation="5" />
        </filter>
      </defs>
    </svg>
  );
}

const cellClass = (index: number) => `topology-cell${index === 2 ? ' topology-cell--wide' : ''}`;

export function EnergyTopology({ nodes, assets, onSelect }: EnergyTopologyProps) {
  const pvNodes = nodes.filter((node) => node.kind === 'pv');
  const inverterNodes = nodes.filter((node) => node.kind === 'inverter');
  const storageNode = nodes.find((node) => node.kind === 'storage');
  const pcsNode = nodes.find((node) => node.kind === 'pcs');
  const loadNode = nodes.find((node) => node.kind === 'load');
  const gridNode = nodes.find((node) => node.kind === 'grid');
  const edgeNode = nodes.find((node) => node.kind === 'edge');
  const gridDirectionClass: `grid-${GridFlowDirection}` = `grid-${assets.gridFlowDirection}`;
  const storageDirectionClass: `storage-${StorageMode}` = `storage-${assets.storageMode}`;

  return (
    // 场景按面板的实际宽高铺满（见 index.css）：三块光伏地块 + 电网塔占一行，其下四行设备沿各地块的脊线对齐。
    <div className="energy-topology relative">
      <div className="topology-campus" role="group" aria-label="园区源网荷储能源拓扑">
        <SceneDefs />
        <div className="topology-campus__scene">
          {/* 汇总卡叠放在天空带，不占版面高度。 */}
          <div className="topology-campus__summary" aria-label="园区能源总览">
            <span>
              <SolarPanel aria-hidden={true} />
              <small>光伏发电</small>
              <strong>{assets.pvCapacityMw} MW</strong>
            </span>
            <span>
              <BatteryCharging aria-hidden={true} />
              <small>储能系统</small>
              <strong>
                {assets.storagePowerMw} MW / {assets.storageEnergyMwh} MWh
              </strong>
            </span>
            <span>
              <UtilityPole aria-hidden={true} />
              <small>电网</small>
              <strong>{assets.gridVoltageKv} kV</strong>
            </span>
          </div>

          {[0, 1, 2].map((index) => (
            <SolarBay key={index} index={index} />
          ))}
          <div className="topology-tower">
            <GridTower />
          </div>

          {/* 公路带：光伏标签。脊线（直流）从阵列基座穿过公路带接到下方机柜。 */}
          <div className="topology-band topology-band--road">
            {[0, 1, 2].map((index) => {
              const node = pvNodes[index];
              const suffix = String.fromCharCode(65 + index);
              return (
                <div key={`pv-${suffix}`} className={cellClass(index)}>
                  <FlowLine kind="dc" className="topology-flow--spine" />
                  <CampusDevice
                    className={`campus-device--solar campus-device--solar-${suffix.toLowerCase()}`}
                    icon={SolarPanel}
                    label={node?.name ?? `光伏阵列 ${suffix}`}
                    value={node ? formatNodeValue(node) : '协同运行'}
                    node={node}
                    onSelect={onSelect}
                  />
                </div>
              );
            })}
          </div>

          <div className="topology-band topology-band--inverters">
            {[0, 1, 2].map((index) => {
              const node = inverterNodes[index];
              const suffix = String.fromCharCode(65 + index);
              return (
                <div key={`inverter-${suffix}`} className={cellClass(index)}>
                  <Cabinet />
                  <FlowLine kind="ac" className="topology-flow--to-bus" />
                  <CampusDevice
                    className={`campus-device--inverter campus-device--inverter-${suffix.toLowerCase()}`}
                    icon={Zap}
                    label={node?.name ?? `逆变器 ${suffix}`}
                    value={node ? formatNodeValue(node) : '运行正常'}
                    node={node}
                    onSelect={onSelect}
                  />
                </div>
              );
            })}
          </div>

          {/* 交流母线：横贯场景，逆变器汇入，储能 / 配电 / 并网点在母线上取放能。 */}
          <FlowLine kind="ac" className="topology-flow--bus" layout="horizontal" />

          <div className="topology-band topology-band--storage">
            <div className="topology-cell">
              <Cabinet />
              <FlowLine kind={storageDirectionClass} className="topology-flow--from-bus" />
              <CampusDevice
                className="campus-device--pcs"
                icon={BatteryMedium}
                label="储能 PCS"
                value={formatNodeValue(pcsNode)}
                node={pcsNode}
                onSelect={onSelect}
              />
            </div>
            <div className="topology-cell">
              <Cabinet wide />
              <FlowLine kind="ac" className="topology-flow--from-bus" />
              <CampusDevice
                className="campus-device--distribution"
                icon={ServerCog}
                label="智能配电柜"
                value={formatNodeValue(loadNode)}
                node={loadNode}
                onSelect={onSelect}
              />
            </div>
            <div className="topology-cell topology-cell--wide">
              <Cabinet />
              <FlowLine kind={gridDirectionClass} className="topology-flow--from-bus" />
              <CampusDevice
                className="campus-device--grid-point"
                icon={UtilityPole}
                label="并网点"
                value={`${assets.gridPowerKw.toLocaleString('zh-CN')} kW`}
                node={gridNode}
                onSelect={onSelect}
              />
            </div>
          </div>

          {/* 通信线：边缘节点与上一排机柜之间的虚线。 */}
          <FlowLine kind="communication" className="topology-flow--comm" layout="horizontal" />

          <div className="topology-band topology-band--bottom">
            <div className="topology-cell">
              <Cabinet wide />
              <FlowLine kind={storageDirectionClass} className="topology-flow--pcs-battery" />
              <CampusDevice
                className="campus-device--battery"
                icon={BatteryCharging}
                label="储能电池"
                value={`SOC ${storageNode?.soc ?? storageNode?.value ?? 0}%`}
                node={storageNode}
                onSelect={onSelect}
              />
            </div>
            <div className="topology-cell">
              <Cabinet />
              {edgeNode?.edgeNodeId && (
                <Link
                  className="campus-device campus-device--edge energy-topology__edge-link"
                  role="button"
                  aria-label="进入边缘AI节点监控"
                  to={`/edge-nodes/${edgeNode.edgeNodeId}`}
                >
                  <span className="campus-device__icon">
                    <Bot aria-hidden={true} />
                  </span>
                  <span className="campus-device__copy">
                    <strong>边缘 AI 节点</strong>
                    <small>{assets.edgeLatencyMs} ms ›</small>
                  </span>
                  <em className={`campus-device__status campus-device__status--${edgeNode.status}`}>
                    {deviceStatusLabels[edgeNode.status]}
                  </em>
                </Link>
              )}
            </div>
            <div className="topology-cell topology-cell--wide">
              <CampusDevice
                className="campus-device--grid-tower"
                icon={UtilityPole}
                label="电网塔"
                value={`${assets.gridVoltageKv} kV`}
                onSelect={onSelect}
              />
            </div>
          </div>

          {/* 电网塔 → 交流母线：沿最右一列垂直落下。 */}
          <FlowLine kind={gridDirectionClass} className="topology-flow--tower" />
        </div>

        {/* 并网数据位于场景下方的文档流内，不与设备标签争位。 */}
        <div className="topology-campus__footer">
          <aside className="energy-topology__grid-live" aria-label="实时并网数据">
            <header>
              <span>实时并网</span>
              <b className="text-info">{assets.gridFlowDirection === 'import' ? '电网受电' : '余电上网'}</b>
            </header>
            <dl>
              <div>
                <dt className="text-text-secondary">无功功率</dt>
                <dd className="m-0 text-text">{assets.reactivePowerKvar} kvar</dd>
              </div>
              <div>
                <dt className="text-text-secondary">功率因数</dt>
                <dd className="m-0 text-text">{assets.powerFactor}</dd>
              </div>
              <div>
                <dt className="text-text-secondary">频率</dt>
                <dd className="m-0 text-text">{assets.frequencyHz} Hz</dd>
              </div>
            </dl>
          </aside>
        </div>
      </div>
    </div>
  );
}
