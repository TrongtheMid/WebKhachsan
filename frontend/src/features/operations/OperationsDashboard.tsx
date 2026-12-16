import { AlertTriangle, ArrowRight, CheckCircle2, Cpu, Database, Globe2, Sparkles } from 'lucide-react';
import {
  POLICY_META,
  type BookingRecord,
  type ChannelConfig,
  type HotelDatasetProfile,
  type HotelState,
  type RmsDecision,
  type ScenarioPresetId,
  type SyncLogEntry,
} from '../../shared/types/rms';
import { formatMoney } from '../../shared/utils/format';
import { ChannelManagerPanel } from './ChannelManagerPanel';
import { PmsPanel } from './PmsPanel';
import { RmsPanel } from './RmsPanel';

interface OperationsDashboardProps {
  activeProfile: HotelDatasetProfile;
  hotelState: HotelState;
  decision: RmsDecision;
  channels: ChannelConfig[];
  bookings: BookingRecord[];
  syncLogs: SyncLogEntry[];
  isSyncing: boolean;
  onUpdateState: (
    patch: Partial<
      Pick<
        HotelState,
        | 'remaining_rooms'
        | 'days_left'
        | 'demand_scale'
        | 'elasticity'
        | 'occupancy_bias'
        | 'active_policy'
      >
    >,
  ) => void;
  onApplyPreset: (preset: ScenarioPresetId) => void;
  onSimulateRandomBooking: () => void;
  onAdvanceDay: () => void;
  onReset: () => void;
  onSyncNow: () => void;
  onGoToPortal: () => void;
  onOpenScenarios?: () => void;
}

export function OperationsDashboard({
  activeProfile,
  hotelState,
  decision,
  channels,
  bookings,
  syncLogs,
  isSyncing,
  onUpdateState,
  onApplyPreset,
  onSimulateRandomBooking,
  onAdvanceDay,
  onReset,
  onSyncNow,
  onGoToPortal,
  onOpenScenarios,
}: OperationsDashboardProps) {
  const soldRooms = hotelState.total_rooms - hotelState.remaining_rooms;
  const occPct = Math.round((soldRooms / Math.max(1, hotelState.total_rooms)) * 100);
  const openChannelsCount = channels.filter((ch) =>
    decision.segments.some((s) => s.segment_id === ch.segment_id && s.is_open),
  ).length;

  return (
    <div className="space-y-6">
      {/* Top Scenario & 3-Step Visual Pipeline */}
      <div className="rounded-2xl border border-[#E7DFD5] bg-white p-5 shadow-xs">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-4 lg:flex-row lg:items-center">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold tracking-wide text-indigo-600 uppercase">
              <Sparkles className="h-3.5 w-3.5" />
              Chuỗi vận hành tự động · {activeProfile.name}
            </div>
            <p className="mt-1 text-xs text-slate-600">
              Chọn nhanh một tình huống thực tế hoặc kéo thanh trượt bên dưới để xem hệ thống tự động đóng kênh giá thấp và điều chỉnh giá bán theo thời gian thực.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onApplyPreset('slide8')}
              className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
            >
              Mặc định (T-30)
            </button>
            <button
              type="button"
              onClick={() => onApplyPreset('slide5')}
              className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
            >
              EMSR-b (Slide 5)
            </button>
            <button
              type="button"
              onClick={() => onApplyPreset('scarce')}
              className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-900 transition hover:bg-amber-100"
            >
              🔥 Cháy phòng (+30% cầu)
            </button>
            <button
              type="button"
              onClick={() => onApplyPreset('low_season')}
              className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
            >
              Mùa thấp điểm
            </button>
            {onOpenScenarios && (
              <button
                type="button"
                onClick={onOpenScenarios}
                className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-indigo-700"
              >
                Xem 6 Kịch bản trực quan
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* 3-Step Visual Summary Strip */}
        <div className="mt-4 grid grid-cols-1 items-stretch gap-3 md:grid-cols-[1fr_auto_1fr_auto_1fr]">
          {/* Step 1: PMS */}
          <div className="flex items-center gap-3 rounded-xl border border-sky-200/80 bg-sky-50/60 px-4 py-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-600 text-white">
              <Database className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-bold tracking-wide text-sky-800 uppercase">
                Bước 1 · Kho phòng (PMS)
              </div>
              <div className="mt-0.5 font-mono text-base font-bold whitespace-nowrap text-slate-900">
                Còn {hotelState.remaining_rooms}/{hotelState.total_rooms} phòng
              </div>
              <div className="text-[11px] text-slate-600">
                Đã bán {occPct}% · Còn {hotelState.days_left} ngày đến {hotelState.target_date}
              </div>
            </div>
          </div>

          <div className="hidden items-center justify-center text-slate-300 md:flex">
            <ArrowRight className="h-5 w-5" />
          </div>

          {/* Step 2: RMS */}
          <div className="flex items-center gap-3 rounded-xl border border-indigo-200/80 bg-indigo-50/60 px-4 py-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white">
              <Cpu className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-bold tracking-wide text-indigo-800 uppercase">
                Bước 2 · Quyết định (RMS)
              </div>
              <div className="mt-0.5 font-mono text-base font-bold whitespace-nowrap text-slate-900">
                {decision.open_segments_count}/5 nhóm mở · ×{decision.headline_multiplier.toFixed(2)}
              </div>
              <div className="text-[11px] whitespace-nowrap text-slate-600">
                Giá sàn giữ phòng Δ ={' '}
                <strong className="text-indigo-700">
                  {formatMoney(decision.shadow_price, activeProfile.currency, 0)}
                </strong>
              </div>
            </div>
          </div>

          <div className="hidden items-center justify-center text-slate-300 md:flex">
            <ArrowRight className="h-5 w-5" />
          </div>

          {/* Step 3: Channel Manager */}
          <div className="flex items-center gap-3 rounded-xl border border-emerald-200/80 bg-emerald-50/60 px-4 py-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white">
              <Globe2 className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-bold tracking-wide text-emerald-800 uppercase">
                Bước 3 · Kênh bán (CM)
              </div>
              <div className="mt-0.5 font-mono text-base font-bold whitespace-nowrap text-slate-900">
                {openChannelsCount}/{channels.length} kênh đang mở
              </div>
              <div className="text-[11px] whitespace-nowrap text-slate-600">
                Kỳ vọng:{' '}
                <strong className="text-emerald-700">
                  {formatMoney(decision.expected_future_revenue, activeProfile.currency, 0)}
                </strong>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Row 1: Spacious 2-Column PMS (4 cols) + RMS (8 cols) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <PmsPanel
          hotelState={hotelState}
          currency={activeProfile.currency}
          onUpdateState={onUpdateState}
          onSimulateRandomBooking={onSimulateRandomBooking}
          onAdvanceDay={onAdvanceDay}
          onReset={onReset}
        />

        <RmsPanel
          hotelState={hotelState}
          decision={decision}
          currency={activeProfile.currency}
        />
      </div>

      {/* Row 2: Full-Width Channel Manager (3x2 Channel Grid) */}
      <ChannelManagerPanel
        channels={channels}
        decision={decision}
        currency={activeProfile.currency}
        isSyncing={isSyncing}
        onSyncNow={onSyncNow}
        onGoToPortal={onGoToPortal}
      />

      {/* Bottom Row: Bookings Feed + Sync Logs */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">
              Nhật ký Đặt phòng PMS (Thời gian thực)
            </h3>
            <span className="text-xs text-slate-500">{bookings.length} giao dịch gần nhất</span>
          </div>
          {bookings.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 py-8 text-center text-xs text-slate-500">
              Chưa có giao dịch mới. Nhấn <strong>Đặt 1 phòng</strong> hoặc vào tab{' '}
              <strong>Cổng Đặt Phòng</strong> để đặt thử.
            </div>
          ) : (
            <div className="max-h-60 space-y-2 overflow-y-auto pr-1">
              {bookings.map((b) => (
                <div
                  key={b.id}
                  className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 px-3 py-2 text-xs"
                >
                  <div>
                    <div className="font-semibold text-slate-800">
                      {b.guest_name} · <span className="text-indigo-700">{b.channel_name}</span>
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {b.timestamp} · T-{b.days_left_at_booking} · {b.rooms} phòng ·{' '}
                      {POLICY_META[b.policy_used].shortLabel} (×{b.multiplier.toFixed(2)})
                    </div>
                  </div>
                  <div className="text-right font-mono">
                    <div className="font-bold text-emerald-700">
                      +{formatMoney(b.total_net_revenue, activeProfile.currency, 1)}
                    </div>
                    <div className="text-[10px] text-slate-500">thực nhận</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">
              Lịch sử Đồng bộ Channel Manager (API)
            </h3>
            <span className="text-xs text-slate-500">Tự động đẩy sau vài giây</span>
          </div>
          <div className="max-h-60 space-y-2 overflow-y-auto pr-1">
            {syncLogs.map((log) => (
              <div
                key={log.id}
                className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 px-3 py-2 text-xs"
              >
                <div className="flex items-center gap-2">
                  {log.closed_channels > 0 ? (
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-600" />
                  ) : (
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                  )}
                  <div>
                    <div className="font-semibold text-slate-800">{log.trigger}</div>
                    <div className="text-[11px] text-slate-500">
                      {log.timestamp} · {POLICY_META[log.policy].shortLabel} · Δ=
                      {log.shadow_price.toFixed(1)} · ×{log.headline_multiplier.toFixed(2)}
                    </div>
                  </div>
                </div>
                <div className="text-right font-mono text-[11px]">
                  <div className="font-semibold text-slate-700">
                    {log.open_channels}/6 kênh mở
                  </div>
                  <div className="text-slate-400">{log.latency_ms} ms</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
