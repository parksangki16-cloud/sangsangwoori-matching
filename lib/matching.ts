export type Senior = {
  region: string
  desired_job: string
  career_years: number
}

export type Job = {
  id: string
  region: string
  job_type: string
  required_career: number
}

/**
 * 규칙 기반 매칭 점수 계산 (최대 100점)
 *
 * 지역 일치  : +50점
 * 직종 포함  : +40점  (desired_job ↔ job_type 양방향 포함 검사)
 * 경력 충족  : +10점  (career_years >= required_career)
 */
export function scoreMatch(senior: Senior, job: Job): number {
  let score = 0

  if (senior.region.trim() === job.region.trim()) {
    score += 50
  }

  const desired = senior.desired_job.toLowerCase()
  const type = job.job_type.toLowerCase()
  if (desired.includes(type) || type.includes(desired)) {
    score += 40
  }

  if (senior.career_years >= job.required_career) {
    score += 10
  }

  return score
}
