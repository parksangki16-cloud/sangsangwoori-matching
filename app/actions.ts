'use server'

import { revalidatePath } from 'next/cache'
import { supabase } from '@/lib/supabase'
import { scoreMatch } from '@/lib/matching'

// ── 시니어 등록 + 자동 매칭 ──────────────────────────────────────
export async function registerSenior(_prev: unknown, formData: FormData) {
  const name = (formData.get('name') as string).trim()
  const region = (formData.get('region') as string).trim()
  const desired_job = (formData.get('desired_job') as string).trim()
  const career_years = parseInt(formData.get('career_years') as string, 10)

  if (!name || !region || !desired_job || isNaN(career_years)) {
    return { error: '모든 항목을 입력해 주세요.' }
  }

  // 1) 시니어 INSERT
  const { data: senior, error: seniorErr } = await supabase
    .from('seniors')
    .insert({ name, region, desired_job, career_years })
    .select()
    .single()

  if (seniorErr) return { error: `등록 실패: ${seniorErr.message}` }

  // 2) 전체 일자리 조회
  const { data: jobs, error: jobsErr } = await supabase.from('jobs').select('*')
  if (jobsErr) return { error: `일자리 조회 실패: ${jobsErr.message}` }

  // 3) 점수 계산 → 0점 초과만 INSERT
  const inserts = (jobs ?? [])
    .map((job) => ({
      senior_id: senior.id,
      job_id: job.id,
      score: scoreMatch(senior, job),
      status: 'pending',
    }))
    .filter((m) => m.score > 0)
    .sort((a, b) => b.score - a.score)

  if (inserts.length > 0) {
    const { error: matchErr } = await supabase.from('matches').insert(inserts)
    if (matchErr) return { error: `매칭 저장 실패: ${matchErr.message}` }
  }

  revalidatePath('/recommendations')
  revalidatePath('/admin')

  return { success: true, name, matchCount: inserts.length }
}

// ── 매칭 상태 변경 (담당자 대시보드) ────────────────────────────
export async function updateMatchStatus(matchId: string, status: string) {
  const { error } = await supabase
    .from('matches')
    .update({ status })
    .eq('id', matchId)

  if (error) return { error: error.message }

  revalidatePath('/admin')
  return { success: true }
}

// ── 샘플 일자리 시드 데이터 (최초 1회 실행용) ───────────────────
export async function seedSampleJobs() {
  const sample = [
    { title: '경비원', region: '서울 강남구', job_type: '경비', required_career: 1 },
    { title: '사무보조', region: '서울 마포구', job_type: '사무보조', required_career: 0 },
    { title: '청소원', region: '경기 수원시', job_type: '청소', required_career: 0 },
    { title: '주차관리원', region: '서울 강남구', job_type: '경비', required_career: 2 },
    { title: '배달보조', region: '부산 해운대구', job_type: '배달', required_career: 0 },
    { title: '안내데스크', region: '서울 마포구', job_type: '사무보조', required_career: 1 },
    { title: '환경미화원', region: '경기 수원시', job_type: '청소', required_career: 3 },
    { title: '주방보조', region: '서울 강남구', job_type: '조리보조', required_career: 0 },
  ]

  const { error } = await supabase.from('jobs').insert(sample)
  if (error) return { error: error.message }

  return { success: true, count: sample.length }
}
