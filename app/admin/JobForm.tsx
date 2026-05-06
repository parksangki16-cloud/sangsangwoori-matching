'use client'

import { useActionState } from 'react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { addJob } from '@/app/actions'
import { REGIONS, JOB_TYPES } from '@/lib/constants'

type State = { errors?: Record<string, string>; success?: boolean } | null

function FieldError({ msg }: { msg?: string }) {
  if (!msg) return null
  return (
    <p className="bg-red-50 border border-red-300 text-red-700 text-base rounded px-3 py-2">
      {msg}
    </p>
  )
}

export function JobForm() {
  const [state, action, pending] = useActionState<State, FormData>(addJob, null)

  return (
    <form action={action} className="space-y-4">
      {state?.success && (
        <div className="bg-green-50 border border-green-400 text-green-800 text-lg rounded px-4 py-3 font-semibold">
          일자리가 등록되었습니다.
        </div>
      )}

      {/* 공고명 */}
      <div className="space-y-1">
        <label className="text-lg font-semibold text-gray-800">
          공고명 <span className="text-red-500">*</span>
        </label>
        <FieldError msg={state?.errors?.title} />
        <Input name="title" placeholder="예) 아파트 경비원" className="text-lg h-12" />
      </div>

      <div className="grid grid-cols-2 gap-4">
        {/* 지역 */}
        <div className="space-y-1">
          <label className="text-lg font-semibold text-gray-800">
            지역 <span className="text-red-500">*</span>
          </label>
          <FieldError msg={state?.errors?.region} />
          <Select name="region">
            <SelectTrigger className="h-12 text-lg">
              <SelectValue placeholder="지역 선택" />
            </SelectTrigger>
            <SelectContent>
              {REGIONS.map((r) => (
                <SelectItem key={r} value={r} className="text-lg py-2">
                  {r}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* 직종 */}
        <div className="space-y-1">
          <label className="text-lg font-semibold text-gray-800">
            직종 <span className="text-red-500">*</span>
          </label>
          <FieldError msg={state?.errors?.job_type} />
          <Select name="job_type">
            <SelectTrigger className="h-12 text-lg">
              <SelectValue placeholder="직종 선택" />
            </SelectTrigger>
            <SelectContent>
              {JOB_TYPES.map((j) => (
                <SelectItem key={j} value={j} className="text-lg py-2">
                  {j}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* 요구 경력 */}
      <div className="space-y-1">
        <label className="text-lg font-semibold text-gray-800">요구 경력 (년)</label>
        <Input
          name="required_career"
          type="number"
          min="0"
          placeholder="0"
          className="text-lg h-12 w-40"
        />
      </div>

      {state?.errors?.general && <FieldError msg={state.errors.general} />}

      <Button
        type="submit"
        disabled={pending}
        className="h-12 px-8 text-lg font-bold bg-blue-700 hover:bg-blue-800 text-white"
      >
        {pending ? '등록 중...' : '일자리 등록'}
      </Button>
    </form>
  )
}
