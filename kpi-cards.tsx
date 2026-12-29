tsx
import { Award, CalendarCheck2, Gauge, GraduationCap, School } from 'lucide-react'
import { formatDelta, formatNumber, formatPercent, type Summary } from '@/lib/citizenship/aggregate'

export function KpiCards({ summary }: { summary: Summary }) {
  const top = summary.topDimension

  const items = [
    {
      label: 'إجمالي المدارس المفعّلة',
      value: formatNumber(summary.activatedSchools),
      hint: `من أصل ${formatNumber(summary.totalSchools)} مدرسة ضمن النطاق`,
      icon: School,
    },
    {
      label: summary.isComparison ? 'متوسط التفعيل العام للفصلين' : 'نسبة التفعيل العامة للأبعاد التسعة',
      value: formatPercent(summary.overallActivation),
      delta: summary.isComparison ? summary.overallActivationDelta : undefined,
      hint: summary.isComparison ? 'مقارنة أداء الفصل الثاني بالأول' : 'متوسط نسب التفعيل لجميع الأبعاد',
      icon: Gauge,
      progress: summary.overallActivation,
    },
    {
      label: 'إجمالي المبادرات والفعاليات المنفذة',
      value: formatNumber(summary.totalPrograms),
      hint: 'مناهج · أنشطة لاصفية · مبادرات مجتمعية',
      icon: CalendarCheck2,
    },
    {
      label: 'إجمالي الطلبة المستفيدين',
      value: formatNumber(summary.totalStudents),
      hint: 'مجموع المستفيدين من برامج الأبعاد التسعة',
      icon: GraduationCap,
    },
  ]

  return (
    <section aria-label="ملخص المؤشرات العليا" className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
      {items.map((item, i) => (
        <article
          key={item.label}
          className="rise-in flex flex-col gap-3 rounded-xl border border-border bg-card p-5"
          style={{ animationDelay: `${120 + i * 60}ms` }}
        >
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-sm font-medium text-muted-foreground">{item.label}</h3>
            <span className="flex size-9 items-center justify-center rounded-lg bg-secondary text-primary">
              <item.icon className="size-5" aria-hidden="true" />
            </span>
          </div>
          <div className="flex items-baseline gap-2.5">
            <p className="font-heading text-3xl font-bold tabular-nums text-foreground">{item.value}</p>
            {item.delta !== undefined && (
              <span
                className={`rounded-full px-2 py-0.5 text-xs font-bold tabular-nums ${
                  item.delta > 0
                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                    : item.delta < 0
                      ? 'bg-rose-500/15 text-rose-700 dark:text-rose-400'
                      : 'bg-muted text-muted-foreground'
                }`}
              >
                {formatDelta(item.delta)}
              </span>
            )}
          </div>
          {item.progress !== undefined ? (
            <div className="flex flex-col gap-1.5">
              <div className="h-1.5 overflow-hidden rounded-full bg-secondary" aria-hidden="true">
                <div
                  className="h-full rounded-full bg-primary transition-[width] duration-700"
                  style={{ width: `${item.progress}%` }}
                />
              </div>
              <p className="text-xs text-muted-foreground">{item.hint}</p>
            </div>
          ) : (
            <p className="text-xs text-muted-foreground">{item.hint}</p>
          )}
        </article>
      ))}

      <article
        className="rise-in flex flex-col gap-3 rounded-xl border p-5"
        style={{
          animationDelay: '360ms',
          borderColor: top ? `color-mix(in oklab, ${top.dimension.color} 35%, transparent)` : undefined,
          background: top ? `color-mix(in oklab, ${top.dimension.color} 7%, var(--card))` : undefined,
        }}
      >
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-sm font-medium text-muted-foreground">أعلى بُعد تفعيلاً</h3>
          <span
            className="flex size-9 items-center justify-center rounded-lg text-primary-foreground"
            style={{ background: top?.dimension.color ?? 'var(--muted-foreground)' }}
          >
            <Award className="size-5" aria-hidden="true" />
          </span>
        </div>
        <p className="font-heading text-2xl font-bold" style={{ color: top?.dimension.color }}>
          {top ? top.dimension.name : '—'}
        </p>
        <p className="text-xs text-muted-foreground">
          {top
            ? `نسبة تفعيل ${formatPercent(top.activation)} · ${formatNumber(top.programs)} برنامجاً منفذاً`
            : 'لا توجد بيانات ضمن الفلاتر الحالية'}
        </p>
      </article>
    </section>
  )
}