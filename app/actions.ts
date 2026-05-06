'use server'

import { revalidatePath } from 'next/cache'
import { supabase } from '@/lib/supabase'
import { scoreMatch } from '@/lib/matching'

// ── 시니어 등록 + 자동 매칭 ──────────────────────────────────────
export async function registerSenior(_prev: unknown, formData: FormData) {
  const name = (formData.get('name') as string ?? '').trim()
  const region = (formData.get('region') as string ?? '').trim()
  const desired_job = (formData.get('desired_job') as string ?? '').trim()
  const career_years = parseInt(formData.get('career_years') as string, 10) || 0

  const errors: Record<string, string> = {}
  if (!name) errors.name = '이름을 입력해 주세요.'
  if (!region) errors.region = '지역을 선택해 주세요.'
  if (!desired_job) errors.desired_job = '희망 직종을 선택해 주세요.'
  if (Object.keys(errors).length > 0) return { errors }

  const { data: senior, error: seniorErr } = await supabase
    .from('seniors')
    .insert({ name, region, desired_job, career_years })
    .select()
    .single()

  if (seniorErr) return { errors: { general: `등록 실패: ${seniorErr.message}` } }

  const { data: jobs, error: jobsErr } = await supabase.from('jobs').select('*')
  if (jobsErr) return { errors: { general: `일자리 조회 실패: ${jobsErr.message}` } }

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
    if (matchErr) return { errors: { general: `매칭 저장 실패: ${matchErr.message}` } }
  }

  revalidatePath('/recommendations')
  revalidatePath('/admin')
  return { success: true, name, matchCount: inserts.length }
}

// ── 일자리 추가 ──────────────────────────────────────────────────
export async function addJob(_prev: unknown, formData: FormData) {
  const title = (formData.get('title') as string ?? '').trim()
  const region = (formData.get('region') as string ?? '').trim()
  const job_type = (formData.get('job_type') as string ?? '').trim()
  const required_career = parseInt(formData.get('required_career') as string, 10) || 0

  const errors: Record<string, string> = {}
  if (!title) errors.title = '공고명을 입력해 주세요.'
  if (!region) errors.region = '지역을 선택해 주세요.'
  if (!job_type) errors.job_type = '직종을 선택해 주세요.'
  if (Object.keys(errors).length > 0) return { errors }

  const { error } = await supabase.from('jobs').insert({ title, region, job_type, required_career })
  if (error) return { errors: { general: `저장 실패: ${error.message}` } }

  revalidatePath('/admin')
  return { success: true }
}

// ── 일자리 삭제 ──────────────────────────────────────────────────
export async function deleteJob(jobId: string): Promise<void> {
  await supabase.from('jobs').delete().eq('id', jobId)
  revalidatePath('/admin')
}

// ── 매칭 상태 변경 ───────────────────────────────────────────────
export async function updateMatchStatus(matchId: string, status: string) {
  const { error } = await supabase
    .from('matches')
    .update({ status })
    .eq('id', matchId)

  if (error) return { error: error.message }
  revalidatePath('/admin')
  return { success: true }
}

// ── 샘플 일자리 시드 (최초 1회) ──────────────────────────────────
export async function seedSampleJobs() {
  const sample = [
    { title: '경비원', region: '서울', job_type: '경비', required_career: 1 },
    { title: '사무보조', region: '경기', job_type: '기타', required_career: 0 },
    { title: '청소원', region: '경기', job_type: '청소', required_career: 0 },
    { title: '주차관리원', region: '서울', job_type: '경비', required_career: 2 },
    { title: '요양보호보조', region: '인천', job_type: '돌봄', required_career: 0 },
    { title: '주방보조', region: '서울', job_type: '조리', required_career: 0 },
    { title: '환경미화원', region: '경기', job_type: '청소', required_career: 3 },
    { title: '돌봄도우미', region: '인천', job_type: '돌봄', required_career: 1 },
  ]

  const { error } = await supabase.from('jobs').insert(sample)
  if (error) return { error: error.message }
  return { success: true, count: sample.length }
}
