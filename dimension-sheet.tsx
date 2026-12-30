'use client'

import { BookOpen, HandHeart, Trophy, Users } from 'lucide-react'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { formatNumber, formatPercent, type DimensionSummary } from '@/lib/citizenship/aggregate'
import { ProgressRing } from './progress-ring'

type Props = {
  summary: DimensionSummary | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

const CHANNEL_META = [
  { key: 'curriculum', label: 'المناهج الدراسية', icon: BookOpen, hint: 'دروس ووحدات موظَّفة داخل الخطط الدراسية' },
  { key: 'extracurricular', label: 'الأنشطة اللاصفية', icon: Users, hint: 'جماعات وبرامج ومسابقات طلابية' },
  { key: 'community', label: 'المبادرات المجتمعية', icon: HandHeart, hint: 'شراكات وفعاليات مع المجتمع المحلي' },
] as const

export function DimensionSheet({ summary, open, onOpenChange }: Props) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="left" className="w-full gap-0 overflow-y-auto sm:max-w-lg">
        {summary && <SheetBody summary={summary} />}
      </SheetContent>
    </Sheet>
  )
}

function SheetBody({ summary }: { summary: DimensionSummary }) {
  const color = summary.dimension.color
  const total = summary.programs || 1

  return (
    <>
      <div className="h-2 w-full shrink-0" style={{ background: color }} aria-hidden="true" />
      <SheetHeader className="gap-4 p-6 pe-14">
        <div className="flex flex-col gap-1">
          <SheetTitle className="font-heading text-xl font-bold" style={{ color }}>
            {summary.dimension.name}
          </SheetTitle>
          <SheetDescription>تفاصيل توظيف البُعد وترتيب المدارس الأعلى أداءً ضمن الفلاتر الحالية</SheetDescription>
        </div>
        <div className="flex items-center gap-5">
          <ProgressRing value={summary.activation} color={color} size={104} stroke={9} />
          <dl className="grid flex-1 grid-cols-2 gap-3">
            <div className="flex flex-col gap-0.5 rounded-lg bg-muted p-3">
              <dt className="text-xs text-muted-foreground">المدارس المطبقة</dt>
              <dd className="font-heading text-2xl font-bold tabular-nums">{formatNumber(summary.schoolsApplied)}</dd>
            </div>
            <div className="flex flex-col gap-0.5 rounded-lg bg-muted p-3">
              <dt className="text-xs text-muted-foreground">البرامج المنفذة</dt>
              <dd className="font-heading text-2xl font-bold tabular-nums">{formatNumber(summary.programs)}</dd>
            </div>
          </dl>
        </div>
      </SheetHeader>

      <section aria-labelledby="channels-heading" className="flex flex-col gap-3 border-t border-border px-6 py-5">
        <h3 id="channels-heading" className="font-heading text-sm font-semibold">
          مجالات التوظيف
        </h3>
        <ul className="flex flex-col gap-3">
          {CHANNEL_META.map((c) => {
            const value = summary[c.key]
            const share = Math.round((value / total) * 100)
            return (
              <li key={c.key} className="flex flex-col gap-2 rounded-lg border border-border p-3">
                <div className="flex items-center gap-3">
                  <span
                    className="flex size-9 shrink-0 items-center justify-center rounded-lg"
                    style={{ background: `color-mix(in oklab, ${color} 12%, transparent)`, color }}
                  >
                    <c.icon className="size-4.5" aria-hidden="true" />
                  </span>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <span className="text-sm font-semibold">{c.label}</span>
                    <span className="text-xs text-muted-foreground">{c.hint}</span>
                  </div>
                  <div className="flex flex-col items-end">
                    <span className="font-heading text-lg font-bold tabular-nums">{formatNumber(value)}</span>
                    <span className="text-xs text-muted-foreground">{share.toLocaleString('ar-EG')}٪</span>
                  </div>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-muted" aria-hidden="true">
                  <div className="h-full rounded-full" style={{ width: `${share}%`, background: color }} />
                </div>
              </li>
            )
          })}
        </ul>
      </section>

      <section aria-labelledby="top-schools-heading" className="flex flex-col gap-3 border-t border-border px-6 py-5">
        <h3 id="top-schools-heading" className="flex items-center gap-2 font-heading text-sm font-semibold">
          <Trophy className="size-4" style={{ color }} aria-hidden="true" />
          أعلى المدارس أداءً في هذا البُعد
        </h3>
        {summary.topSchools.length === 0 ? (
          <p className="text-sm text-muted-foreground">لا توجد مدارس مطبّقة لهذا البُعد ضمن الفلاتر الحالية.</p>
        ) : (
          <ol className="flex flex-col divide-y divide-border rounded-lg border border-border">
            {summary.topSchools.map((s, i) => (
              <li key={`${s.governorate}-${s.school}`} className="flex items-center gap-3 px-3 py-2.5">
                <span
                  className="flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-bold"
                  style={
                    i === 0
                      ? { background: color, color: 'var(--primary-foreground)' }
                      : { background: 'var(--muted)', color: 'var(--muted-foreground)' }
                  }
                >
                  {(i + 1).toLocaleString('ar-EG')}
                </span>
                <div className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-sm font-medium">{s.school}</span>
                  <span className="truncate text-xs text-muted-foreground">{s.governorate}</span>
                </div>
                <div className="flex flex-col items-end">
                  <span className="font-heading text-sm font-bold tabular-nums" style={{ color }}>
                    {formatPercent(s.activation)}
                  </span>
                  <span className="text-xs text-muted-foreground">{formatNumber(s.programs)} برنامج</span>
                </div>
              </li>
            ))}
          </ol>
        )}
      </section>
    </>
  )
}
