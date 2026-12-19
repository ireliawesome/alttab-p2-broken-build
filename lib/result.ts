// Servislerin ortak dönüş tipi ve HTTP yanıtına çevirisi.
import { NextResponse } from 'next/server'

export type FailureReason = 'invalid' | 'unauthorized' | 'not_found' | 'conflict' | 'forbidden' | 'error'

export type Failure = {
  ok: false
  reason: FailureReason
  error?: string
  fieldErrors?: Record<string, string>
}

export type Result<T> = { ok: true; value: T } | Failure

export const ok = <T>(value: T): Result<T> => ({ ok: true, value })

export const fail = (reason: FailureReason, error: string): Failure => ({ ok: false, reason, error })

const STATUS: Record<FailureReason, number> = { invalid: 400, unauthorized: 401, forbidden: 403, not_found: 404, conflict: 409, error: 500 }

export function toResponse<T>(result: Result<T>) {
  if (result.ok === true) return NextResponse.json(result.value)
  const { reason, error, fieldErrors } = result as Failure
  return NextResponse.json({ error, fieldErrors }, { status: STATUS[reason] })
}
