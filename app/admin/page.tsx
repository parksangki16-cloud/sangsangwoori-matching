import { supabase } from '@/lib/supabase'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { StatusButtons } from './StatusButtons'
import { SeedButton } from './SeedButton'
import { JobForm } from './JobForm'
import { JobDeleteButton } from './JobDeleteButton'

type MatchRow = {
  id: string
  score: number
  status: string
  seniors: { name: string; region: string; desired_job: string } | null
  jobs: { title: string; region: string; job_type: string } | null
}

type JobRow = {
  id: string
  title: string
  region: string
  job_type: string
  required_career: number
}

const SECTIONS = [
  { key: 'pending',  label: '매칭 대기',  border: 'border-yellow-500', badge: 'bg-yellow-600' },
  { key: 'matched',  label: '매칭 완료',  border: 'border-blue-500',   badge: 'bg-blue-700'   },
  { key: 'assigned', label: '배정 완료',  border: 'border-green-600',  badge: 'bg-green-700'  },
]

export default async function AdminPage() {
  const [{ data: matchData, error: matchError }, { data: jobData, error: jobError }] =
    await Promise.all([
      supabase
        .from('matches')
        .select('id, score, status, seniors(name, region, desired_job), jobs(title, region, job_type)')
        .order('score', { ascending: false }),
      supabase
        .from('jobs')
        .select('id, title, region, job_type, required_career')
        .order('created_at', { ascending: false }),
    ])

  const matches = (matchData ?? []) as unknown as MatchRow[]
  const jobs = (jobData ?? []) as JobRow[]
  const grouped = SECTIONS.map((s) => ({ ...s, items: matches.filter((m) => m.status === s.key) }))

  return (
    <main className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-5xl mx-auto space-y-10">

        {/* 헤더 */}
        <div className="flex items-end justify-between flex-wrap gap-2">
          <div>
            <h1 className="text-4xl font-bold text-gray-900">담당자 대시보드</h1>
            <p className="text-xl text-gray-600 mt-1">시니어 매칭 현황 및 일자리를 관리합니다.</p>
          </div>
          <SeedButton />
        </div>

        {/* ── 일자리 관리 ─────────────────────────────────────── */}
        <section>
          <h2 className="text-2xl font-bold text-gray-900 mb-4 border-l-4 border-blue-600 pl-3">
            일자리 관리
          </h2>

          {/* 추가 폼 */}
          <Card className="shadow-md mb-6">
            <CardHeader className="pb-2">
              <CardTitle className="text-xl text-gray-800">새 일자리 등록</CardTitle>
            </CardHeader>
            <CardContent>
              <JobForm />
            </CardContent>
          </Card>

          {/* 일자리 목록 */}
          <Card className="shadow-md">
            <CardHeader className="pb-2">
              <div className="flex items-center gap-3">
                <CardTitle className="text-xl text-gray-800">등록된 일자리</CardTitle>
                <Badge className="bg-blue-700 text-white text-base px-3">{jobs.length}건</Badge>
              </div>
            </CardHeader>
            <CardContent>
              {jobError && (
                <p className="text-red-600 text-lg">{jobError.message}</p>
              )}
              {jobs.length === 0 ? (
                <p className="text-gray-400 text-lg py-6 text-center">등록된 일자리가 없습니다.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-lg">
                    <thead>
                      <tr className="border-b border-gray-200 text-gray-600">
                        <th className="text-left py-3 px-2 font-semibold">공고명</th>
                        <th className="text-left py-3 px-2 font-semibold">지역</th>
                        <th className="text-left py-3 px-2 font-semibold">직종</th>
                        <th className="text-left py-3 px-2 font-semibold">요구경력</th>
                        <th className="py-3 px-2" />
                      </tr>
                    </thead>
                    <tbody>
                      {jobs.map((job) => (
                        <tr key={job.id} className="border-b border-gray-100 hover:bg-gray-50">
                          <td className="py-3 px-2 font-medium text-gray-900">{job.title}</td>
                          <td className="py-3 px-2 text-gray-700">{job.region}</td>
                          <td className="py-3 px-2 text-gray-700">{job.job_type}</td>
                          <td className="py-3 px-2 text-gray-700">{job.required_career}년</td>
                          <td className="py-3 px-2">
                            <JobDeleteButton jobId={job.id} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </section>

        {/* ── 매칭 현황 ────────────────────────────────────────── */}
        <section>
          <h2 className="text-2xl font-bold text-gray-900 mb-4 border-l-4 border-gray-400 pl-3">
            매칭 현황
          </h2>

          {matchError && (
            <div className="bg-red-50 text-red-700 text-lg rounded p-4 mb-6">{matchError.message}</div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {grouped.map((section) => (
              <div key={section.key}>
                <div className={`flex items-center gap-3 mb-3 border-l-4 pl-3 ${section.border}`}>
                  <h3 className="text-xl font-bold text-gray-900">{section.label}</h3>
                  <Badge className={`text-base px-3 py-0.5 text-white ${section.badge}`}>
                    {section.items.length}건
                  </Badge>
                </div>

                <div className="space-y-3">
                  {section.items.length === 0 ? (
                    <Card className="shadow-sm">
                      <CardContent className="py-8 text-center text-gray-400 text-lg">
                        해당 없음
                      </CardContent>
                    </Card>
                  ) : (
                    section.items.map((m) => (
                      <Card key={m.id} className="shadow-sm">
                        <CardHeader className="pb-1 pt-4 px-4">
                          <CardTitle className="text-lg font-bold text-gray-900">
                            {m.seniors?.name} → {m.jobs?.title}
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="px-4 pb-4 space-y-2 text-base text-gray-700">
                          <p>📍 {m.jobs?.region}</p>
                          <p>💼 {m.seniors?.desired_job}</p>
                          <p className="font-semibold text-blue-700">점수: {m.score}점</p>
                          <StatusButtons matchId={m.id} currentStatus={m.status} />
                        </CardContent>
                      </Card>
                    ))
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

      </div>
    </main>
  )
}
