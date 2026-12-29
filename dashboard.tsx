tsx
'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { generateSampleData, type SchoolRecord } from '@/lib/citizenship/data'
import {
  applyFilters,
  summarize,
  uniqueSorted,
  type Filters,
} from '@/lib/citizenship/aggregate'
import {
  ALL_GOVERNORATES,
  ALL_SCHOOLS,
  ALL_STAGES,
  SEMESTER_1,
  SEMESTER_COMPARE,
  SEMESTERS,
  WILAYAT,
  type DimensionKey,
} from '@/lib/citizenship/dimensions'
import { downloadTemplate, exportRecords, parseSchoolsFile } from '@/lib/citizenship/excel'
import { DashboardHeader } from './header'
import { FiltersBar } from './filters-bar'
import { KpiCards } from './kpi-cards'
import { DimensionGrid } from './dimension-grid'
import { DimensionSheet } from './dimension-sheet'
import { ActivationRadar } from './activation-radar'
import { ProgramsBarChart } from './programs-bar-chart'
import { ManualEditorDialog } from './manual-editor-dialog'
import { DataStatus, type DataSource, type Notice } from './data-status'

const INITIAL_FILTERS: Filters = {
  governorate: ALL_GOVERNORATES,
  school: ALL_SCHOOLS,
  stage: ALL_STAGES,
  semester: SEMESTER_1,
}

export function Dashboard() {
  const [records, setRecords] = useState<SchoolRecord[]>(generateSampleData)
  const [source, setSource] = useState<DataSource>({ type: 'sample' })
  const [notice, setNotice] = useState<Notice | null>(null)
  const [filters, setFilters] = useState<Filters>(INITIAL_FILTERS)
  const [selectedDim, setSelectedDim] = useState<DimensionKey | null>(null)
  const [editorOpen, setEditorOpen] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [presenting, setPresenting] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!presenting) return
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape' && !document.fullscreenElement) setPresenting(false)
    }
    function onFullscreenChange() {
      if (!document.fullscreenElement) setPresenting(false)
    }
    window.addEventListener('keydown', onKey)
    document.addEventListener('fullscreenchange', onFullscreenChange)
    return () => {
      window.removeEventListener('keydown', onKey)
      document.removeEventListener('fullscreenchange', onFullscreenChange)
    }
  }, [presenting])

  function togglePresenting() {
    if (presenting) {
      setPresenting(false)
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {})
      return
    }
    setEditorOpen(false)
    setNotice(null)
    setPresenting(true)
    document.documentElement.requestFullscreen?.().catch(() => {})
  }

  const isComparison = filters.semester === SEMESTER_COMPARE
  const filtered = useMemo(() => applyFilters(records, filters), [records, filters])
  const summary = useMemo(() => summarize(filtered, isComparison), [filtered, isComparison])

  const options = useMemo(() => {
    const extraWilayat = uniqueSorted(records.map((r) => r.governorate)).filter((g) => !WILAYAT.includes(g))
    const governorates = [...WILAYAT, ...extraWilayat]
    const stages = uniqueSorted(records.map((r) => r.stage))
    const semesters = [...SEMESTERS]
    const schools = uniqueSorted(
      records
        .filter(
          (r) =>
            (filters.semester === SEMESTER_COMPARE || r.semester === filters.semester) &&
            (filters.governorate === ALL_GOVERNORATES || r.governorate === filters.governorate) &&
            (filters.stage === ALL_STAGES || r.stage === filters.stage),
        )
        .map((r) => r.school),
    )
    return { governorates, stages, semesters, schools }
  }, [records, filters.semester, filters.governorate, filters.stage])

  function updateFilters(patch: Partial<Filters>) {
    setFilters((prev) => {
      const next = { ...prev, ...patch }
      if (('governorate' in patch || 'stage' in patch || 'semester' in patch) && !('school' in patch)) {
        next.school = ALL_SCHOOLS
      }
      return next
    })
  }

  async function handleFile(file: File) {
    setUploading(true)
    setNotice(null)
    try {
      const result = await parseSchoolsFile(file, filters.semester)
      if (result.records.length === 0) {
        setNotice({ tone: 'error', text: 'لم يتم العثور على صفوف صالحة في الملف. تأكد من أسماء الأعمدة.' })
        return
      }

      // دمج بيانات الفصل الجديد مع البيانات المرفوعة مسبقاً للفصل الآخر دون مسحها
      setRecords((prev) => {
        const base = source.type === 'sample' ? [] : prev
        const map = new Map<string, SchoolRecord>(base.map((r) => [r.id, r]))
        for (const r of result.records) {
          map.set(r.id, r)
        }
        return Array.from(map.values())
      })

      setSource({ type: 'upload', fileName: file.name })
      const uploadedSemesters = new Set(result.records.map((r) => r.semester))
      const nextSemester =
        uploadedSemesters.size > 1
          ? SEMESTER_COMPARE
          : uploadedSemesters.has(filters.semester)
            ? filters.semester
            : result.records[0].semester

      setFilters({
        ...INITIAL_FILTERS,
        semester: nextSemester,
      })

      const extras: string[] = []
      if (result.skipped) extras.push(`تم تجاهل ${result.skipped} صف فارغ`)
      if (result.missingColumns.length) extras.push(`${result.missingColumns.length} عمود مفقود اعتُبرت قيمته صفراً`)
      setNotice({
        tone: extras.length ? 'warning' : 'success',
        text: `تم تحميل ${result.records.length} مدرسة بنجاح وتحديث جميع المؤشرات.${extras.length ? ` (${extras.join('، ')})` : ''}`,
      })
    } catch (error) {
      setNotice({
        tone: 'error',
        text: error instanceof Error ? error.message : 'تعذّر قراءة الملف. تأكد من صيغته.',
      })
    } finally {
      setUploading(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  function handleSaveRecords(next: SchoolRecord[]) {
    setRecords(next)
    setSource((prev) => (prev.type === 'sample' ? { type: 'manual' } : prev))
    setNotice({ tone: 'success', text: 'تم حفظ التعديلات وتحديث جميع البطاقات والرسوم البيانية.' })
  }

  function handleResetSample() {
    setRecords(generateSampleData())
    setSource({ type: 'sample' })
    setFilters(INITIAL_FILTERS)
    setNotice(null)
  }

  const selectedSummary = summary.dimensions.find((d) => d.dimension.key === selectedDim) ?? null

  return (
    <div className="flex min-h-dvh flex-col">
      <DashboardHeader
        uploading={uploading}
        presenting={presenting}
        onTogglePresent={togglePresenting}
        onUploadClick={() => fileInputRef.current?.click()}
        onManualClick={() => setEditorOpen(true)}
        onTemplateClick={() => downloadTemplate()}
      />
      <input
        ref={fileInputRef}
        type="file"
        accept=".xlsx,.xls,.csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel,text/csv"
        className="sr-only"
        aria-label="رفع ملف بيانات المدارس"
        tabIndex={-1}
        onChange={(e) => {
          const file = e.target.files?.[0]
          if (file) handleFile(file)
        }}
      />

      <main className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col gap-6 px-4 py-6 md:px-8">
        <section className="rise-in flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex flex-col gap-1.5">
            <p className="text-sm font-medium text-gold-foreground">
              {filters.semester} · العام الدراسي ٢٠٢٦ / ٢٠٢٧
            </p>
            <h1 className="font-heading text-2xl font-bold text-balance text-foreground md:text-3xl">
              تفعيل أبعاد المواطنة التسعة في المدارس
            </h1>
          </div>
          <DataStatus
            source={source}
            notice={notice}
            recordCount={records.length}
            onReset={handleResetSample}
            onExport={() => exportRecords(records)}
            onDismissNotice={() => setNotice(null)}
            presenting={presenting}
          />
        </section>

        <FiltersBar filters={filters} options={options} onChange={updateFilters} />

        <KpiCards summary={summary} />

        <section aria-labelledby="dims-heading" className="flex flex-col gap-4">
          <div className="flex items-baseline justify-between gap-4">
            <h2 id="dims-heading" className="font-heading text-lg font-semibold">
              الأبعاد التسعة
            </h2>
            <p className="text-sm text-muted-foreground">انقر على أي بُعد لعرض تفاصيل التوظيف وأعلى المدارس أداءً</p>
          </div>
          <DimensionGrid dimensions={summary.dimensions} onSelect={setSelectedDim} />
        </section>

        <section aria-label="الرسوم البيانية التحليلية" className="grid gap-6 lg:grid-cols-5">
          <ActivationRadar dimensions={summary.dimensions} className="lg:col-span-2" />
          <ProgramsBarChart dimensions={summary.dimensions} className="lg:col-span-3" />
        </section>
      </main>

      <footer className="border-t border-border bg-card">
        <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-1 px-4 py-4 text-xs text-muted-foreground md:flex-row md:justify-between md:px-8">
          <span>سلطنة عُمان - وزارة التعليم - المديرية العامة للتعليم بمحافظة شمال الباطنة</span>
          <span>منصة مؤشرات المواطنة المدرسية</span>
        </div>
      </footer>

      <DimensionSheet
        summary={selectedSummary}
        open={selectedDim !== null}
        onOpenChange={(open) => !open && setSelectedDim(null)}
      />

      <ManualEditorDialog
        open={editorOpen}
        onOpenChange={setEditorOpen}
        records={records}
        defaultSemester={filters.semester === SEMESTER_COMPARE ? SEMESTER_1 : filters.semester}
        onSave={handleSaveRecords}
      />
    </div>
  )
}