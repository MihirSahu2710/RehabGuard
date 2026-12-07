import React, { useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  Area,
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { DailyLog } from '../../types/clinical';
import { getAdherencePercent } from '../../lib/ragEngine';
import { EmptyState } from '../shared/EmptyState';
import { Activity } from 'lucide-react';

interface RecoveryProgressChartProps {
  logs: DailyLog[];
  mode?: 'pain-walking' | 'adherence';
  walkingTarget?: number;
}

interface ChartPoint {
  day: string;
  pain: number;
  walking: number;
  adherence: number;
}

const CustomTooltip: React.FC<{
  active?: boolean;
  payload?: Array<{ name: string; value: number; color: string; payload: ChartPoint }>;
  label?: string;
}> = ({ active, payload, label }) => {
  if (!active || !payload || payload.length === 0) return null;
  const pt = payload[0].payload;
  return (
    <div className="rounded-xl border border-slate-200/90 bg-white/95 px-3.5 py-2.5 text-xs shadow-saas-md backdrop-blur-md">
      <p className="mb-1.5 font-mono text-[11px] font-bold text-navy-900">{label}</p>
      <div className="space-y-1 tabular-nums">
        <div className="flex items-center justify-between gap-4">
          <span className="flex items-center gap-1.5 text-slate-600">
            <span className="h-2 w-2 rounded-full bg-teal-600" />
            Walking
          </span>
          <span className="font-mono font-bold text-navy-900">{pt.walking} mins</span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="flex items-center gap-1.5 text-slate-600">
            <span className="h-2 w-2 rounded-full bg-rose-500" />
            Pain Score
          </span>
          <span className="font-mono font-bold text-navy-900">{pt.pain} / 10</span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="flex items-center gap-1.5 text-slate-600">
            <span className="h-2 w-2 rounded-full bg-navy-700" />
            Adherence
          </span>
          <span className="font-mono font-bold text-navy-900">{pt.adherence}%</span>
        </div>
      </div>
    </div>
  );
};

export const RecoveryProgressChart: React.FC<RecoveryProgressChartProps> = ({
  logs,
  mode = 'pain-walking',
  walkingTarget,
}) => {
  const prefersReduced = useReducedMotion();
  const [windowSize, setWindowSize] = useState<'all' | '5d'>('all');
  const data: ChartPoint[] = useMemo(() => {
    const slicedLogs = windowSize === '5d' ? logs.slice(-5) : logs;
    return slicedLogs.map((log) => ({
      day: `POD ${log.postOpDay}`,
      pain: log.painScore,
      walking: log.walkingMinutes,
      adherence: getAdherencePercent(log),
    }));
  }, [logs, windowSize]);

  if (logs.length === 0) {
    return (
      <EmptyState
        icon={Activity}
        title="No recovery logs recorded yet"
        description="Submit the first daily check-in from the Caregiver QR portal to populate recovery trends."
      />
    );
  }

  return (
    <div className="space-y-3">
      {/* Segmented Range & Legend Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-3 text-[11px] font-medium text-slate-500">
          {mode === 'pain-walking' ? (
            <>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-teal-600" />
                Walking (mins)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-rose-500" />
                Pain Score (/10)
              </span>
              {walkingTarget && (
                <span className="inline-flex items-center gap-1.5 text-teal-700">
                  <span className="h-0.5 w-3 border-t border-dashed border-teal-500" />
                  Target {walkingTarget}m
                </span>
              )}
            </>
          ) : (
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-sm bg-teal-600" />
              Daily Exercise Completion (%)
            </span>
          )}
        </div>

        <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-0.5 text-[11px] font-semibold">
          {(
            [
              { key: '5d', label: '5 Days' },
              { key: 'all', label: '10 Days' },
            ] as const
          ).map((opt) => {
            const active = windowSize === opt.key;
            return (
              <button
                key={opt.key}
                type="button"
                onClick={() => setWindowSize(opt.key)}
                className={`relative rounded-lg px-2.5 py-1 transition ${
                  active ? 'text-navy-900' : 'text-slate-500 hover:text-navy-900'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="chart-window-pill"
                    transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                    className="absolute inset-0 rounded-lg bg-white shadow-saas-xs"
                  />
                )}
                <span className="relative z-10">{opt.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {mode === 'adherence' ? (
        <div className="h-60 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
              <defs>
                <linearGradient id="adherenceBar" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#0d9488" stopOpacity={0.95} />
                  <stop offset="100%" stopColor="#14b8a6" stopOpacity={0.65} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
              <XAxis
                dataKey="day"
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 11, fill: '#64748b' }}
              />
              <YAxis
                domain={[0, 100]}
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 11, fill: '#64748b' }}
                unit="%"
              />
              <Tooltip content={<CustomTooltip />} />
              <ReferenceLine y={60} stroke="#f59e0b" strokeDasharray="4 4" />
              <Bar
                dataKey="adherence"
                name="Exercise Adherence (%)"
                fill="url(#adherenceBar)"
                radius={[8, 8, 2, 2]}
                barSize={24}
                isAnimationActive={!prefersReduced}
                animationDuration={550}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <div className="h-60 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={data} margin={{ top: 8, right: 4, left: -18, bottom: 0 }}>
              <defs>
                <linearGradient id="walkFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0d9488" stopOpacity={0.24} />
                  <stop offset="95%" stopColor="#0d9488" stopOpacity={0.01} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
              <XAxis
                dataKey="day"
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 11, fill: '#64748b' }}
              />
              <YAxis
                yAxisId="left"
                domain={[0, 40]}
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 11, fill: '#0d9488' }}
              />
              <YAxis
                yAxisId="right"
                orientation="right"
                domain={[0, 10]}
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 11, fill: '#e11d48' }}
              />
              <Tooltip content={<CustomTooltip />} />
              {walkingTarget && (
                <ReferenceLine
                  yAxisId="left"
                  y={walkingTarget}
                  stroke="#0d9488"
                  strokeDasharray="4 4"
                  strokeOpacity={0.55}
                />
              )}
              <Area
                yAxisId="left"
                type="monotone"
                dataKey="walking"
                name="Walking (mins)"
                stroke="#0d9488"
                strokeWidth={2.5}
                fill="url(#walkFill)"
                isAnimationActive={!prefersReduced}
                animationDuration={550}
              />
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="pain"
                name="Pain Score (/10)"
                stroke="#e11d48"
                strokeWidth={2.5}
                dot={{ r: 3.5, fill: '#fff', stroke: '#e11d48', strokeWidth: 2 }}
                activeDot={{ r: 5.5, fill: '#e11d48' }}
                isAnimationActive={!prefersReduced}
                animationDuration={600}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
};
