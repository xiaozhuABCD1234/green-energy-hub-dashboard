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
import type { OverviewAssets, OverviewEnvironment, TopologyNode } from '../../types';

interface EnergyTopologyProps {
  nodes: TopologyNode[];
  environment: OverviewEnvironment;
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

function SolarField({ index }: { index: number }) {
  const x = 45 + index * 303;
  return (
    <g className="campus-solar-field campus-solar-rack" transform={`translate(${x} 64)`}>
      <path className="campus-solar-shadow" d="M10 102 244 102 267 119 31 119Z" />
      <path className="campus-solar-stand" d="M34 94v38m190-38v38M21 132h222" />
      <path className="campus-solar-panel" d="M0 88 42 0h220l-33 88Z" />
      {[1, 2, 3].map((row) => (
        <path key={`row-${row}`} d={`M${row * 10.5} ${88 - row * 22}H${238 + row * 8}`} />
      ))}
      {[1, 2, 3, 4, 5].map((column) => (
        <path key={`column-${column}`} d={`M${column * 42 + 4} 88  ${column * 42 + 35} 0`} />
      ))}
      <path className="campus-solar-highlight" d="M8 82 46 7h207" />
    </g>
  );
}

function EquipmentCabinet({ x, y, scale = 1, wide = false }: { x: number; y: number; scale?: number; wide?: boolean }) {
  const width = wide ? 94 : 66;
  return (
    <g className="campus-equipment-cabinet" transform={`translate(${x} ${y}) scale(${scale})`}>
      <path className="campus-cabinet-shadow" d={`M-8 ${91} ${width + 19} 91 ${width + 29} 98 2 98Z`} />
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
  );
}

function GridTower() {
  return (
    <g className="campus-grid-tower-art" transform="translate(873 235)">
      <path className="campus-tower-shadow" d="M-32 158 48 158 65 169-18 169Z" />
      <path
        className="campus-tower-frame"
        d="M7 0-30 158M7 0l40 158M-22 126h59M-15 96h45M-9 65h33M-2 34h18M-30 158 30 96-15 96 37 158M-15 126 24 65-9 65 37 126M-34 49H48M-25 58-6 34M39 58 18 34"
      />
      <path className="campus-tower-wire" d="M-34 49C-85 40-120 43-160 55M48 49c55-10 91-7 125 4" />
    </g>
  );
}

function Trees() {
  return (
    <g className="campus-trees">
      {[35, 78, 124, 178, 820, 862, 914, 952].map((x, index) => (
        <g key={x} transform={`translate(${x} ${index < 4 ? 66 + (index % 2) * 7 : 61 + (index % 2) * 8})`}>
          <path d="M0 15v21" />
          <circle cx="0" cy="9" r={index % 3 === 0 ? 10 : 8} />
        </g>
      ))}
    </g>
  );
}

export function EnergyTopology({ nodes, environment, assets, onSelect }: EnergyTopologyProps) {
  const pvNodes = nodes.filter((node) => node.kind === 'pv');
  const inverterNodes = nodes.filter((node) => node.kind === 'inverter');
  const storageNode = nodes.find((node) => node.kind === 'storage');
  const pcsNode = nodes.find((node) => node.kind === 'pcs');
  const loadNode = nodes.find((node) => node.kind === 'load');
  const gridNode = nodes.find((node) => node.kind === 'grid');
  const edgeNode = nodes.find((node) => node.kind === 'edge');
  const gridDirectionClass = `grid-${assets.gridFlowDirection}`;
  const storageDirectionClass = `storage-${assets.storageMode}`;

  return (
    <div className="energy-topology relative">
      <div
        className="energy-topology__environment static flex w-full justify-center gap-[18px] px-2 pb-2.5 text-[12px] text-text-secondary"
        aria-label="园区环境数据"
      >
        <span className="max-[1500px]:hidden">
          {environment.weather} · 辐照 {environment.irradianceWm2.toLocaleString('zh-CN')} W/m²
        </span>
        <span>
          {environment.temperatureRangeC[0]}–{environment.temperatureRangeC[1]}℃ · 湿度 {environment.humidityPercent}%
        </span>
        <span>风速 {environment.windSpeedMs} m/s</span>
      </div>

      <div className="topology-campus" role="group" aria-label="园区源网荷储能源拓扑">
        {/* 汇总卡叠放在场景上方的天空带；手机上回到文档流（见 index.css）。 */}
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

        {/* 场景框：插画与设备标签同住于此，等比缩放时二者始终对齐。 */}
        <div className="topology-campus__scene">
          <svg className="topology-campus__art" viewBox="0 -40 1000 660" aria-hidden="true">
            <defs>
              <linearGradient id="campus-ground" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" className="scene-ground-top" />
                <stop offset="1" className="scene-ground-bottom" />
              </linearGradient>
              <linearGradient id="campus-plain" x1="0" y1="68" x2="0" y2="620" gradientUnits="userSpaceOnUse">
                <stop offset="0" className="scene-ground-top" />
                <stop offset="1" className="scene-ground-bottom" />
              </linearGradient>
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
            {/* 画布外的延伸地面、地平线与横贯道路：场景居中留白时两侧仍是园区（SVG overflow 可见）。 */}
            <rect className="campus-plain" x="-2400" y="68" width="5800" height="2600" />
            <rect className="campus-plain-shade" x="-2400" y="68" width="5800" height="2600" />
            <path className="campus-horizon" d="M-2400 68H3400" />
            <path
              className="campus-outer-plot"
              d="M-560 84 -70 84 -52 258 -590 258ZM-590 322 -56 322 -40 470 -620 470ZM1040 84 1530 84 1500 258 1010 258ZM1006 322 1540 322 1510 470 990 470Z"
            />
            <path className="campus-road" d="M-2400 268H45L50 312H-2400ZM949 268H3400V312H946Z" />
            <path className="campus-road-mark" d="M-2400 290H62M935 290H3400" />
            <path className="campus-plot-tile campus-plot-tile--a" d="M25 68 321 68 331 431 60 456Z" />
            <path className="campus-plot-tile campus-plot-tile--b" d="M337 68 654 68 654 430 347 431Z" />
            <path className="campus-plot-tile campus-plot-tile--c" d="M670 68 958 68 938 455 670 430Z" />
            <g className="campus-road-network">
              <path
                className="campus-road"
                d="M45 268 949 268 946 312 50 312ZM323 68h25l16 384-29 3ZM654 68h20l-4 387-22-2Z"
              />
              <path className="campus-road-mark" d="M62 290H935M335 82l15 359M664 82l-4 359" />
            </g>
            <Trees />
            {[0, 1, 2].map((index) => (
              <SolarField key={index} index={index} />
            ))}
            <EquipmentCabinet x={120} y={284} scale={0.78} />
            <EquipmentCabinet x={425} y={284} scale={0.78} />
            <EquipmentCabinet x={732} y={284} scale={0.78} />
            <EquipmentCabinet x={192} y={403} scale={0.76} />
            <EquipmentCabinet x={322} y={396} scale={0.86} />
            <EquipmentCabinet x={437} y={390} scale={1.04} wide />
            <EquipmentCabinet x={662} y={385} scale={1.05} wide />
            <EquipmentCabinet x={817} y={398} scale={0.94} />
            <GridTower />
            <path
              className="campus-flow campus-flow--dc energy-flow energy-flow--dc"
              d="M168 197V283M471 197V283M774 197V283M168 347V387H514V437"
            />
            <path
              className={`campus-flow campus-flow--ac energy-flow energy-flow--${storageDirectionClass}`}
              d="M382 457V379H514"
            />
            <path
              className={`campus-flow campus-flow--ac energy-flow energy-flow--${gridDirectionClass}`}
              d="M514 379H870V426"
            />
            <path
              className="campus-flow campus-flow--ac energy-flow energy-flow--ac"
              d="M514 379V435M514 379H718V429"
            />
            <path
              className="campus-flow campus-flow--communication energy-flow energy-flow--communication"
              d="M239 449H718M514 379V499"
            />
          </svg>

          {[0, 1, 2].map((index) => {
            const node = pvNodes[index];
            const suffix = String.fromCharCode(65 + index);
            return (
              <CampusDevice
                key={`pv-${suffix}`}
                className={`campus-device--solar campus-device--solar-${suffix.toLowerCase()}`}
                icon={SolarPanel}
                label={node?.name ?? `光伏阵列 ${suffix}`}
                value={node ? formatNodeValue(node) : '协同运行'}
                node={node}
                onSelect={onSelect}
              />
            );
          })}
          {[0, 1, 2].map((index) => {
            const node = inverterNodes[index];
            const suffix = String.fromCharCode(65 + index);
            return (
              <CampusDevice
                key={`inverter-${suffix}`}
                className={`campus-device--inverter campus-device--inverter-${suffix.toLowerCase()}`}
                icon={Zap}
                label={node?.name ?? `逆变器 ${suffix}`}
                value={node ? formatNodeValue(node) : '运行正常'}
                node={node}
                onSelect={onSelect}
              />
            );
          })}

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
                <small>{assets.edgeLatencyMs} ms · 查看节点</small>
              </span>
              <em className={`campus-device__status campus-device__status--${edgeNode.status}`}>
                {deviceStatusLabels[edgeNode.status]}
              </em>
            </Link>
          )}
          <CampusDevice
            className="campus-device--pcs"
            icon={BatteryMedium}
            label="储能 PCS"
            value={formatNodeValue(pcsNode)}
            node={pcsNode}
            onSelect={onSelect}
          />
          <CampusDevice
            className="campus-device--battery"
            icon={BatteryCharging}
            label="储能电池"
            value={`SOC ${storageNode?.soc ?? storageNode?.value ?? 0}%`}
            node={storageNode}
            onSelect={onSelect}
          />
          <CampusDevice
            className="campus-device--distribution"
            icon={ServerCog}
            label="智能配电柜"
            value={formatNodeValue(loadNode)}
            node={loadNode}
            onSelect={onSelect}
          />
          <CampusDevice
            className="campus-device--grid-point"
            icon={UtilityPole}
            label="并网点"
            value={`${assets.gridPowerKw.toLocaleString('zh-CN')} kW`}
            node={gridNode}
            onSelect={onSelect}
          />
          <CampusDevice
            className="campus-device--grid-tower"
            icon={UtilityPole}
            label="电网塔"
            value={`${assets.gridVoltageKv} kV`}
            onSelect={onSelect}
          />
        </div>

        {/* 并网数据与能源流向位于场景下方的文档流内，不与设备标签争位。 */}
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
          <div className="topology-campus__flow-status" aria-label="当前能源流向">
            <span>
              <i className="energy-flow-key energy-flow-key--grid" />
              {assets.gridFlowDirection === 'import' ? '电网购电' : '余电上网'}
            </span>
            <span>
              <i className="energy-flow-key energy-flow-key--storage" />
              {assets.storageMode === 'charging' ? '储能充电' : '储能放电'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
