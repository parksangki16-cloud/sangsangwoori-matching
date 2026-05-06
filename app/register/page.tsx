'use client'

import { useActionState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { registerSenior } from '@/app/actions'

type State = { error?: string; success?: boolean; name?: string; matchCount?: number } | null

export default function RegisterPage() {
  const [state, action, pending] = useActionState<State, FormData>(registerSenior, null)

  if (state?.success) {
    return (
      <main className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
        <Card className="w-full max-w-lg shadow-lg text-center">
          <CardContent className="py-12 space-y-4">
            <div className="text-6xl">✅</div>
            <p className="text-3xl font-bold text-gray-900">{state.name}님, 등록 완료!</p>
            <p className="text-xl text-gray-600">
              {state.matchCount}개의 일자리가 매칭되었습니다.
            </p>
            <div className="flex gap-4 justify-center pt-4">
              <a href="/recommendations">
                <Button className="h-14 px-8 text-xl bg-blue-700 hover:bg-blue-800 text-white">
                  추천 목록 보기
                </Button>
              </a>
              <a href="/register">
                <Button variant="outline" className="h-14 px-8 text-xl">
                  다시 등록
                </Button>
              </a>
            </div>
          </CardContent>
        </Card>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
      <Card className="w-full max-w-lg shadow-lg">
        <CardHeader className="pb-4">
          <CardTitle className="text-3xl font-bold text-gray-900">시니어 프로필 등록</CardTitle>
          <p className="text-xl text-gray-600 mt-1">
            정보를 입력하시면 알맞은 일자리를 연결해 드립니다.
          </p>
        </CardHeader>

        <CardContent>
          <form action={action} className="space-y-6">
            <div className="space-y-2">
              <label className="text-xl font-semibold text-gray-800" htmlFor="name">이름</label>
              <Input id="name" name="name" placeholder="홍길동" className="text-xl h-14" required />
            </div>

            <div className="space-y-2">
              <label className="text-xl font-semibold text-gray-800" htmlFor="region">지역</label>
              <Input
                id="region"
                name="region"
                placeholder="예) 서울 강남구"
                className="text-xl h-14"
                required
              />
            </div>

            <div className="space-y-2">
              <label className="text-xl font-semibold text-gray-800" htmlFor="desired_job">
                희망 직종
              </label>
              <Input
                id="desired_job"
                name="desired_job"
                placeholder="예) 경비, 사무보조, 청소"
                className="text-xl h-14"
                required
              />
            </div>

            <div className="space-y-2">
              <label className="text-xl font-semibold text-gray-800" htmlFor="career_years">
                경력 (년)
              </label>
              <Input
                id="career_years"
                name="career_years"
                type="number"
                min="0"
                placeholder="예) 5"
                className="text-xl h-14"
                required
              />
            </div>

            {state?.error && (
              <p className="text-red-600 text-lg font-medium bg-red-50 rounded p-3">{state.error}</p>
            )}

            <Button
              type="submit"
              disabled={pending}
              className="w-full h-16 text-2xl font-bold bg-blue-700 hover:bg-blue-800 text-white"
            >
              {pending ? '등록 중...' : '등록하기'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </main>
  )
}
