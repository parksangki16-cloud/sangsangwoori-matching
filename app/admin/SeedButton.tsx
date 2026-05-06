'use client'

import { useTransition } from 'react'
import { seedSampleJobs } from '@/app/actions'

export function SeedButton() {
  const [pending, start] = useTransition()

  return (
    <button
      disabled={pending}
      className="text-sm text-blue-700 underline hover:text-blue-900 disabled:opacity-50"
      onClick={() => start(async () => { await seedSampleJobs() })}
    >
      {pending ? '추가 중...' : '샘플 일자리 8건 추가 (최초 1회)'}
    </button>
  )
}
