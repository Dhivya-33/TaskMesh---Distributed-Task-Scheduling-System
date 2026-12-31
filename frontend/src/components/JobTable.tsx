import { Eye, X } from 'lucide-react'
import type { Job } from '../types/job'
import { compactId, formatDate } from '../utils/format'
import { StatusBadge } from './StatusBadge'

interface JobTableProps {
  jobs: Job[]
  onView: (job: Job) => void
  onCancel?: (job: Job) => void
  compact?: boolean
}

export function JobTable({ jobs, onView, onCancel, compact = false }: JobTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[800px] text-left text-sm">
        <thead className="bg-slate-50/80 text-[11px] uppercase tracking-[0.08em] text-slate-500 dark:bg-gray-900/40 dark:text-gray-400">
          <tr>
            <th className="px-5 py-3 font-semibold sm:px-6">Job</th>
            <th className="px-4 py-3 font-semibold">Type</th>
            <th className="px-4 py-3 font-semibold">Priority</th>
            <th className="px-4 py-3 font-semibold">Status</th>
            <th className="px-4 py-3 font-semibold">Attempts</th>
            {!compact && <th className="px-4 py-3 font-semibold">Scheduled</th>}
            <th className="px-4 py-3 font-semibold">Created</th>
            <th className="px-5 py-3 text-right font-semibold sm:px-6">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-gray-700/70">
          {jobs.map((job) => (
            <tr key={job.id} className="transition-colors hover:bg-slate-50/70 dark:hover:bg-gray-700/30">
              <td className="px-5 py-3.5 sm:px-6">
                <button onClick={() => onView(job)} className="font-mono text-xs font-medium text-blue-700 hover:text-blue-800 dark:text-blue-300 dark:hover:text-blue-200" title={job.id}>
                  {compactId(job.id)}
                </button>
              </td>
              <td className="px-4 py-3.5 font-medium text-slate-700 dark:text-gray-200">{job.jobType}</td>
              <td className="px-4 py-3.5 text-slate-600 dark:text-gray-300">{job.priority}</td>
              <td className="px-4 py-3.5"><StatusBadge status={job.status} /></td>
              <td className="px-4 py-3.5 text-slate-600 dark:text-gray-300">{job.attempts} / {job.maxAttempts}</td>
              {!compact && <td className="whitespace-nowrap px-4 py-3.5 text-xs text-slate-500 dark:text-gray-400">{formatDate(job.scheduledAt)}</td>}
              <td className="whitespace-nowrap px-4 py-3.5 text-xs text-slate-500 dark:text-gray-400">{formatDate(job.createdAt)}</td>
              <td className="px-5 py-3.5 sm:px-6">
                <div className="flex justify-end gap-1">
                  <button onClick={() => onView(job)} aria-label={`View job ${job.id}`} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-blue-600 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-blue-300">
                    <Eye size={16} />
                  </button>
                  {onCancel && job.status === 'QUEUED' && (
                    <button onClick={() => onCancel(job)} aria-label={`Cancel job ${job.id}`} className="rounded-lg p-2 text-slate-500 hover:bg-rose-50 hover:text-rose-600 dark:text-gray-400 dark:hover:bg-rose-400/10 dark:hover:text-rose-300">
                      <X size={16} />
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
