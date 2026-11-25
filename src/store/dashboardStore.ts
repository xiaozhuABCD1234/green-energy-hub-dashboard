import { create } from "zustand";
import { getSystemSummary, getTopology } from "../services";
import type {
  DeviceDrawerState,
  DispatchRecord,
  RefreshSeconds,
  SiteId,
  SystemSummary,
  TopologyNode,
} from "../types";

interface DashboardState {
  siteId: SiteId;
  summary?: SystemSummary;
  topology: TopologyNode[];
  refreshSeconds: RefreshSeconds;
  drawer: DeviceDrawerState;
  demoDispatches: DispatchRecord[];
  loading: boolean;
  error?: string;
  requestSequence: number;
  load: (siteId?: SiteId) => Promise<void>;
  setSite: (siteId: SiteId) => Promise<void>;
  setRefreshSeconds: (refreshSeconds: RefreshSeconds) => void;
  openDrawer: (deviceId: string) => void;
  closeDrawer: () => void;
  appendDemoDispatch: (record: DispatchRecord) => void;
}

export const useDashboardStore = create<DashboardState>((set, get) => ({
  siteId: "enterprise-park",
  topology: [],
  refreshSeconds: 10,
  drawer: { open: false },
  demoDispatches: [],
  loading: false,
  requestSequence: 0,
  async load(siteId = get().siteId) {
    const requestSequence = get().requestSequence + 1;
    set({ siteId, loading: true, error: undefined, requestSequence });
    try {
      const [summary, topology] = await Promise.all([
        getSystemSummary(siteId),
        getTopology(siteId),
      ]);
      if (get().requestSequence !== requestSequence) return;
      set({ summary, topology, loading: false });
    } catch (error: unknown) {
      if (get().requestSequence !== requestSequence) return;
      set({
        loading: false,
        error: error instanceof Error ? error.message : "仪表盘数据加载失败",
      });
    }
  },
  async setSite(siteId) {
    await get().load(siteId);
  },
  setRefreshSeconds(refreshSeconds) {
    set({ refreshSeconds });
  },
  openDrawer(deviceId) {
    set({ drawer: { open: true, deviceId } });
  },
  closeDrawer() {
    set({ drawer: { open: false } });
  },
  appendDemoDispatch(record) {
    set((state) => ({ demoDispatches: [...state.demoDispatches, record] }));
  },
}));
