'use client'

import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts'
import { cn } from '@/lib/utils'
import type { DimensionSummary } from '@/lib/citizenship/aggregate'

type Props = { dimensions: DimensionSummary[]; className?: string }

export function ActivationRadar({ dimensions, className }: Props) {
  const data = dimensions.map((d) => ({
    name: d.dimension.short,
    activation: d.activation,
    color: d.dimension.color,
  }))

  return (
    <article className={cn('flex flex-col gap-2 rounded-xl border border-border bg-card p-5', className)}>
      <header className="flex flex-col gap-1">
        <h2 className="font-heading text-base font-semibold">مستوى التفعيل الشامل بين الأبعاد</h2>
        <p className="text-xs text-muted-foreground">مقارنة نسب التفعيل (٪) للأبعاد التسعة</p>
      </header>
      <div className="h-[360px] w-full" role="img" aria-label="رسم بياني عنكبوتي لنسب تفعيل الأبعاد التسعة">
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart data={data} outerRadius="72%" margin={{ top: 10, right: 30, bottom: 10, left: 30 }}>
            <PolarGrid stroke="var(--border)" />
            <PolarAngleAxis
              dataKey="name"
              tick={({ x, y, payload, textAnchor }) => {
                const item = data.find((d) => d.name === payload.value)
                return (
                  <text
                    x={x}
                    y={y}
                    textAnchor={textAnchor}
                    dominantBaseline="central"
                    fontSize={12}
                    fontWeight={600}
                    fill={item?.color}
                  >
                    {payload.value}
                  </text>
                )
              }}
            />
            <PolarRadiusAxis
              angle={90}
              domain={[0, 100]}
              tickCount={5}
              tick={{ fontSize: 10, fill: 'var(--muted-foreground)' }}
              axisLine={false}
            />
            <Radar
              name="نسبة التفعيل"
              dataKey="activation"
              stroke="var(--primary)"
              strokeWidth={2}
              fill="var(--primary)"
              fillOpacity={0.16}
              dot={({ cx, cy, payload }) => (
                <circle
                  key={`${payload.name}`}
                  cx={cx}
                  cy={cy}
                  r={4.5}
                  fill={payload.color}
                  stroke="var(--card)"
                  strokeWidth={2}
                />
              )}
              isAnimationActive
            />
            <Tooltip
              formatter={(value) => [`${value}٪`, 'نسبة التفعيل']}
              contentStyle={{
                direction: 'rtl',
                borderRadius: 8,
                border: '1px solid var(--border)',
                fontFamily: 'inherit',
                fontSize: 12,
              }}
            />
          </RadarChart>
        </ResponsiveContainer>
      </div>
    </article>
  )
}
