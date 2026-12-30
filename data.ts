import {
  DIMENSIONS,
  SEMESTER_1,
  SEMESTER_2,
  type DimensionKey,
} from './dimensions'

export type DimensionValues = {
  activation: number
  curriculum: number
  extracurricular: number
  community: number
  students: number
  initiative: string
  evidenceUrl: string
}

export type SchoolRecord = {
  id: string
  governorate: string
  school: string
  stage: string
  semester: string
  dims: Record<DimensionKey, DimensionValues>
}

export function recordId(semester: string, governorate: string, school: string) {
  return `${semester}|${governorate}|${school}`
}

export function emptyDims(): Record<DimensionKey, DimensionValues> {
  return Object.fromEntries(
    DIMENSIONS.map((d) => [
      d.key,
      { activation: 0, curriculum: 0, extracurricular: 0, community: 0, students: 0, initiative: '', evidenceUrl: '' },
    ]),
  ) as Record<DimensionKey, DimensionValues>
}

export function programsOf(v: DimensionValues) {
  return v.curriculum + v.extracurricular + v.community
}

function mulberry32(seed: number) {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const SAMPLE_SCHOOLS: Record<string, string[]> = {
  صحار: [
    'مدرسة الخليل بن أحمد',
    'مدرسة السيدة فاطمة',
    'مدرسة النهضة',
    'مدرسة الإمام جابر بن زيد',
    'مدرسة ابن خلدون',
    'مدرسة الفجر',
    'مدرسة المعرفة',
  ],
  شناص: ['مدرسة شناص', 'مدرسة ابن رشد', 'مدرسة الأمل', 'مدرسة الفيحاء', 'مدرسة اللبان'],
  لوى: ['مدرسة لوى', 'مدرسة الوادي الكبير', 'مدرسة الحزم', 'مدرسة الفارابي', 'مدرسة الأوابين'],
  صحم: ['مدرسة صحم', 'مدرسة الجبل الأخضر', 'مدرسة الرواد', 'مدرسة بهلاء', 'مدرسة سمائل', 'مدرسة القابل'],
  الخابورة: ['مدرسة الخابورة', 'مدرسة الخوض', 'مدرسة المضيبي', 'مدرسة الهدى', 'مدرسة بدية'],
  السويق: ['مدرسة السويق', 'مدرسة الحافة', 'مدرسة مرباط', 'مدرسة الإشراق', 'مدرسة ينقل', 'مدرسة ضنك', 'مدرسة الرفعة'],
}

const SAMPLE_STAGES = ['الحلقة الأولى', 'الحلقة الثانية', 'التعليم ما بعد الأساسي']

const DIMENSION_BASELINE: Record<DimensionKey, number> = {
  national: 88,
  religious: 84,
  cultural: 74,
  legal: 58,
  social: 80,
  technical: 67,
  environmental: 71,
  economic: 54,
  global: 51,
}

const CHANNEL_WEIGHTS: Record<DimensionKey, [number, number, number]> = {
  national: [0.4, 0.4, 0.2],
  religious: [0.5, 0.35, 0.15],
  cultural: [0.35, 0.45, 0.2],
  legal: [0.55, 0.3, 0.15],
  social: [0.25, 0.35, 0.4],
  technical: [0.45, 0.4, 0.15],
  environmental: [0.25, 0.4, 0.35],
  economic: [0.4, 0.3, 0.3],
  global: [0.45, 0.4, 0.15],
}

const SAMPLE_INITIATIVES: Record<DimensionKey, string[]> = {
  national: ['سفراء الهوية العُمانية', 'مسابقة عُمان في قلوبنا', 'ركن التراث الوطني'],
  religious: ['قيمنا سلوكنا', 'مبادرة الصدق منهجي', 'حلقات القيم الأسبوعية'],
  cultural: ['مهرجان الموروث الشعبي', 'نادي القراءة العُماني', 'معرض الفنون التقليدية'],
  legal: ['البرلمان الطلابي', 'أعرف حقوقي وواجباتي', 'محكمة صورية مدرسية'],
  social: ['تطوع لأجل الحي', 'جسور التواصل الأسري', 'رفقاء الدعم الطلابي'],
  technical: ['المواطنة الرقمية الآمنة', 'نادي البرمجة والروبوت', 'سفراء الأمن السيبراني'],
  environmental: ['مدرستي خضراء', 'حملة شواطئنا نظيفة', 'التدوير من أجل الباطنة'],
  economic: ['السوق المدرسي الصغير', 'رواد الأعمال الصغار', 'ثقافة الادخار'],
  global: ['نموذج الأمم المتحدة', 'عُمان والعالم', 'تبادل ثقافي افتراضي'],
}

export function generateSampleData(): SchoolRecord[] {
  const rand = mulberry32(20260214)
  const records: SchoolRecord[] = []
  const govFactors = [4, -3, 2, -1, 5, -6, -2]
  let schoolIndex = 0

  Object.entries(SAMPLE_SCHOOLS).forEach(([governorate, schools], gi) => {
    schools.forEach((school) => {
      const stage = SAMPLE_STAGES[schoolIndex % SAMPLE_STAGES.length]
      const schoolFactor = (rand() - 0.5) * 18
      schoolIndex++

      for (const semester of [SEMESTER_1, SEMESTER_2]) {
        const semesterShift = semester === SEMESTER_1 ? -7 : 0
        const dims = emptyDims()
        for (const d of DIMENSIONS) {
          const notApplied = rand() < (DIMENSION_BASELINE[d.key] < 60 ? 0.14 : 0.04)
          if (notApplied) continue
          const activation = Math.round(
            Math.min(
              100,
              Math.max(
                12,
                DIMENSION_BASELINE[d.key] +
                  govFactors[gi] +
                  schoolFactor +
                  semesterShift +
                  (rand() - 0.5) * 16,
              ),
            ),
          )
          const total = Math.max(1, Math.round((activation / 100) * (6 + rand() * 9)))
          const [w1, w2] = CHANNEL_WEIGHTS[d.key]
          const curriculum = Math.round(total * w1)
          const extracurricular = Math.round(total * w2)
          const community = Math.max(0, total - curriculum - extracurricular)
          const students = Math.round(total * (18 + rand() * 22))
          const pool = SAMPLE_INITIATIVES[d.key]
          const initiative = pool[Math.floor(rand() * pool.length)]
          dims[d.key] = { activation, curriculum, extracurricular, community, students, initiative, evidenceUrl: '' }
        }
        records.push({
          id: recordId(semester, governorate, school),
          governorate,
          school,
          stage,
          semester,
          dims,
        })
      }
    })
  })

  return records
}

export const SEMESTER_DEFAULT = SEMESTER_2
