export const jobStatuses = ['QUEUED', 'RUNNING', 'SUCCEEDED', 'FAILED', 'CANCELLED'] as const

export type JobStatus = (typeof jobStatuses)[number]

export interface Job {
  id: string
  jobType: string
  payload: unknown
  priority: number
  status: JobStatus
  scheduledAt: string
  attempts: number
  maxAttempts: number
  workerId: string | null
  lockExpiresAt: string | null
  createdAt: string
  updatedAt: string
  startedAt: string | null
  completedAt: string | null
  lastError: string | null
}

export interface CreateJobRequest {
  jobType: string
  payload: unknown
  priority?: number
  scheduledAt?: string
  maxAttempts?: number
}

export interface PageResponse<T> {
  content: T[]
  totalElements: number
  totalPages: number
  number: number
  size: number
  first: boolean
  last: boolean
  numberOfElements: number
  empty: boolean
}

export interface JobPageQuery {
  page?: number
  size?: number
  status?: JobStatus | ''
}
