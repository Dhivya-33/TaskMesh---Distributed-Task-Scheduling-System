import { Suspense, lazy, useEffect, useRef, useState } from 'react'
import { AppShell, type PageId } from './components/AppShell'
import { JobDetailsDialog } from './components/JobDetailsDialog'
import { ToastViewport, type ToastMessage } from './components/ToastViewport'
import type { Job } from './types/job'

const OverviewPage = lazy(() => import('./pages/OverviewPage').then((module) => ({ default: module.OverviewPage })))
const JobsPage = lazy(() => import('./pages/JobsPage').then((module) => ({ default: module.JobsPage })))
const CreateJobPage = lazy(() => import('./pages/CreateJobPage').then((module) => ({ default: module.CreateJobPage })))
const WorkersPage = lazy(() => import('./pages/WorkersPage').then((module) => ({ default: module.WorkersPage })))

export default function App() {
  const [page, setPage] = useState<PageId>('overview')
  const [dark, setDark] = useState(() => localStorage.getItem('taskmesh-theme') === 'dark')
  const [selectedJob, setSelectedJob] = useState<Job | null>(null)
  const [toasts, setToasts] = useState<ToastMessage[]>([])
  const toastSequence = useRef(0)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
    localStorage.setItem('taskmesh-theme', dark ? 'dark' : 'light')
  }, [dark])

  function notify(kind: ToastMessage['kind'], text: string) {
    const id = ++toastSequence.current
    setToasts((current) => [...current, { id, kind, text }])
    window.setTimeout(() => setToasts((current) => current.filter((toast) => toast.id !== id)), 5000)
  }

  function dismissToast(id: number) {
    setToasts((current) => current.filter((toast) => toast.id !== id))
  }

  return (
    <>
      <AppShell page={page} navigate={setPage} dark={dark} toggleTheme={() => setDark((current) => !current)}>
        <Suspense fallback={<div className="h-64 animate-pulse rounded-2xl border border-slate-200 bg-white dark:border-gray-700 dark:bg-gray-800" />}>
          {page === 'overview' && <OverviewPage onNavigate={setPage} onView={setSelectedJob} />}
          {page === 'jobs' && <JobsPage onView={setSelectedJob} notify={notify} />}
          {page === 'create' && <CreateJobPage onCreated={setPage} notify={notify} />}
          {page === 'workers' && <WorkersPage onView={setSelectedJob} />}
        </Suspense>
      </AppShell>
      {selectedJob && <JobDetailsDialog job={selectedJob} onClose={() => setSelectedJob(null)} />}
      <ToastViewport toasts={toasts} dismiss={dismissToast} />
    </>
  )
}
