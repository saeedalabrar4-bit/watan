tsx
import { ChevronLeft } from 'lucide-react'
import { formatDelta, formatNumber, formatPercent, type DimensionSummary } from '@/lib/citizenship/aggregate'
import type { DimensionKey } from '@/lib/citizenship/dimensions'
import { ProgressRing } from './progress-ring'

type Props = {
  dimensions: DimensionSummary[]
  onSelect: (key: DimensionKey) => void
}

export function DimensionGrid({ dimensions, onSelect }: Props) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {dimensions.map((d, i) => {
        const color = d.dimension.color
        const hasDelta = d.activationDelta !== undefined
        const delta = d.activationDelta ?? 0

        return (
          <button
            key={d.dimension.key}
            type="button"
            onClick={() => onSelect(d.dimension.key)}
            aria-label={`${d.dimension.name}: نسبة التفعيل ${d.activation}٪، عرض التفاصيل`}
            className="rise-in group relative flex flex-col overflow-hidden rounded-xl border border-border bg-card text-start transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            style={{ animationDelay: `${200 + i * 45}ms` }}
          >
            <span className="h-1.5 w-full" style={{ background: color }} aria-hidden="true" />
            <div className="flex items-center gap-4 p-5">
              <ProgressRing value={d.activation} color={color} size={92} />
              <div className="flex min-w-0 flex-1 flex-col gap-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <span
                      className="flex size-6 shrink-0 items-center justify-center rounded-md text-xs font-bold text-primary-foreground"
                      style={{ background: color }}
                      aria-hidden="true"
                    >
                      {d.dimension.order.toLocaleString('ar-EG')}
                    </span>
                    <h3 className="truncate font-heading text-base font-semibold" style={{ color }}>
                      {d.dimension.name}
                    </h3>
                  </div>

                  {hasDelta && (
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums ${
                        delta > 0
                          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                          : delta < 0
                            ? 'bg-rose-500/15 text-rose-700 dark:text-rose-400'
                            : 'bg-muted text-muted-foreground'
                      }`}
                      title={`ف١: ${formatPercent(d.activationSem1 ?? 0)} | ف٢: ${formatPercent(d.activationSem2 ?? 0)}`}
                    >
                      {formatDelta(delta)}
                    </span>
                  )}
                </div>

                <dl className="grid grid-cols-2 gap-2">
                  <div className="flex flex-col gap-0.5 rounded-lg bg-muted px-2.5 py-2">
                    <dt className="text-[11px] text-muted-foreground">المدارس المطبقة</dt>
                    <dd className="font-heading text-lg font-semibold tabular-nums">
                      {formatNumber(d.schoolsApplied)}
                    </dd>
                  </div>
                  <div className="flex flex-col gap-0.5 rounded-lg bg-muted px-2.5 py-2">
                    <dt className="text-[11px] text-muted-foreground">البرامج المنفذة</dt>
                    <dd className="font-heading text-lg font-semibold tabular-nums">
                      {formatNumber(d.programs)}
                    </dd>
                  </div>
                </dl>
              </div>
              <ChevronLeft
                className="size-5 shrink-0 text-muted-foreground transition-transform group-hover:-translate-x-1"
                aria-hidden="true"
              />
            </div>
          </button>
        )
      })}
    </div>
  )
}