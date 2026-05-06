'use client'

import { useTransition } from 'react'
import { Button } from '@/components/ui/button'
import { updateMatchStatus } from '@/app/actions'

type Props = { matchId: string; currentStatus: string }

const NEXT_STATUS: Record<string, { label: string; value: string; color: string }> = {
  pending: { label: '매칭 확정', value: 'matched', color: 'bg-yellow-600 hover:bg-yellow-700 text-white' },
  matched: { label: '배정 완료', value: 'assigned', color: 'bg-green-700 hover:bg-green-800 text-white' },
  assigned: { label: '완료됨', value: 'assigned', color: 'bg-gray-300 text-gray-500' },
}

export function StatusButtons({ matchId, currentStatus }: Props) {
  const [pending, startTransition] = useTransition()
  const next = NEXT_STATUS[currentStatus] ?? NEXT_STATUS['pending']
  const isDone = currentStatus === 'assigned'

  return (
    <Button
      disabled={isDone || pending}
      className={`h-11 px-5 text-base font-semibold ${next.color}`}
      onClick={() =>
        startTransition(async () => {
          await updateMatchStatus(matchId, next.value)
        })
      }
    >
      {pending ? '처리 중...' : next.label}
    </Button>
  )
}
