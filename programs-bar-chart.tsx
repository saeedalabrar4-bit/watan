ts
export type DimensionKey =
  | 'national'
  | 'religious'
  | 'cultural'
  | 'legal'
  | 'social'
  | 'technical'
  | 'environmental'
  | 'economic'
  | 'global'

export type Dimension = {
  key: DimensionKey
  order: number
  name: string
  short: string
  color: string
  colorName: string
}

export const DIMENSIONS: Dimension[] = [
  { key: 'national', order: 1, name: 'البعد الوطني', short: 'الوطني', color: '#3446A8', colorName: 'أزرق نيلي' },
  { key: 'religious', order: 2, name: 'البعد الديني القيمي', short: 'الديني القيمي', color: '#C2185B', colorName: 'وردي فوشيا' },
  { key: 'cultural', order: 3, name: 'البعد الثقافي', short: 'الثقافي', color: '#00897B', colorName: 'أزرق مخضر' },
  { key: 'legal', order: 4, name: 'البعد القانوني', short: 'القانوني', color: '#9575CD', colorName: 'بنفسجي فاتح' },
  { key: 'social', order: 5, name: 'البعد الإجتماعي', short: 'الإجتماعي', color: '#2E9D4A', colorName: 'أخضر' },
  { key: 'technical', order: 6, name: 'البعد التقني', short: 'التقني', color: '#0A9BD9', colorName: 'أزرق سماوي' },
  { key: 'environmental', order: 7, name: 'البعد البيئي', short: 'البيئي', color: '#D2601A', colorName: 'برتقالي محروق' },
  { key: 'economic', order: 8, name: 'البعد الإقتصادي', short: 'الإقتصادي', color: '#7A8B23', colorName: 'أخضر زيتوني' },
  { key: 'global', order: 9, name: 'البعد العالمي', short: 'العالمي', color: '#7B1FA2', colorName: 'أرجواني' },
]

export const DIMENSION_BY_KEY = Object.fromEntries(
  DIMENSIONS.map((d) => [d.key, d]),
) as Record<DimensionKey, Dimension>

export const SEMESTER_1 = 'الفصل الدراسي الأول'
export const SEMESTER_2 = 'الفصل الدراسي الثاني'
export const SEMESTER_COMPARE = 'مقارنة الفصلين'
export const SEMESTERS = [SEMESTER_1, SEMESTER_2, SEMESTER_COMPARE]

export const ALL_GOVERNORATES = 'جميع الولايات'
export const WILAYAT = ['صحار', 'شناص', 'لوى', 'صحم', 'الخابورة', 'السويق']
export const ALL_SCHOOLS = 'جميع المدارس'
export const ALL_STAGES = 'جميع المراحل'

export const CHANNELS = [
  { key: 'curriculum', label: 'المناهج الدراسية' },
  { key: 'extracurricular', label: 'الأنشطة اللاصفية' },
  { key: 'community', label: 'المبادرات المجتمعية' },
] as const

export type ChannelKey = (typeof CHANNELS)[number]['key']