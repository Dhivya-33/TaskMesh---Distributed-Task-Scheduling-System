import { useCallback, useEffect, useMemo, useState } from 'react'
import { CircleAlert, Cpu, RefreshCw } from 'lucide-react'
import { EmptyBlock } from './OverviewPage'
import { Panel, PanelHeading } from '../components/Panel'
import { getAllRunningJobs, getApiErrorMessage } from '../services/api'
import type { Job } from '../types/job'
import { compactId, formatDate } from '../utils/format'

interface WorkerGroup {
  id: string
  jobs: Job[]
}

export function WorkersPage({ onView }: { onView: (job: Job) => void }) {
  const [jobs, setJobs] = useState<Job[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      setJobs(await getAllRunningJobs())
    } catch (requestError) {
      setError(getApiErrorMessage(requestError))
    } finally {
      setLoading(false)
    }
  }, [refreshKey])

  useEffect(() => { void load() }, [load])

  const workers = useMemo<WorkerGroup[]>(() => {
    const groups = new Map<string, Job[]>()
    for (const job of jobs) {
      if (!job.workerId) continue
      groups.set(job.workerId, [...(groups.get(job.workerId) ?? []), job])
    }
    return [...groups.entries()].map(([id, workerJobs]) => ({ id, jobs: workerJobs }))
      .sort((left, right) => left.id.localeCompare(right.id))
  }, [jobs])

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-sm text-slate-600 dark:text-gray-400">Workers are inferred from jobs currently marked RUNNING.</p><p className="mt-1 text-xs text-slate-400 dark:text-gray-500">Idle workers are not visible because the backend has no worker registry or heartbeat API.</p></div><button onClick={() => setRefreshKey((key) => key + 1)} disabled={loading} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50 disabled:opacity-60 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"><RefreshCw size={15} className={loading ? 'animate-spin' : ''} />Refresh</button></div>
      {error ? <Panel className="flex flex-col items-center px-6 py-14 text-center"><CircleAlert size={21} className="text-rose-500" /><h2 className="mt-3 text-sm font-semibold text-slate-900 dark:text-gray-100">Could not load running jobs</h2><p className="mt-1 text-sm text-slate-500 dark:text-gray-400">{error}</p><button onClick={() => setRefreshKey((key) => key + 1)} className="mt-4 text-sm font-semibold text-blue-600 dark:text-blue-300">Try again</button></Panel> : loading ? <div className="grid gap-4 lg:grid-cols-2">{[1, 2].map((item) => <Panel key={item} className="h-52 animate-pulse bg-slate-100 dark:bg-gray-800" />)}</div> : workers.length === 0 ? <Panel><EmptyBlock title="No active workers" detail="There are no running jobs right now. Workers appear here when they hold an active job lease." /></Panel> : <>
        <div className="grid gap-4 lg:grid-cols-2">{workers.map((worker) => <Panel key={worker.id}>
          <PanelHeading title={worker.id} subtitle={`${worker.jobs.length} running ${worker.jobs.length === 1 ? 'job' : 'jobs'}`} action={<span className="grid h-9 w-9 place-items-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-300"><Cpu size={17} /></span>} />
          <div className="divide-y divide-slate-100 dark:divide-gray-700/70">{worker.jobs.map((job) => <button key={job.id} onClick={() => onView(job)} className="flex w-full items-center justify-between gap-4 px-5 py-3.5 text-left hover:bg-slate-50/80 dark:hover:bg-gray-700/30 sm:px-6"><span className="min-w-0"><span className="block truncate text-sm font-medium text-slate-800 dark:text-gray-200">{job.jobType}</span><span className="mt-1 block font-mono text-[11px] text-slate-500 dark:text-gray-400" title={job.id}>{compactId(job.id)}</span></span><span className="shrink-0 text-right"><span className="block text-[11px] font-medium text-slate-500 dark:text-gray-400">Lease expires</span><span className="mt-1 block text-xs text-slate-700 dark:text-gray-300">{formatDate(job.lockExpiresAt)}</span></span></button>)}</div>
        </Panel>)}</div>
        <p className="px-1 text-xs text-slate-400 dark:text-gray-500">This view lists only worker IDs attached to currently running job records. It does not represent worker health, availability, or idle instances.</p>
      </>}
    </div>
  )
}
