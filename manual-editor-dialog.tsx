'use client'

import { useId, useMemo, useState } from 'react'
import { Plus, Save } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  emptyDims,
  programsOf,
  recordId,
  type DimensionValues,
  type SchoolRecord,
} from '@/lib/citizenship/data'
import { DIMENSIONS, SEMESTERS, type DimensionKey } from '@/lib/citizenship/dimensions'
import { uniqueSorted } from '@/lib/citizenship/aggregate'

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  records: SchoolRecord[]
  defaultSemester: string
  onSave: (records: SchoolRecord[]) => void
}

export function ManualEditorDialog({ open, onOpenChange, records, defaultSemester, onSave }: Props) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92dvh] gap-0 overflow-hidden p-0 sm:max-w-4xl">
        {open && (
          <EditorBody
            records={records}
            defaultSemester={defaultSemester}
            onCancel={() => onOpenChange(false)}
            onSave={(next) => {
              onSave(next)
              onOpenChange(false)
            }}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}

const NEW_SCHOOL = '__new__'
const NUMERIC_FIELDS = ['activation', 'curriculum', 'extracurricular', 'community', 'students'] as const
type NumericField = (typeof NUMERIC_FIELDS)[number]

function cloneDims(dims: Record<DimensionKey, DimensionValues>) {
  return Object.fromEntries(
    Object.entries(dims).map(([k, v]) => [k, { ...v }]),
  ) as Record<DimensionKey, DimensionValues>
}

function EditorBody({
  records,
  defaultSemester,
  onCancel,
  onSave,
}: {
  records: SchoolRecord[]
  defaultSemester: string
  onCancel: () => void
  onSave: (records: SchoolRecord[]) => void
}) {
  const semesterLabelId = useId()
  const schoolLabelId = useId()
  const [semester, setSemester] = useState(defaultSemester)
  const semesterRecords = useMemo(
    () => records.filter((r) => r.semester === semester).sort((a, b) => a.school.localeCompare(b.school, 'ar')),
    [records, semester],
  )
  const [selectedId, setSelectedId] = useState<string>(semesterRecords[0]?.id ?? NEW_SCHOOL)
  const selected = semesterRecords.find((r) => r.id === selectedId)
  const [draft, setDraft] = useState(() => (selected ? cloneDims(selected.dims) : emptyDims()))
  const [newSchool, setNewSchool] = useState({ school: '', governorate: '', stage: '' })
  const [error, setError] = useState<string | null>(null)

  const governorates = useMemo(() => uniqueSorted(records.map((r) => r.governorate)), [records])
  const stages = useMemo(() => uniqueSorted(records.map((r) => r.stage)), [records])

  function selectRecord(id: string, list = semesterRecords) {
    setSelectedId(id)
    setError(null)
    const rec = list.find((r) => r.id === id)
    setDraft(rec ? cloneDims(rec.dims) : emptyDims())
  }

  function changeSemester(next: string) {
    setSemester(next)
    const list = records.filter((r) => r.semester === next).sort((a, b) => a.school.localeCompare(b.school, 'ar'))
    const sameSchool = selected && list.find((r) => r.school === selected.school && r.governorate === selected.governorate)
    selectRecord(sameSchool?.id ?? list[0]?.id ?? NEW_SCHOOL, list)
  }

  function updateCell(key: DimensionKey, field: NumericField, raw: string) {
    const n = Number(raw)
    const value = Number.isFinite(n)
      ? field === 'activation'
        ? Math.min(100, Math.max(0, n))
        : Math.min(field === 'students' ? 100000 : 10000, Math.max(0, Math.round(n)))
      : 0
    setDraft((prev) => ({ ...prev, [key]: { ...prev[key], [field]: value } }))
  }

  function handleSave() {
    if (selectedId === NEW_SCHOOL) {
      const school = newSchool.school.trim().slice(0, 120)
      const governorate = newSchool.governorate.trim().slice(0, 80)
      const stage = newSchool.stage.trim().slice(0, 80)
      if (!school || !governorate || !stage) {
        setError('يرجى إدخال اسم المدرسة والولاية والمرحلة الدراسية.')
        return
      }
      const id = recordId(semester, governorate, school)
      if (records.some((r) => r.id === id)) {
        setError('هذه المدرسة موجودة مسبقاً في هذا الفصل الدراسي. اخترها من القائمة لتعديلها.')
        return
      }
      onSave([...records, { id, school, governorate, stage, semester, dims: draft }])
      return
    }
    onSave(records.map((r) => (r.id === selectedId ? { ...r, dims: draft } : r)))
  }

  const totals = DIMENSIONS.reduce((s, d) => s + programsOf(draft[d.key]), 0)

  return (
    <div className="flex max-h-[92dvh] flex-col">
      <DialogHeader className="gap-1 border-b border-border p-5 pe-12">
        <DialogTitle className="font-heading text-lg font-bold">إدخال / تعديل الأرقام يدوياً</DialogTitle>
        <DialogDescription>
          اختر المدرسة والفصل الدراسي ثم عدّل نسب التفعيل وعدد البرامج لكل بُعد. تتحدث اللوحة فور الحفظ.
        </DialogDescription>
      </DialogHeader>

      <div className="flex flex-col gap-4 overflow-y-auto p-5">
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <label id={semesterLabelId} className="text-xs font-medium text-muted-foreground">
              الفصل الدراسي
            </label>
            <Select value={semester} onValueChange={(v) => v && changeSemester(v as string)}>
              <SelectTrigger aria-labelledby={semesterLabelId} className="h-10 w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {uniqueSorted([...SEMESTERS, ...records.map((r) => r.semester)]).map((s) => (
                  <SelectItem key={s} value={s}>
                    {s}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-col gap-1.5">
            <label id={schoolLabelId} className="text-xs font-medium text-muted-foreground">
              المدرسة
            </label>
            <Select
              value={selectedId}
              onValueChange={(v) => v && selectRecord(v as string)}
              items={[
                ...semesterRecords.map((r) => ({ value: r.id, label: `${r.school} — ${r.governorate}` })),
                { value: NEW_SCHOOL, label: '+ إضافة مدرسة جديدة' },
              ]}
            >
              <SelectTrigger aria-labelledby={schoolLabelId} className="h-10 w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {semesterRecords.map((r) => (
                  <SelectItem key={r.id} value={r.id}>
                    {r.school} — {r.governorate}
                  </SelectItem>
                ))}
                <SelectItem value={NEW_SCHOOL}>
                  <Plus className="size-4" aria-hidden="true" />
                  إضافة مدرسة جديدة
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {selectedId === NEW_SCHOOL && (
          <fieldset className="grid gap-3 rounded-lg border border-dashed border-border bg-muted/50 p-4 sm:grid-cols-3">
            <legend className="px-1 text-xs font-semibold text-primary">بيانات المدرسة الجديدة</legend>
            <LabeledInput
              label="اسم المدرسة"
              value={newSchool.school}
              onChange={(school) => setNewSchool((p) => ({ ...p, school }))}
            />
            <LabeledInput
              label="الولاية"
              value={newSchool.governorate}
              list="governorate-options"
              onChange={(governorate) => setNewSchool((p) => ({ ...p, governorate }))}
            />
            <LabeledInput
              label="المرحلة الدراسية"
              value={newSchool.stage}
              list="stage-options"
              onChange={(stage) => setNewSchool((p) => ({ ...p, stage }))}
            />
            <datalist id="governorate-options">
              {governorates.map((g) => (
                <option key={g} value={g} />
              ))}
            </datalist>
            <datalist id="stage-options">
              {stages.map((s) => (
                <option key={s} value={s} />
              ))}
            </datalist>
          </fieldset>
        )}

        <div className="overflow-x-auto rounded-lg border border-border">
          <table className="w-full min-w-[760px] text-sm">
            <caption className="sr-only">قيم الأبعاد التسعة للمدرسة المختارة</caption>
            <thead className="bg-muted text-xs text-muted-foreground">
              <tr>
                <th scope="col" className="px-3 py-2.5 text-start font-medium">البُعد</th>
                <th scope="col" className="px-2 py-2.5 text-start font-medium">نسبة التفعيل ٪</th>
                <th scope="col" className="px-2 py-2.5 text-start font-medium">المناهج الدراسية</th>
                <th scope="col" className="px-2 py-2.5 text-start font-medium">الأنشطة اللاصفية</th>
                <th scope="col" className="px-2 py-2.5 text-start font-medium">المبادرات المجتمعية</th>
                <th scope="col" className="px-2 py-2.5 text-start font-medium">الطلبة المستفيدون</th>
                <th scope="col" className="px-3 py-2.5 text-start font-medium">الإجمالي</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {DIMENSIONS.map((d) => {
                const v = draft[d.key]
                return (
                  <tr key={d.key}>
                    <th scope="row" className="px-3 py-2 text-start font-semibold">
                      <span className="flex items-center gap-2">
                        <span className="size-2.5 shrink-0 rounded-full" style={{ background: d.color }} aria-hidden="true" />
                        <span style={{ color: d.color }}>{d.name}</span>
                      </span>
                    </th>
                    {NUMERIC_FIELDS.map((field) => (
                      <td key={field} className="px-2 py-1.5">
                        <Input
                          type="number"
                          inputMode="decimal"
                          min={0}
                          max={field === 'activation' ? 100 : field === 'students' ? 100000 : 10000}
                          step={field === 'activation' ? 0.1 : 1}
                          value={v[field]}
                          onChange={(e) => updateCell(d.key, field, e.target.value)}
                          aria-label={`${d.name} - ${fieldLabel(field)}`}
                          className="h-9 w-24 tabular-nums"
                        />
                      </td>
                    ))}
                    <td className="px-3 py-2 font-heading font-semibold tabular-nums">
                      {programsOf(v).toLocaleString('ar-EG')}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-muted-foreground">
          إجمالي البرامج للمدرسة: <span className="font-semibold text-foreground">{totals.toLocaleString('ar-EG')}</span>
        </p>
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
      </div>

      <DialogFooter className="m-0 flex-row justify-end gap-2 border-t border-border p-4">
        <Button variant="outline" onClick={onCancel}>
          إلغاء
        </Button>
        <Button onClick={handleSave}>
          <Save aria-hidden="true" />
          حفظ وتحديث اللوحة
        </Button>
      </DialogFooter>
    </div>
  )
}

function fieldLabel(field: NumericField) {
  return {
    activation: 'نسبة التفعيل',
    curriculum: 'المناهج الدراسية',
    extracurricular: 'الأنشطة اللاصفية',
    community: 'المبادرات المجتمعية',
    students: 'الطلبة المستفيدون',
  }[field]
}

function LabeledInput({
  label,
  value,
  onChange,
  list,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  list?: string
}) {
  const id = useId()
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-xs font-medium text-muted-foreground">
        {label}
      </label>
      <Input id={id} value={value} list={list} maxLength={120} onChange={(e) => onChange(e.target.value)} className="h-9 bg-card" />
    </div>
  )
}
