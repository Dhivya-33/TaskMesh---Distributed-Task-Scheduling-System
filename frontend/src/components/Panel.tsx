import type { ReactNode } from 'react'

export function Panel({ children, className = '' }: { children?: ReactNode; className?: string }) {
  return <section className={`rounded-2xl border border-slate-200 bg-white shadow-soft dark:border-gray-700 dark:bg-gray-800 ${className}`}>{children}</section>
}

export function PanelHeading({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 px-5 py-4 dark:border-gray-700/80 sm:px-6">
      <div>
        <h2 className="text-sm font-semibold text-slate-900 dark:text-gray-100">{title}</h2>
        {subtitle && <p className="mt-1 text-xs text-slate-500 dark:text-gray-400">{subtitle}</p>}
      </div>
      {action}
    </div>
  )
}
