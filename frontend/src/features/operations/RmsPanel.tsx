import { Cpu, Lock, TrendingUp, Unlock } from 'lucide-react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  POLICY_META,
  type HotelState,
  type RmsDecision,
} from '../../shared/types/rms';
import { formatMoney, formatShortMoney, getCurrencySymbol } from '../../shared/utils/format';

interface RmsPanelProps {
  hotelState: HotelState;
  decision: RmsDecision;
  currency: string;
}

export function RmsPanel({ hotelState, decision, currency }: RmsPanelProps) {
  const sym = getCurrencySymbol(currency);
  const maxQuotaBase = Math.max(1, hotelState.remaining_rooms);

  return (
    <section className="flex flex-col gap-4 rounded-2xl border border-indigo-200/80 bg-white p-5 shadow-xs lg:col-span-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-100 text-indigo-700">
            <Cpu className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              2. RMS · Quyết định Đóng/Mở &amp; Giá bán ({POLICY_META[hotelState.active_policy].shortLabel})
            </h2>
            <p className="text-xs text-slate-500">
              Hệ thống tính toán hạn ngạch phòng và giá bán tối ưu cho từng phân khúc khách hàng
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-indigo-100 bg-indigo-50/70 px-3.5 py-2 text-right">
          <div className="text-[10px] font-semibold tracking-wide text-indigo-700 uppercase">
            Doanh thu kỳ vọng còn lại
          </div>
          <div className="font-mono text-base font-bold whitespace-nowrap text-indigo-900">
            {formatMoney(decision.expected_future_revenue, currency, 0)}
          </div>
        </div>
      </div>

      {/* 2 Explicit Command Summary Cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div
          className={`rounded-xl border p-3.5 ${
            decision.closed_segments_count > 0
              ? 'border-rose-200 bg-rose-50/50'
              : 'border-emerald-200 bg-emerald-50/50'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold tracking-wide text-slate-700 uppercase">
              Lệnh 1 · Đóng / Mở kênh
            </span>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold whitespace-nowrap ${
                decision.closed_segments_count > 0
                  ? 'bg-rose-600 text-white'
                  : 'bg-emerald-600 text-white'
              }`}
            >
              {decision.open_segments_count} mở · {decision.closed_segments_count} khóa
            </span>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed font-medium text-slate-800">
            {decision.summary_command_1}
          </p>
        </div>

        <div className="rounded-xl border border-indigo-200 bg-indigo-50/60 p-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold tracking-wide text-indigo-800 uppercase">
              Lệnh 2 · Điều chỉnh giá (r*)
            </span>
            <span className="rounded-full bg-indigo-600 px-2.5 py-0.5 font-mono text-xs font-bold whitespace-nowrap text-white">
              ×{decision.headline_multiplier.toFixed(2)}
            </span>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed font-medium text-indigo-950">
            {decision.summary_command_2}
          </p>
        </div>
      </div>

      {/* Spacious Segment Table (No Wrapped Currency!) */}
      <div className="overflow-x-auto rounded-xl border border-slate-200">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 text-[11px] font-bold text-slate-600">
            <tr>
              <th className="px-3.5 py-2.5">Phân khúc khách</th>
              <th className="px-3 py-2.5 text-right whitespace-nowrap">Giá Net gốc</th>
              <th className="px-3 py-2.5 text-right whitespace-nowrap">Cầu dự báo</th>
              <th className="px-3 py-2.5 whitespace-nowrap">Hạn ngạch mở bán</th>
              <th className="px-3 py-2.5 text-right whitespace-nowrap">Giá mới sau RMS</th>
              <th className="px-3.5 py-2.5 text-center whitespace-nowrap">Trạng thái</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {decision.segments.map((seg) => {
              const quotaPct = Math.min(100, Math.round((seg.booking_limit / maxQuotaBase) * 100));
              const isSurge = seg.multiplier > 1.01;
              return (
                <tr key={seg.segment_id} className={seg.is_open ? 'bg-white' : 'bg-rose-50/50'}>
                  <td className="px-3.5 py-2.5">
                    <div className="font-bold text-slate-900">{seg.short_name}</div>
                    <div className="text-[11px] text-slate-500">{seg.reason}</div>
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono whitespace-nowrap text-slate-700">
                    {formatMoney(seg.base_net_price, currency, 0)}
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono whitespace-nowrap text-slate-600">
                    {seg.expected_remaining_demand.toFixed(1)} phòng
                  </td>
                  <td className="px-3 py-2.5">
                    <div className="flex items-center gap-2">
                      <div className="h-2 w-16 overflow-hidden rounded-full bg-slate-200">
                        <div
                          className={`h-full rounded-full ${
                            seg.is_open ? 'bg-indigo-500' : 'bg-rose-400'
                          }`}
                          style={{ width: `${seg.is_open ? quotaPct : 0}%` }}
                        />
                      </div>
                      <span className="font-mono font-bold whitespace-nowrap text-slate-800">
                        {seg.is_open ? `${seg.booking_limit} phòng` : '0'}
                      </span>
                    </div>
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5">
                      <span
                        className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                          isSurge
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        ×{seg.multiplier.toFixed(2)}
                      </span>
                      <span
                        className={
                          isSurge ? 'font-bold text-indigo-700' : 'font-semibold text-slate-800'
                        }
                      >
                        {formatMoney(seg.dynamic_net_price, currency, 0)}
                      </span>
                    </div>
                  </td>
                  <td className="px-3.5 py-2.5 text-center whitespace-nowrap">
                    {seg.is_open ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-bold whitespace-nowrap text-emerald-800">
                        <Unlock className="h-3 w-3" />
                        MỞ BÁN
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-1 text-[11px] font-bold whitespace-nowrap text-rose-800">
                        <Lock className="h-3 w-3" />
                        ĐÃ KHÓA
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Clear Shadow Price & Multiplier Chart with Legend */}
      <div className="rounded-xl border border-slate-200 bg-slate-50/40 p-4">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
              <TrendingUp className="h-4 w-4 text-indigo-600" />
              Biểu đồ Giá sàn giữ phòng ({sym}) &amp; Hệ số tăng giá theo số phòng còn trống
            </div>
            <p className="mt-0.5 text-[11px] text-slate-500">
              Khi số phòng trống càng ít (đi về bên trái), giá sàn Δ và hệ số tăng giá sẽ tự động tăng vọt.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-[11px] font-medium">
            <span className="inline-flex items-center gap-1.5 text-sky-700">
              <span className="h-2.5 w-2.5 rounded-full bg-sky-600" />
              Giá sàn Δ
            </span>
            <span className="inline-flex items-center gap-1.5 text-indigo-700">
              <span className="h-2.5 w-2.5 rounded-full bg-indigo-600" />
              Hệ số giá OTA
            </span>
            <span className="inline-flex items-center gap-1.5 text-rose-600">
              <span className="h-2.5 w-0.5 bg-rose-600" />
              Hiện tại ({hotelState.remaining_rooms} phòng)
            </span>
          </div>
        </div>

        <div className="h-52 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={decision.curve} margin={{ top: 14, right: 14, left: 0, bottom: 4 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis
                dataKey="remaining_rooms"
                tick={{ fontSize: 11, fill: '#64748b' }}
                tickFormatter={(v) => `${v}p`}
              />
              <YAxis
                yAxisId="left"
                tick={{ fontSize: 11, fill: '#0284c7' }}
                tickFormatter={(v) => formatShortMoney(Number(v), currency)}
              />
              <YAxis
                yAxisId="right"
                orientation="right"
                domain={[0.8, 2.0]}
                tick={{ fontSize: 11, fill: '#4f46e5' }}
                tickFormatter={(v) => `×${v}`}
              />
              <Tooltip
                formatter={(val, name) => {
                  const num = Number(val);
                  if (name === 'delta') return [formatMoney(num, currency, 0), 'Giá sàn giữ phòng Δ'];
                  return [`×${num.toFixed(2)}`, 'Hệ số giá OTA'];
                }}
                labelFormatter={(lbl) => `Khi còn ${lbl} phòng trống`}
                contentStyle={{ fontSize: '12px', borderRadius: '10px', borderColor: '#e2e8f0' }}
              />
              <ReferenceLine
                x={Math.min(
                  decision.curve[decision.curve.length - 1]?.remaining_rooms ?? 120,
                  Math.max(1, hotelState.remaining_rooms),
                )}
                yAxisId="left"
                stroke="#dc2626"
                strokeWidth={1.5}
                strokeDasharray="4 4"
                label={{
                  value: `Hiện tại: ${hotelState.remaining_rooms} phòng`,
                  position: 'top',
                  fill: '#dc2626',
                  fontSize: 11,
                  fontWeight: 600,
                }}
              />
              <Line
                yAxisId="left"
                type="monotone"
                dataKey="delta"
                stroke="#0284c7"
                strokeWidth={2.5}
                dot={false}
              />
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="online_ta_multiplier"
                stroke="#4f46e5"
                strokeWidth={2.5}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </section>
  );
}
