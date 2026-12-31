import { useCallback, useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, CircleAlert, RefreshCw, Search } from 'lucide-react'
import { EmptyBlock } from './OverviewPage'
import { JobTable } from '../components/JobTable'
import { Panel, PanelHeading } from '../components/Panel'
import type { Job, JobStatus } from '../types/job'
import { cancelJob, getApiErrorMessage, getJobs } from '../services/api'

const pageSize = 10

export function JobsPage({ onView, notify }: { onView: (job: Job) => void; notify: (kind: 'success' | 'error', text: string) => void }) {
  const [jobs, setJobs] = useState<Job[]>([])
  const [page, setPage] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [totalElements, setTotalElements] = useState(0)
  const [status, setStatus] = useState<JobStatus | ''>('')
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const result = await getJobs({ page, size: pageSize, status })
      setJobs(result.content)
      setTotalPages(result.totalPages)
      setTotalElements(result.totalElements)
    } catch (requestError) {
      setError(getApiErrorMessage(requestError))
    } finally {
      setLoading(false)
    }
  }, [page, refreshKey, status])

  useEffect(() => { void load() }, [load])

  const filteredJobs = jobs.filter((job) => {
    const query = search.trim().toLowerCase()
    return !query || job.id.toLowerCase().includes(query) || job.jobType.toLowerCase().includes(query)
  })

  async function cancel(job: Job) {
    if (!window.confirm(`Cancel queued job ${job.id}?`)) return
    try {
      await cancelJob(job.id)
      notify('success', 'Job cancelled.')
      setRefreshKey((key) => key + 1)
    } catch (requestError) {
      notify('error', getApiErrorMessage(requestError))
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-sm text-slate-600 dark:text-gray-400">Review job status, inspect payloads, and cancel queued work.</p>{!error && <p className="mt-1 text-xs text-slate-400 dark:text-gray-500">{totalElements.toLocaleString()} jobs{status ? ` with status ${status}` : ' in the API result'}</p>}</div><button onClick={() => setRefreshKey((key) => key + 1)} disabled={loading} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50 disabled:opacity-60 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"><RefreshCw size={15} className={loading ? 'animate-spin' : ''} />Refresh</button></div>

      <Panel>
        <PanelHeading title="Job queue" subtitle="Search the current page or narrow results by status" action={<span className="rounded-lg bg-slate-100 px-2.5 py-1.5 text-[11px] font-medium text-slate-500 dark:bg-gray-700 dark:text-gray-300">Page {page + 1}{totalPages ? ` of ${totalPages}` : ''}</span>} />
        <div className="flex flex-col gap-3 border-b border-slate-100 px-5 py-4 dark:border-gray-700 sm:flex-row sm:items-center sm:px-6">
          <label className="relative flex-1"><Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search ID or job type on this page" className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-800 outline-none placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 dark:placeholder:text-gray-500 dark:focus:border-blue-500 dark:focus:ring-blue-500/10" /></label>
          <select value={status} onChange={(event) => { setStatus(event.target.value as JobStatus | ''); setPage(0) }} aria-label="Filter by status" className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-blue-400 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200"><option value="">All statuses</option><option value="QUEUED">Queued</option><option value="RUNNING">Running</option><option value="SUCCEEDED">Succeeded</option><option value="FAILED">Failed</option><option value="CANCELLED">Cancelled</option></select>
        </div>
        {error ? <div className="flex flex-col items-center px-5 py-14 text-center"><CircleAlert size={22} className="text-rose-500" /><p className="mt-3 text-sm font-semibold text-slate-800 dark:text-gray-200">Could not load jobs</p><p className="mt-1 text-sm text-slate-500 dark:text-gray-400">{error}</p><button onClick={() => setRefreshKey((key) => key + 1)} className="mt-4 text-sm font-semibold text-blue-600 dark:text-blue-300">Try again</button></div> : loading ? <div className="space-y-3 p-5">{Array.from({ length: 6 }).map((_, index) => <div key={index} className="h-11 animate-pulse rounded-lg bg-slate-100 dark:bg-gray-700/60" />)}</div> : filteredJobs.length ? <JobTable jobs={filteredJobs} onView={onView} onCancel={cancel} /> : <EmptyBlock title={search ? 'No matching jobs on this page' : 'No jobs found'} detail={search ? 'Try another ID or job type, or move to a different page.' : 'Jobs matching this filter will appear here.'} />}
        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-5 py-4 dark:border-gray-700 sm:px-6"><p className="text-xs text-slate-500 dark:text-gray-400">Showing {jobs.length ? page * pageSize + 1 : 0}–{Math.min((page + 1) * pageSize, totalElements)} of {totalElements.toLocaleString()}</p><div className="flex gap-2"><button onClick={() => setPage((current) => Math.max(0, current - 1))} disabled={page === 0 || loading} className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-700"><ChevronLeft size={15} />Previous</button><button onClick={() => setPage((current) => Math.min(Math.max(totalPages - 1, 0), current + 1))} disabled={page >= totalPages - 1 || loading} className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-700">Next<ChevronRight size={15} /></button></div></footer>
      </Panel>
      <p className="px-1 text-xs text-slate-400 dark:text-gray-500">The backend does not expose a search endpoint; the text search checks only the currently loaded page.</p>
    </div>
  )
}
