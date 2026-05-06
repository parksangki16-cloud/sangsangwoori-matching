'use client'

import { useActionState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { registerSenior } from '@/app/actions'
import { REGIONS, JOB_TYPES } from '@/lib/constants'

type State = {
  errors?: Record<string, string>
  success?: boolean
  name?: string
  matchCount?: number
} | null

function FieldError({ msg }: { msg?: string }) {
  if (!msg) return null
  return (
    <p className="bg-red-50 border border-red-300 text-red-700 text-lg rounded px-3 py-2">
      {msg}
    </p>
  )
}

export default function RegisterPage() {
  const [state, action, pending] = useActionState<State, FormData>(registerSenior, null)

  if (state?.success) {
    return (
      <main className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
        <Card className="w-full max-w-lg shadow-lg">
          <CardContent className="py-10 space-y-5 text-center">
            <div className="bg-green-50 border border-green-400 rounded-lg px-6 py-5">
              <p className="text-3xl font-bold text-green-800">등록이 완료되었습니다</p>
              <p className="text-xl text-green-700 mt-2">
                {state.name}님 · 매칭된 일자리 {state.matchCount}건
              </p>
            </div>
            <div className="flex gap-4 justify-center pt-2">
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
            {/* 이름 */}
            <div className="space-y-2">
              <label className="text-xl font-semibold text-gray-800" htmlFor="name">
                이름 <span className="text-red-500">*</span>
              </label>
              <FieldError msg={state?.errors?.name} />
              <Input id="name" name="name" placeholder="홍길동" className="text-xl h-14" />
            </div>

            {/* 지역 */}
            <div className="space-y-2">
              <label className="text-xl font-semibold text-gray-800">
                지역 <span className="text-red-500">*</span>
              </label>
              <FieldError msg={state?.errors?.region} />
              <Select name="region">
                <SelectTrigger className="h-14 text-xl">
                  <SelectValue placeholder="지역을 선택하세요" />
                </SelectTrigger>
                <SelectContent>
                  {REGIONS.map((r) => (
                    <SelectItem key={r} value={r} className="text-xl py-3">
                      {r}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* 희망 직종 */}
            <div className="space-y-2">
              <label className="text-xl font-semibold text-gray-800">
                희망 직종 <span className="text-red-500">*</span>
              </label>
              <FieldError msg={state?.errors?.desired_job} />
              <Select name="desired_job">
                <SelectTrigger className="h-14 text-xl">
                  <SelectValue placeholder="직종을 선택하세요" />
                </SelectTrigger>
                <SelectContent>
                  {JOB_TYPES.map((j) => (
                    <SelectItem key={j} value={j} className="text-xl py-3">
                      {j}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* 경력 */}
            <div className="space-y-2">
              <label className="text-xl font-semibold text-gray-800" htmlFor="career_years">
                경력 (년)
              </label>
              <Input
                id="career_years"
                name="career_years"
                type="number"
                min="0"
                placeholder="0"
                className="text-xl h-14"
              />
            </div>

            {state?.errors?.general && (
              <FieldError msg={state.errors.general} />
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
