import { supabase } from '@/lib/supabase'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

type MatchRow = {
  id: string
  score: number
  status: string
  seniors: { name: string; region: string; desired_job: string; career_years: number } | null
  jobs: { title: string; region: string; job_type: string; required_career: number } | null
}

function scoreBadgeColor(score: number) {
  if (score >= 90) return 'bg-green-700'
  if (score >= 60) return 'bg-blue-700'
  return 'bg-yellow-600'
}

export default async function RecommendationsPage() {
  const { data, error } = await supabase
    .from('matches')
    .select('id, score, status, seniors(name, region, desired_job, career_years), jobs(title, region, job_type, required_career)')
    .order('score', { ascending: false })

  const matches = (data ?? []) as unknown as MatchRow[]

  return (
    <main className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">자동 매칭 추천 목록</h1>
        <p className="text-xl text-gray-600 mb-8">매칭 점수 높은 순으로 표시됩니다.</p>

        {error && (
          <div className="bg-red-50 text-red-700 text-lg rounded p-4 mb-6">{error.message}</div>
        )}

        {matches.length === 0 ? (
          <Card className="shadow-md">
            <CardContent className="py-16 text-center">
              <p className="text-2xl text-gray-400">아직 매칭 결과가 없습니다.</p>
              <p className="text-lg text-gray-400 mt-2">
                먼저{' '}
                <a href="/register" className="text-blue-700 underline">
                  시니어 프로필
                </a>
                을 등록해 주세요.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {matches.map((m, i) => (
              <Card key={m.id} className="shadow-md border-l-4 border-blue-600">
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <CardTitle className="text-2xl font-bold text-gray-900">
                      {i + 1}위 · {m.seniors?.name ?? '—'} → {m.jobs?.title ?? '—'}
                    </CardTitle>
                    <Badge className={`text-lg px-4 py-1 text-white ${scoreBadgeColor(m.score)}`}>
                      {m.score}점
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="text-xl text-gray-700 space-y-1">
                  <p>
                    👤 희망 직종:{' '}
                    <span className="font-semibold">{m.seniors?.desired_job}</span>
                    {' '}/ 경력{' '}
                    <span className="font-semibold">{m.seniors?.career_years}년</span>
                  </p>
                  <p>
                    💼 일자리:{' '}
                    <span className="font-semibold">{m.jobs?.job_type}</span>
                    {' '}(최소 경력 {m.jobs?.required_career}년)
                  </p>
                  <p>
                    📍 지역:{' '}
                    <span className="font-semibold">{m.jobs?.region}</span>
                  </p>
                  <p className="text-base text-gray-500">
                    상태:{' '}
                    <span className="font-medium">
                      {m.status === 'pending' ? '매칭 대기' : m.status === 'matched' ? '매칭 완료' : '배정 완료'}
                    </span>
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </main>
  )
}
