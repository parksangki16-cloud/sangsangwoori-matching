import { supabase } from '@/lib/supabase'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { StatusButtons } from './StatusButtons'
import { SeedButton } from './SeedButton'

type MatchRow = {
  id: string
  score: number
  status: string
  seniors: { name: string; region: string; desired_job: string } | null
  jobs: { title: string; region: string; job_type: string } | null
}

const SECTIONS = [
  { key: 'pending',  label: '매칭 대기',  border: 'border-yellow-500', badge: 'bg-yellow-600' },
  { key: 'matched',  label: '매칭 완료',  border: 'border-blue-500',   badge: 'bg-blue-700'   },
  { key: 'assigned', label: '배정 완료',  border: 'border-green-600',  badge: 'bg-green-700'  },
]

export default async function AdminPage() {
  const { data, error } = await supabase
    .from('matches')
    .select('id, score, status, seniors(name, region, desired_job), jobs(title, region, job_type)')
    .order('score', { ascending: false })

  const matches = (data ?? []) as unknown as MatchRow[]

  const grouped = SECTIONS.map((s) => ({
    ...s,
    items: matches.filter((m) => m.status === s.key),
  }))

  return (
    <main className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-end justify-between mb-2 flex-wrap gap-2">
          <div>
            <h1 className="text-4xl font-bold text-gray-900">담당자 대시보드</h1>
            <p className="text-xl text-gray-600 mt-1">시니어 매칭 현황을 관리합니다.</p>
          </div>
          <SeedButton />
        </div>

        {error && (
          <div className="bg-red-50 text-red-700 text-lg rounded p-4 mb-6">{error.message}</div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
          {grouped.map((section) => (
            <div key={section.key}>
              <div className={`flex items-center gap-3 mb-3 border-l-4 pl-3 ${section.border}`}>
                <h2 className="text-2xl font-bold text-gray-900">{section.label}</h2>
                <Badge className={`text-lg px-3 py-0.5 text-white ${section.badge}`}>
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
      </div>
    </main>
  )
}
