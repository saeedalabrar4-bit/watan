ts
import { programsOf, type SchoolRecord } from './data'
import {
  ALL_GOVERNORATES,
  ALL_SCHOOLS,
  ALL_STAGES,
  DIMENSIONS,
  SEMESTER_1,
  SEMESTER_2,
  SEMESTER_COMPARE,
  type Dimension,
  type DimensionKey,
} from './dimensions'

export type Filters = {
  governorate: string
  school: string
  stage: string
  semester: string
}

export type DimensionSummary = {
  dimension: Dimension
  activation: number
  activationSem1?: number
  activationSem2?: number
  activationDelta?: number
  schoolsApplied: number
  programs: number
  programsSem1?: number
  programsSem2?: number
  curriculum: number
  extracurricular: number
  community: number
  students: number
  topSchools: TopSchool[]
  initiatives: Initiative[]
}

export type TopSchool = {
  school: string
  governorate: string
  activation: number
  programs: number
  curriculum: number
  extracurricular: number
  community: number
  students: number
  initiative: string
  evidenceUrl: string
}

export type Initiative = {
  name: string
  school: string
  governorate: string
  students: number
}

export type Summary = {
  isComparison: boolean
  totalSchools: number
  activatedSchools: number
  overallActivation: number
  overallActivationDelta?: number
  totalPrograms: number
  totalProgramsDelta?: number
  totalStudents: number
  totalStudentsDelta?: number
  topDimension: DimensionSummary | null
  dimensions: DimensionSummary[]
}

export function applyFilters(records: SchoolRecord[], f: Filters) {
  return records.filter(
    (r) =>
      (f.semester === SEMESTER_COMPARE || r.semester === f.semester) &&
      (f.governorate === ALL_GOVERNORATES || r.governorate === f.governorate) &&
      (f.stage === ALL_STAGES || r.stage === f.stage) &&
      (f.school === ALL_SCHOOLS || r.school === f.school),
  )
}

function round1(n: number) {
  return Math.round(n * 10) / 10
}

function summarizeSingle(records: SchoolRecord[]): Summary {
  const dimensions: DimensionSummary[] = DIMENSIONS.map((dimension) => {
    const key: DimensionKey = dimension.key
    let activationSum = 0
    let schoolsApplied = 0
    let curriculum = 0
    let extracurricular = 0
    let community = 0
    let students = 0

    const perSchool: TopSchool[] = records.map((r) => {
      const v = r.dims[key]
      activationSum += v.activation
      if (v.activation > 0 || programsOf(v) > 0) schoolsApplied++
      curriculum += v.curriculum
      extracurricular += v.extracurricular
      community += v.community
      students += v.students
      return {
        school: r.school,
        governorate: r.governorate,
        activation: v.activation,
        programs: programsOf(v),
        curriculum: v.curriculum,
        extracurricular: v.extracurricular,
        community: v.community,
        students: v.students,
        initiative: v.initiative,
        evidenceUrl: v.evidenceUrl,
      }
    })

    const topSchools = perSchool
      .filter((s) => s.activation > 0 || s.programs > 0)
      .sort((a, b) => b.activation - a.activation || b.programs - a.programs)
      .slice(0, 5)

    const seen = new Set<string>()
    const initiatives: Initiative[] = perSchool
      .filter((s) => s.initiative)
      .sort((a, b) => b.students - a.students || b.activation - a.activation)
      .filter((s) => (seen.has(s.initiative) ? false : (seen.add(s.initiative), true)))
      .slice(0, 3)
      .map((s) => ({ name: s.initiative, school: s.school, governorate: s.governorate, students: s.students }))

    return {
      dimension,
      activation: records.length ? round1(activationSum / records.length) : 0,
      schoolsApplied,
      programs: curriculum + extracurricular + community,
      curriculum,
      extracurricular,
      community,
      students,
      topSchools,
      initiatives,
    }
  })

  const activatedSchools = records.filter((r) =>
    DIMENSIONS.some((d) => r.dims[d.key].activation > 0 || programsOf(r.dims[d.key]) > 0),
  ).length

  const overallActivation = round1(
    dimensions.reduce((s, d) => s + d.activation, 0) / dimensions.length,
  )

  const totalPrograms = dimensions.reduce((s, d) => s + d.programs, 0)

  const topDimension = records.length
    ? dimensions.reduce((best, d) => (d.activation > best.activation ? d : best))
    : null

  return {
    isComparison: false,
    totalSchools: records.length,
    activatedSchools,
    overallActivation,
    totalPrograms,
    totalStudents: dimensions.reduce((s, d) => s + d.students, 0),
    topDimension,
    dimensions,
  }
}

export function summarize(records: SchoolRecord[], isComparison = false): Summary {
  if (!isComparison) return summarizeSingle(records)

  const sem1Records = records.filter((r) => r.semester === SEMESTER_1)
  const sem2Records = records.filter((r) => r.semester === SEMESTER_2)
  const s1 = summarizeSingle(sem1Records)
  const s2 = summarizeSingle(sem2Records)

  const hasSem2 = sem2Records.length > 0
  const base = hasSem2 ? s2 : s1

  const dimensions: DimensionSummary[] = DIMENSIONS.map((dim, idx) => {
    const d1 = s1.dimensions[idx]
    const d2 = s2.dimensions[idx]
    const avgActivation = hasSem2 ? round1((d1.activation + d2.activation) / 2) : d1.activation
    const delta = hasSem2 ? round1(d2.activation - d1.activation) : 0

    return {
      ...base.dimensions[idx],
      activation: avgActivation,
      activationSem1: d1.activation,
      activationSem2: d2.activation,
      activationDelta: delta,
      programs: d1.programs + d2.programs,
      programsSem1: d1.programs,
      programsSem2: d2.programs,
      students: d1.students + d2.students,
      schoolsApplied: Math.max(d1.schoolsApplied, d2.schoolsApplied),
    }
  })

  const topDimension =
    sem1Records.length || sem2Records.length
      ? dimensions.reduce((best, d) => (d.activation > best.activation ? d : best))
      : null

  return {
    isComparison: true,
    totalSchools: Math.max(s1.totalSchools, s2.totalSchools),
    activatedSchools: Math.max(s1.activatedSchools, s2.activatedSchools),
    overallActivation: hasSem2 ? round1((s1.overallActivation + s2.overallActivation) / 2) : s1.overallActivation,
    overallActivationDelta: hasSem2 ? round1(s2.overallActivation - s1.overallActivation) : 0,
    totalPrograms: s1.totalPrograms + s2.totalPrograms,
    totalProgramsDelta: hasSem2 ? s2.totalPrograms - s1.totalPrograms : 0,
    totalStudents: s1.totalStudents + s2.totalStudents,
    totalStudentsDelta: hasSem2 ? s2.totalStudents - s1.totalStudents : 0,
    topDimension,
    dimensions,
  }
}

export function uniqueSorted(values: string[]) {
  return Array.from(new Set(values)).sort((a, b) => a.localeCompare(b, 'ar'))
}

export const formatNumber = (n: number) => n.toLocaleString('ar-EG')
export const formatPercent = (n: number) =>
  `${n.toLocaleString('ar-EG', { maximumFractionDigits: 1 })}٪`
export const formatDelta = (n: number) => {
  if (n > 0) return `▲ +${n.toLocaleString('ar-EG', { maximumFractionDigits: 1 })}٪`
  if (n < 0) return `▼ ${n.toLocaleString('ar-EG', { maximumFractionDigits: 1 })}٪`
  return '— ٠٪'
}