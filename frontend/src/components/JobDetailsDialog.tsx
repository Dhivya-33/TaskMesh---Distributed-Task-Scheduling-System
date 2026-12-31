import { X } from 'lucide-react'
import type { Job } from '../types/job'
import { formatDate } from '../utils/format'
import { StatusBadge } from './StatusBadge'

const fields: Array<{ label: string; key: keyof Job }> = [
  { label: 'Job ID', key: 'id' },
  { label: 'Job type', key: 'jobType' },
  { label: 'Priority', key: 'priority' },
  { label: 'Attempts', key: 'attempts' },
  { label: 'Maximum attempts', key: 'maxAttempts' },
  { label: 'Worker ID', key: 'workerId' },
  { label: 'Scheduled at', key: 'scheduledAt' },
  { label: 'Created at', key: 'createdAt' },
  { label: 'Updated at', key: 'updatedAt' },
  { label: 'Started at', key: 'startedAt' },
  { label: 'Completed at', key: 'completedAt' },
  { label: 'Lease expires', key: 'lockExpiresAt' },
  { label: 'Last error', key: 'lastError' },
]

function displayValue(job: Job, key: keyof Job) {
  const value = job[key]
  if (key.endsWith('At') && typeof value === 'string') return formatDate(value)
  if (value === null || value === undefined || value === '') return '—'
  return String(value)
}

export function JobDetailsDialog({ job, onClose }: { job: Job; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-3 backdrop-blur-[2px]" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <section role="dialog" aria-modal="true" aria-labelledby="job-details-title" className="max-h-[92vh] w-full max-w-2xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-gray-700 dark:bg-gray-800">
        <header className="flex items-start justify-between border-b border-slate-100 px-5 py-4 dark:border-gray-700 sm:px-6">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.12em] text-slate-500 dark:text-gray-400">Job details</p>
            <h2 id="job-details-title" className="mt-1 font-mono text-sm font-semibold text-slate-900 dark:text-gray-100">{job.id}</h2>
            <div className="mt-2"><StatusBadge status={job.status} /></div>
          </div>
          <button onClick={onClose} aria-label="Close job details" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:text-gray-400 dark:hover:bg-gray-700"><X size={18} /></button>
        </header>
        <div className="max-h-[calc(92vh-96px)] overflow-y-auto p-5 sm:p-6">
          <dl className="grid gap-x-6 gap-y-5 sm:grid-cols-2">
            {fields.map(({ label, key }) => (
              <div key={key} className={key === 'id' || key === 'lastError' ? 'sm:col-span-2' : ''}>
                <dt className="text-xs font-medium text-slate-500 dark:text-gray-400">{label}</dt>
                <dd className="mt-1 break-words text-sm text-slate-800 dark:text-gray-200">{displayValue(job, key)}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-6">
            <h3 className="mb-2 text-xs font-medium text-slate-500 dark:text-gray-400">Payload</h3>
            <pre className="max-h-64 overflow-auto rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs leading-5 text-slate-700 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200">{JSON.stringify(job.payload, null, 2)}</pre>
          </div>
        </div>
      </section>
    </div>
  )
}
