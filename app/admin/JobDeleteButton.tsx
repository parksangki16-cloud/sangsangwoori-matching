'use client'

import { useTransition } from 'react'
import { Button } from '@/components/ui/button'
import { deleteJob } from '@/app/actions'

export function JobDeleteButton({ jobId }: { jobId: string }) {
  const [pending, start] = useTransition()

  return (
    <Button
      variant="destructive"
      disabled={pending}
      className="h-9 px-4 text-base"
      onClick={() => start(async () => { await deleteJob(jobId) })}
    >
      {pending ? '삭제 중...' : '삭제'}
    </Button>
  )
}
