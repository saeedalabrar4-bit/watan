ts
import { emptyDims, recordId, type DimensionValues, type SchoolRecord } from './data'
import { CHANNELS, DIMENSIONS, SEMESTER_1, SEMESTER_2, SEMESTER_COMPARE, type Dimension } from './dimensions'

const COLUMNS = {
  school: 'اسم المدرسة',
  governorate: 'الولاية',
  stage: 'المرحلة',
  dimension: 'اسم البُعد',
  curriculum: 'عدد الحصص الموظفة',
  extracurricular: 'عدد الأنشطة اللاصفية',
  community: 'عدد المبادرات المجتمعية',
  students: 'عدد الطلبة المستفيدين',
  activation: 'نسبة الإنجاز',
  initiative: 'اسم أبرز مبادرة',
  evidence: 'رابط الشواهد',
} as const

const SEMESTER_COLUMN = 'الفصل الدراسي'
const TEMPLATE_HEADERS: string[] = [...Object.values(COLUMNS), SEMESTER_COLUMN]
const EXPORT_HEADERS = TEMPLATE_HEADERS

const MAX_FILE_BYTES = 10 * 1024 * 1024
const MAX_ROWS = 20000

type Workbook = { headers: string[]; rows: (string | number)[][]; sheetName: string; guide?: string[][] }

async function writeWorkbook({ headers, rows, sheetName, guide }: Workbook, fileName: string) {
  const XLSX = await import('xlsx')
  const wb = XLSX.utils.book_new()
  const ws = XLSX.utils.aoa_to_sheet([headers, ...rows])
  ws['!cols'] = headers.map((h) => ({ wch: Math.max(16, h.length + 6) }))
  ws['!cols'][0] = { wch: 28 }
  XLSX.utils.book_append_sheet(wb, ws, sheetName)

  if (guide) {
    const guideSheet = XLSX.utils.aoa_to_sheet(guide)
    guideSheet['!cols'] = [{ wch: 6 }, { wch: 100 }]
    XLSX.utils.book_append_sheet(wb, guideSheet, 'التعليمات')
  }

  wb.Workbook = { Views: [{ RTL: true }] }
  XLSX.writeFile(wb, fileName)
}

export function downloadTemplate() {
  return writeWorkbook(
    {
      headers: TEMPLATE_HEADERS,
      rows: [],
      sheetName: 'بيانات المدارس',
      guide: [
        ['تعليمات تعبئة قالب أبعاد المواطنة التسعة'],
        [],
        ['1', 'صف واحد لكل بُعد في كل مدرسة (أي ٩ صفوف لكل مدرسة).'],
        ['2', `عمود "${COLUMNS.dimension}" يكتب فيه أحد الأبعاد: ${DIMENSIONS.map((d) => d.name).join('، ')}.`],
        ['3', `عمود "${COLUMNS.governorate}": صحار، شناص، لوى، صحم، الخابورة، السويق.`],
        ['4', 'أعمدة الحصص والأنشطة والمبادرات والطلبة أعداد صحيحة.'],
        ['5', `"${COLUMNS.activation}" رقم من 0 إلى 100.`],
        ['6', `"${COLUMNS.evidence}" رابط يبدأ بـ https:// (مثل مجلد Google Drive أو OneDrive).`],
        ['7', `عمود "${SEMESTER_COLUMN}": اكتب (${SEMESTER_1}) أو (${SEMESTER_2})، وإذا تُرك فارغاً سيُعتمد الفصل المختار حالياً في اللوحة.`],
        ['8', 'احفظ الملف بصيغة Excel أو CSV (UTF-8) ثم ارفعه من زر "تغذية البيانات".'],
      ],
    },
    'قالب-أبعاد-المواطنة-التسعة.xlsx',
  )
}

export function exportRecords(records: SchoolRecord[]) {
  const rows: (string | number)[][] = []
  for (const r of records) {
    for (const d of DIMENSIONS) {
      const v = r.dims[d.key]
      rows.push([
        r.school,
        r.governorate,
        r.stage,
        d.name,
        v.curriculum,
        v.extracurricular,
        v.community,
        v.students,
        v.activation,
        v.initiative,
        v.evidenceUrl,
        r.semester,
      ])
    }
  }
  return writeWorkbook({ headers: EXPORT_HEADERS, rows, sheetName: 'بيانات المدارس' }, 'بيانات-أبعاد-المواطنة.xlsx')
}

const ARABIC_DIGITS = /[٠-٩]/g
const DIACRITICS = /[\u064B-\u0652\u0640]/g

function normalizeText(value: unknown) {
  return String(value ?? '')
    .replace(ARABIC_DIGITS, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
    .trim()
}

function headerKey(value: string) {
  return value
    .replace(DIACRITICS, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/\s+/g, ' ')
    .trim()
}

function arabicKey(value: string) {
  return headerKey(value)
    .replace(/^البعد\s*/, '')
    .replace(/^بعد\s*/, '')
}

const DIMENSION_LOOKUP = new Map<string, Dimension>()
for (const d of DIMENSIONS) {
  DIMENSION_LOOKUP.set(arabicKey(d.name), d)
  DIMENSION_LOOKUP.set(arabicKey(d.short), d)
  DIMENSION_LOOKUP.set(String(d.order), d)
}

function toNumber(value: unknown) {
  if (typeof value === 'number') return Number.isFinite(value) ? value : 0
  const cleaned = normalizeText(value).replace(/[%٪,\s]/g, '').replace('٫', '.')
  const n = Number(cleaned)
  return Number.isFinite(n) ? n : 0
}

function toActivation(value: unknown) {
  let n = toNumber(value)
  if (typeof value === 'number' && n > 0 && n <= 1 && !Number.isInteger(n)) n *= 100
  return Math.round(Math.min(100, Math.max(0, n)) * 10) / 10
}

function toCount(value: unknown, max = 10000) {
  return Math.min(max, Math.max(0, Math.round(toNumber(value))))
}

export function sanitizeUrl(value: unknown) {
  const raw = normalizeText(value).slice(0, 500)
  if (!raw) return ''
  try {
    const url = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`)
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.toString() : ''
  } catch {
    return ''
  }
}

function normalizeSemester(value: unknown, fallback: string) {
  const safeFallback = fallback === SEMESTER_COMPARE ? SEMESTER_1 : fallback
  const s = normalizeText(value)
  if (!s) return safeFallback
  if (s.includes('الأول') || s.includes('الاول') || s === '1') return SEMESTER_1
  if (s.includes('الثاني') || s === '2') return SEMESTER_2
  return safeFallback
}

export type ParseResult = {
  records: SchoolRecord[]
  skipped: number
  missingColumns: string[]
}

type Row = Record<string, unknown>

export async function parseSchoolsFile(file: File, fallbackSemester: string): Promise<ParseResult> {
  if (file.size > MAX_FILE_BYTES) {
    throw new Error('حجم الملف يتجاوز 10 ميغابايت.')
  }
  const XLSX = await import('xlsx')
  const buffer = await file.arrayBuffer()
  const wb = XLSX.read(buffer, { type: 'array', codepage: 65001 })
  const sheet = wb.Sheets[wb.SheetNames[0]]
  if (!sheet) throw new Error('الملف لا يحتوي على أي ورقة بيانات.')

  const rawRows = XLSX.utils.sheet_to_json<Row>(sheet, { defval: '' })
  if (rawRows.length > MAX_ROWS) {
    throw new Error(`عدد الصفوف يتجاوز الحد المسموح (${MAX_ROWS}).`)
  }

  const rows = rawRows.map((raw) => {
    const row: Row = {}
    for (const [k, v] of Object.entries(raw)) row[headerKey(k)] = v
    return row
  })
  const present = new Set(rows.length ? Object.keys(rows[0]) : [])

  if (!present.has(headerKey(COLUMNS.school))) {
    throw new Error(`لم يتم العثور على عمود "${COLUMNS.school}". تأكد من أسماء الأعمدة في الملف.`)
  }

  const coreHeaders = Object.values(COLUMNS)
  const missingColumns = coreHeaders.filter((h) => !present.has(headerKey(h)))
  const byId = new Map<string, SchoolRecord>()
  let skipped = 0

  for (const row of rows) {
    const school = normalizeText(row[headerKey(COLUMNS.school)]).slice(0, 120)
    const dimension = DIMENSION_LOOKUP.get(arabicKey(normalizeText(row[headerKey(COLUMNS.dimension)])))
    if (!school || !dimension) {
      skipped++
      continue
    }
    const governorate = normalizeText(row[headerKey(COLUMNS.governorate)]).slice(0, 80) || 'غير محدد'
    const stage = normalizeText(row[headerKey(COLUMNS.stage)]).slice(0, 80) || 'غير محدد'
    const semester = normalizeSemester(row[headerKey(SEMESTER_COLUMN)], fallbackSemester)
    const id = recordId(semester, governorate, school)

    let record = byId.get(id)
    if (!record) {
      record = { id, governorate, school, stage, semester, dims: emptyDims() }
      byId.set(id, record)
    }

    const values: DimensionValues = {
      activation: toActivation(row[headerKey(COLUMNS.activation)]),
      curriculum: toCount(row[headerKey(COLUMNS.curriculum)]),
      extracurricular: toCount(row[headerKey(COLUMNS.extracurricular)]),
      community: toCount(row[headerKey(COLUMNS.community)]),
      students: toCount(row[headerKey(COLUMNS.students)], 100000),
      initiative: normalizeText(row[headerKey(COLUMNS.initiative)]).slice(0, 160),
      evidenceUrl: sanitizeUrl(row[headerKey(COLUMNS.evidence)]),
    }
    record.dims[dimension.key] = values
  }

  return { records: Array.from(byId.values()), skipped, missingColumns }
}