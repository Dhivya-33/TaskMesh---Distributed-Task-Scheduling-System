import axios from 'axios'
import type { CreateJobRequest, Job, JobPageQuery, JobStatus, PageResponse } from '../types/job'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? '',
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
})

export async function getJobs({ page = 0, size = 10, status = '' }: JobPageQuery = {}) {
  const path = status ? `/api/jobs/status/${status}` : '/api/jobs'
  const { data } = await api.get<PageResponse<Job>>(path, {
    params: { page, size, sort: 'createdAt,desc' },
  })
  return data
}

export async function getJob(id: string) {
  const { data } = await api.get<Job>(`/api/jobs/${encodeURIComponent(id)}`)
  return data
}

export async function createJob(request: CreateJobRequest) {
  const { data } = await api.post<Job>('/api/jobs', request)
  return data
}

export async function cancelJob(id: string) {
  await api.delete(`/api/jobs/${encodeURIComponent(id)}`)
}

export async function getJobCount(status?: JobStatus) {
  const page = await getJobs({ page: 0, size: 1, status: status ?? '' })
  return page.totalElements
}

export async function getAllRunningJobs() {
  const first = await getJobs({ page: 0, size: 100, status: 'RUNNING' })
  const jobs = [...first.content]
  for (let pageNumber = 1; pageNumber < first.totalPages; pageNumber += 1) {
    const page = await getJobs({ page: pageNumber, size: 100, status: 'RUNNING' })
    jobs.push(...page.content)
  }
  return jobs
}

export function getApiErrorMessage(error: unknown) {
  if (axios.isAxiosError(error)) {
    const detail = error.response?.data?.detail
    if (typeof detail === 'string' && detail.length > 0) return detail
    if (error.response) return `Request failed with status ${error.response.status}.`
    if (error.code === 'ECONNABORTED') return 'The request timed out. Try again.'
    return 'Could not reach the TaskMesh API. Check that the backend is running and the API URL is correct.'
  }
  return 'Something went wrong. Please try again.'
}
