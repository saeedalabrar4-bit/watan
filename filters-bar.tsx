'use client'

import { useId } from 'react'
import { SlidersHorizontal } from 'lucide-react'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import type { Filters } from '@/lib/citizenship/aggregate'
import { ALL_GOVERNORATES, ALL_SCHOOLS, ALL_STAGES } from '@/lib/citizenship/dimensions'

type Options = {
  governorates: string[]
  stages: string[]
  semesters: string[]
  schools: string[]
}

type Props = {
  filters: Filters
  options: Options
  onChange: (patch: Partial<Filters>) => void
}

function FilterSelect({
  label,
  value,
  items,
  onValueChange,
}: {
  label: string
  value: string
  items: string[]
  onValueChange: (value: string) => void
}) {
  const id = useId()
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label id={id} className="text-xs font-medium text-muted-foreground">
        {label}
      </label>
      <Select value={value} onValueChange={(v) => v && onValueChange(v as string)}>
        <SelectTrigger aria-labelledby={id} className="h-10 w-full bg-card">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {items.map((item) => (
            <SelectItem key={item} value={item}>
              {item}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}

export function FiltersBar({ filters, options, onChange }: Props) {
  return (
    <section
      aria-label="شريط الفلاتر"
      className="rise-in grid grid-cols-1 gap-4 rounded-xl border border-border bg-card p-4 sm:grid-cols-2 lg:grid-cols-[auto_repeat(4,minmax(0,1fr))] lg:items-end"
      style={{ animationDelay: '60ms' }}
    >
      <div className="hidden items-center gap-2 self-center ps-1 pe-3 text-sm font-semibold text-primary lg:flex">
        <SlidersHorizontal className="size-4" aria-hidden="true" />
        تصفية
      </div>
      <FilterSelect
        label="الولاية"
        value={filters.governorate}
        items={[ALL_GOVERNORATES, ...options.governorates]}
        onValueChange={(governorate) => onChange({ governorate })}
      />
      <FilterSelect
        label="اسم المدرسة"
        value={filters.school}
        items={[ALL_SCHOOLS, ...options.schools]}
        onValueChange={(school) => onChange({ school })}
      />
      <FilterSelect
        label="المرحلة الدراسية"
        value={filters.stage}
        items={[ALL_STAGES, ...options.stages]}
        onValueChange={(stage) => onChange({ stage })}
      />
      <FilterSelect
        label="الفصل الدراسي"
        value={filters.semester}
        items={options.semesters}
        onValueChange={(semester) => onChange({ semester })}
      />
    </section>
  )
}
