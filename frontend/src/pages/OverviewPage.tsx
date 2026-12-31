import { useCallback, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { Activity, CircleAlert, CircleCheck, Clock3, Plus, RefreshCw, XCircle } from 'lucide-react'
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { JobTable } from '../components/JobTable'
import { Panel, PanelHeading } from '../components/Panel'
import type { Job, JobStatus } from '../types/job'
import { getApiErrorMessage, getJobCount, getJobs } from '../services/api'
import type { PageId } from '../components/AppShell'

interface OverviewData {
  total: number
  byStatus: Record<JobStatus, number>
  recent: Job[]
}

const statusColors: Record<JobStatus, string> = {
  QUEUED: '#F59E0B',
  RUNNING: '#3B82F6',
  SUCCEEDED: '#10B981',
  FAILED: '#F43F5E',
  CANCELLED: '#94A3B8',
}

export function OverviewPage({ onNavigate, onView }: { onNavigate: (page: PageId) => void; onView: (job: Job) => void }) {
  const [data, setData] = useState<OverviewData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const statuses: JobStatus[] = ['QUEUED', 'RUNNING', 'SUCCEEDED', 'FAILED', 'CANCELLED']
      const [total, recentPage, ...counts] = await Promise.all([
        getJobCount(),
        getJobs({ page: 0, size: 8 }),
        ...statuses.map((status) => getJobCount(status)),
      ])
      const byStatus = Object.fromEntries(statuses.map((status, index) => [status, counts[index]])) as Record<JobStatus, number>
      setData({ total, byStatus, recent: recentPage.content })
    } catch (requestError) {
      setError(getApiErrorMessage(requestError))
    } finally {
      setLoading(false)
    }
  }, [refreshKey])

  useEffect(() => { void load() }, [load])

  const stats = data ? [
    { label: 'Total jobs', value: data.total, icon: Activity, iconClass: 'bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-300', hint: 'Across all statuses' },
    { label: 'Queued', value: data.byStatus.QUEUED, icon: Clock3, iconClass: 'bg-amber-50 text-amber-600 dark:bg-amber-400/10 dark:text-amber-300', hint: 'Waiting for a worker' },
    { label: 'Running', value: data.byStatus.RUNNING, icon: RefreshCw, iconClass: 'bg-sky-50 text-sky-600 dark:bg-sky-400/10 dark:text-sky-300', hint: 'Currently in progress' },
    { label: 'Succeeded', value: data.byStatus.SUCCEEDED, icon: CircleCheck, iconClass: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-400/10 dark:text-emerald-300', hint: 'Completed successfully' },
    { label: 'Failed', value: data.byStatus.FAILED, icon: XCircle, iconClass: 'bg-rose-50 text-rose-600 dark:bg-rose-400/10 dark:text-rose-300', hint: 'Needs attention' },
  ] : []

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><p className="text-sm text-slate-600 dark:text-gray-400">Monitor work moving through your distributed queue.</p><p className="mt-1 text-xs text-slate-400 dark:text-gray-500">Counts are calculated from the live jobs API.</p></div>
        <div className="flex gap-2">
          <button onClick={() => setRefreshKey((key) => key + 1)} disabled={loading} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50 disabled:opacity-60 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"><RefreshCw size={15} className={loading ? 'animate-spin' : ''} />Refresh</button>
          <button onClick={() => onNavigate('create')} className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-3.5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-400"><Plus size={16} />Create job</button>
        </div>
      </div>

      {error ? <ErrorPanel error={error} retry={() => setRefreshKey((key) => key + 1)} /> : <>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
          {stats.map(({ label, value, icon: Icon, iconClass, hint }) => <Panel key={label} className="p-4 sm:p-5"><div className="flex items-start justify-between gap-3"><div><p className="text-xs font-medium text-slate-500 dark:text-gray-400">{label}</p><p className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 dark:text-gray-100">{loading ? <span className="inline-block h-7 w-12 animate-pulse rounded bg-slate-200 dark:bg-gray-700" /> : value.toLocaleString()}</p><p className="mt-1.5 text-[11px] text-slate-400 dark:text-gray-500">{hint}</p></div><span className={`grid h-9 w-9 place-items-center rounded-xl ${iconClass}`}><Icon size={17} /></span></div></Panel>)}
        </div>

        <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(320px,0.72fr)]">
          <Panel className="min-w-0">
            <PanelHeading title="Recent jobs" subtitle="Latest jobs by creation time" action={<button onClick={() => onNavigate('jobs')} className="text-xs font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-300">View all jobs →</button>} />
            {loading ? <LoadingRows /> : data?.recent.length ? <JobTable jobs={data.recent} compact onView={onView} /> : <EmptyBlock title="No jobs yet" detail="Create a job to start filling your queue." action={<button onClick={() => onNavigate('create')} className="font-semibold text-blue-600 dark:text-blue-300">Create your first job</button>} />}
          </Panel>
          <Panel>
            <PanelHeading title="Job distribution" subtitle="Current status across all jobs" />
            {loading ? <div className="m-6 h-[210px] animate-pulse rounded-xl bg-slate-100 dark:bg-gray-700/60" /> : data && data.total > 0 ? <div className="px-5 py-4 sm:px-6"><div className="relative h-[190px]"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={Object.entries(data.byStatus).map(([name, value]) => ({ name, value }))} dataKey="value" nameKey="name" innerRadius={58} outerRadius={82} paddingAngle={3} stroke="none">{Object.keys(data.byStatus).map((status) => <Cell key={status} fill={statusColors[status as JobStatus]} />)}</Pie><Tooltip formatter={(value) => [Number(value).toLocaleString(), 'Jobs']} contentStyle={{ borderRadius: 12, borderColor: '#E2E8F0', fontSize: 12 }} /></PieChart></ResponsiveContainer><div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center"><span className="text-2xl font-semibold text-slate-900 dark:text-gray-100">{data.total.toLocaleString()}</span><span className="text-[11px] text-slate-500 dark:text-gray-400">Total jobs</span></div></div><div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2.5">{Object.entries(data.byStatus).map(([status, value]) => <div key={status} className="flex items-center justify-between gap-2 text-xs"><span className="flex items-center gap-2 text-slate-500 dark:text-gray-400"><i className="h-2 w-2 rounded-full" style={{ backgroundColor: statusColors[status as JobStatus] }} />{status}</span><span className="font-semibold text-slate-800 dark:text-gray-200">{value.toLocaleString()}</span></div>)}</div></div> : <EmptyBlock title="No status data yet" detail="The chart will appear when jobs are available." />}
          </Panel>
        </div>
      </>}
    </div>
  )
}

function ErrorPanel({ error, retry }: { error: string; retry: () => void }) {
  return <Panel className="flex flex-col items-center px-6 py-14 text-center"><span className="grid h-11 w-11 place-items-center rounded-full bg-rose-50 text-rose-600 dark:bg-rose-400/10 dark:text-rose-300"><CircleAlert size={20} /></span><h2 className="mt-4 text-sm font-semibold text-slate-900 dark:text-gray-100">Could not load dashboard</h2><p className="mt-1 max-w-md text-sm text-slate-500 dark:text-gray-400">{error}</p><button onClick={retry} className="mt-5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 dark:bg-blue-500">Try again</button></Panel>
}

function LoadingRows() {
  return <div className="space-y-4 p-6">{Array.from({ length: 5 }).map((_, index) => <div key={index} className="h-9 animate-pulse rounded-lg bg-slate-100 dark:bg-gray-700/60" />)}</div>
}

export function EmptyBlock({ title, detail, action }: { title: string; detail: string; action?: ReactNode }) {
  return <div className="flex flex-col items-center px-6 py-12 text-center"><span className="grid h-10 w-10 place-items-center rounded-full bg-slate-100 text-slate-400 dark:bg-gray-700 dark:text-gray-400"><Activity size={18} /></span><p className="mt-3 text-sm font-semibold text-slate-800 dark:text-gray-200">{title}</p><p className="mt-1 text-xs text-slate-500 dark:text-gray-400">{detail}</p>{action && <div className="mt-3 text-xs">{action}</div>}</div>
}
