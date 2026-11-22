import React, { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';
import { Order } from '../types';
import { BarChart3, TrendingUp, ArrowRight } from 'lucide-react';

interface OrderPerformanceChartProps {
  orders: Order[];
  onViewOrders?: () => void;
}

type TimeRange = '7d' | '14d' | '30d';
type ChartView = 'combined' | 'volume' | 'revenue';

interface DailyOrderMetric {
  dateKey: string;
  label: string;
  fullDate: string;
  totalOrders: number;
  completedOrders: number;
  pendingOrders: number;
  rejectedOrders: number;
  revenue: number;
  completedRevenue: number;
}

function getLocalDateKey(dateObj: Date): string {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function parseOrderDate(order: Order): Date | null {
  if (order.createdAt) {
    const parsed = Date.parse(order.createdAt);
    if (!Number.isNaN(parsed)) return new Date(parsed);
  }
  if (order.date) {
    const parsed = Date.parse(order.date);
    if (!Number.isNaN(parsed)) return new Date(parsed);
  }
  return null;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    payload?: DailyOrderMetric;
  }>;
}

const ChartTooltip: React.FC<CustomTooltipProps> = ({ active, payload }) => {
  if (!active || !payload || payload.length === 0 || !payload[0]?.payload) {
    return null;
  }

  const data = payload[0].payload;

  return (
    <div className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl p-3.5 text-xs space-y-2 min-w-[200px]">
      <div className="font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-1.5">
        {data.fullDate}
      </div>

      <div className="space-y-1.5 tabular-nums">
        <div className="flex items-center justify-between gap-4">
          <span className="text-slate-500 dark:text-slate-400">Daily Orders</span>
          <span className="font-bold text-slate-900 dark:text-white">{data.totalOrders}</span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="text-emerald-600 dark:text-emerald-400">Completed</span>
          <span className="font-semibold text-emerald-700 dark:text-emerald-300">{data.completedOrders}</span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="text-amber-600 dark:text-amber-400">Pending / Review</span>
          <span className="font-semibold text-amber-700 dark:text-amber-300">{data.pendingOrders}</span>
        </div>
        {data.rejectedOrders > 0 && (
          <div className="flex items-center justify-between gap-4">
            <span className="text-red-600 dark:text-red-400">Rejected</span>
            <span className="font-semibold text-red-700 dark:text-red-300">{data.rejectedOrders}</span>
          </div>
        )}
        <div className="flex items-center justify-between gap-4 pt-1.5 border-t border-slate-100 dark:border-slate-800">
          <span className="text-slate-500 dark:text-slate-400">Sales Volume</span>
          <span className="font-extrabold text-[#E2136E] dark:text-pink-400">
            ৳{data.revenue.toLocaleString()}
          </span>
        </div>
      </div>
    </div>
  );
};

export const OrderPerformanceChart: React.FC<OrderPerformanceChartProps> = ({
  orders,
  onViewOrders
}) => {
  const [range, setRange] = useState<TimeRange>('14d');
  const [viewMode, setViewMode] = useState<ChartView>('combined');

  const daysCount = range === '7d' ? 7 : range === '14d' ? 14 : 30;

  const { dailyData, windowOrders, windowRevenue, peakDay, avgDailyOrders } = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const buckets = new Map<string, DailyOrderMetric>();
    const orderedKeys: string[] = [];

    for (let i = daysCount - 1; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const key = getLocalDateKey(d);
      orderedKeys.push(key);
      buckets.set(key, {
        dateKey: key,
        label: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        fullDate: d.toLocaleDateString('en-US', {
          weekday: 'short',
          month: 'short',
          day: 'numeric',
          year: 'numeric'
        }),
        totalOrders: 0,
        completedOrders: 0,
        pendingOrders: 0,
        rejectedOrders: 0,
        revenue: 0,
        completedRevenue: 0
      });
    }

    for (const order of orders) {
      const parsed = parseOrderDate(order);
      if (!parsed) continue;
      const key = getLocalDateKey(parsed);
      const bucket = buckets.get(key);
      if (!bucket) continue;

      bucket.totalOrders += 1;
      if (order.status === 'Completed') {
        bucket.completedOrders += 1;
        bucket.revenue += order.totalAmount;
        bucket.completedRevenue += order.totalAmount;
      } else if (order.status === 'Rejected') {
        bucket.rejectedOrders += 1;
      } else {
        bucket.pendingOrders += 1;
        bucket.revenue += order.totalAmount;
      }
    }

    const series = orderedKeys.map((k) => buckets.get(k)!);
    const totalWindowOrders = series.reduce((sum, item) => sum + item.totalOrders, 0);
    const totalWindowRevenue = series.reduce((sum, item) => sum + item.revenue, 0);

    let topDay: DailyOrderMetric | null = null;
    for (const item of series) {
      if (!topDay || item.totalOrders > topDay.totalOrders || (item.totalOrders === topDay.totalOrders && item.revenue > topDay.revenue)) {
        topDay = item;
      }
    }

    return {
      dailyData: series,
      windowOrders: totalWindowOrders,
      windowRevenue: totalWindowRevenue,
      peakDay: topDay && topDay.totalOrders > 0 ? topDay : null,
      avgDailyOrders: (totalWindowOrders / daysCount).toFixed(1)
    };
  }, [orders, daysCount]);

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-7 shadow-sm space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-[#E2136E]" />
            <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
              Daily Order Performance &amp; Sales Trends
            </h3>
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            <span>
              Last {daysCount} days: <strong className="text-slate-900 dark:text-white">{windowOrders}</strong> orders
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Volume: <strong className="text-[#E2136E] dark:text-pink-400">৳{windowRevenue.toLocaleString()}</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Avg: <strong className="text-slate-900 dark:text-white">{avgDailyOrders}</strong>/day
            </span>
            {peakDay && (
              <>
                <span aria-hidden="true">·</span>
                <span>
                  Peak: <strong className="text-slate-900 dark:text-white">{peakDay.label}</strong> ({peakDay.totalOrders})
                </span>
              </>
            )}
          </div>
        </div>

        {/* Segmented Filter Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
            {(
              [
                { id: 'combined', label: 'Orders & Sales' },
                { id: 'volume', label: 'Order Status' },
                { id: 'revenue', label: 'Revenue (৳)' }
              ] as const
            ).map((mode) => (
              <button
                key={mode.id}
                type="button"
                onClick={() => setViewMode(mode.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  viewMode === mode.id
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {mode.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
            {(
              [
                { id: '7d', label: '7D' },
                { id: '14d', label: '14D' },
                { id: '30d', label: '30D' }
              ] as const
            ).map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => setRange(r.id)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  range === r.id
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Empty State or Recharts Visualization */}
      {orders.length === 0 ? (
        <div className="h-[290px] rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 flex flex-col items-center justify-center text-center px-6 space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div className="space-y-1 max-w-sm">
            <div className="text-sm font-bold text-slate-800 dark:text-slate-200">
              No Order History Yet
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Once customers submit manual bKash orders, daily order volume and revenue trends will populate here automatically.
            </p>
          </div>
          {onViewOrders && (
            <button
              type="button"
              onClick={onViewOrders}
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              <span>Open Orders Queue</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="w-full h-[300px]">
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              {viewMode === 'combined' ? (
                <ComposedChart data={dailyData} margin={{ top: 10, right: 8, left: -12, bottom: 0 }}>
                  <defs>
                    <linearGradient id="salesTrendFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#E2136E" stopOpacity={0.22} />
                      <stop offset="95%" stopColor="#E2136E" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" strokeOpacity={0.2} vertical={false} />
                  <XAxis
                    dataKey="label"
                    tick={{ fill: '#64748b', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    minTickGap={16}
                  />
                  <YAxis
                    yAxisId="orders"
                    allowDecimals={false}
                    tick={{ fill: '#64748b', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    width={36}
                  />
                  <YAxis
                    yAxisId="revenue"
                    orientation="right"
                    tick={{ fill: '#64748b', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => `৳${v >= 1000 ? `${(v / 1000).toFixed(1)}k` : v}`}
                    width={52}
                  />
                  <Tooltip content={<ChartTooltip />} />
                  <Bar
                    yAxisId="orders"
                    dataKey="totalOrders"
                    name="Daily Orders"
                    fill="#2563EB"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={28}
                  />
                  <Area
                    yAxisId="revenue"
                    type="monotone"
                    dataKey="revenue"
                    name="Sales Volume (৳)"
                    stroke="#E2136E"
                    strokeWidth={2.5}
                    fill="url(#salesTrendFill)"
                    dot={{ r: 3, fill: '#E2136E', strokeWidth: 0 }}
                    activeDot={{ r: 5, fill: '#E2136E' }}
                  />
                </ComposedChart>
              ) : viewMode === 'volume' ? (
                <BarChart data={dailyData} margin={{ top: 10, right: 8, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" strokeOpacity={0.2} vertical={false} />
                  <XAxis
                    dataKey="label"
                    tick={{ fill: '#64748b', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    minTickGap={16}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fill: '#64748b', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    width={36}
                  />
                  <Tooltip content={<ChartTooltip />} />
                  <Bar
                    dataKey="completedOrders"
                    stackId="status"
                    name="Completed"
                    fill="#10B981"
                    radius={[0, 0, 0, 0]}
                    maxBarSize={30}
                  />
                  <Bar
                    dataKey="pendingOrders"
                    stackId="status"
                    name="Pending / Processing"
                    fill="#F59E0B"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={30}
                  />
                </BarChart>
              ) : (
                <AreaChart data={dailyData} margin={{ top: 10, right: 8, left: 4, bottom: 0 }}>
                  <defs>
                    <linearGradient id="revenueAreaFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#E2136E" stopOpacity={0.28} />
                      <stop offset="95%" stopColor="#E2136E" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" strokeOpacity={0.2} vertical={false} />
                  <XAxis
                    dataKey="label"
                    tick={{ fill: '#64748b', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    minTickGap={16}
                  />
                  <YAxis
                    tick={{ fill: '#64748b', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => `৳${v >= 1000 ? `${(v / 1000).toFixed(1)}k` : v}`}
                    width={54}
                  />
                  <Tooltip content={<ChartTooltip />} />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    name="Sales Volume (৳)"
                    stroke="#E2136E"
                    strokeWidth={2.5}
                    fill="url(#revenueAreaFill)"
                    dot={{ r: 3, fill: '#E2136E', strokeWidth: 0 }}
                    activeDot={{ r: 5, fill: '#E2136E' }}
                  />
                  <Line
                    type="monotone"
                    dataKey="completedRevenue"
                    name="Verified Completed (৳)"
                    stroke="#10B981"
                    strokeWidth={2}
                    strokeDasharray="4 4"
                    dot={false}
                  />
                </AreaChart>
              )}
            </ResponsiveContainer>
          </div>

          {/* Clean Chart Legend Footer */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
            <div className="flex flex-wrap items-center gap-4">
              {viewMode === 'combined' && (
                <>
                  <span className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-xs bg-[#2563EB] inline-block" />
                    <span>Daily Orders (Count)</span>
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-3 h-0.5 bg-[#E2136E] inline-block" />
                    <span>Daily Sales Volume (৳)</span>
                  </span>
                </>
              )}
              {viewMode === 'volume' && (
                <>
                  <span className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-xs bg-[#10B981] inline-block" />
                    <span>Completed Orders</span>
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-xs bg-[#F59E0B] inline-block" />
                    <span>Pending / Processing</span>
                  </span>
                </>
              )}
              {viewMode === 'revenue' && (
                <>
                  <span className="flex items-center gap-1.5">
                    <span className="w-3 h-0.5 bg-[#E2136E] inline-block" />
                    <span>Total Order Volume (৳)</span>
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-3 h-0.5 bg-[#10B981] inline-block" />
                    <span>Completed Revenue (৳)</span>
                  </span>
                </>
              )}
            </div>

            {onViewOrders && (
              <button
                type="button"
                onClick={onViewOrders}
                className="text-blue-600 dark:text-blue-400 hover:underline font-semibold flex items-center gap-1 whitespace-nowrap shrink-0"
              >
                <span>Manage All Orders</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
