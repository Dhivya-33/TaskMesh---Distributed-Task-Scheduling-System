import { Activity, Boxes, BriefcaseBusiness, ChevronRight, CirclePlus, LayoutDashboard, Menu, Moon, Sun, UsersRound, X } from 'lucide-react'
import { useState, type ReactNode } from 'react'

export type PageId = 'overview' | 'jobs' | 'create' | 'workers'

const navigation = [
  { id: 'overview' as const, label: 'Overview', icon: LayoutDashboard },
  { id: 'jobs' as const, label: 'Jobs', icon: BriefcaseBusiness },
  { id: 'create' as const, label: 'Create job', icon: CirclePlus },
  { id: 'workers' as const, label: 'Workers', icon: UsersRound },
]

const titles: Record<PageId, { title: string; subtitle: string }> = {
  overview: { title: 'Overview', subtitle: 'A live view of your job queue' },
  jobs: { title: 'Jobs', subtitle: 'Browse and manage scheduled work' },
  create: { title: 'Create job', subtitle: 'Add a new task to the queue' },
  workers: { title: 'Workers', subtitle: 'Active workers derived from running jobs' },
}

export function AppShell({ page, navigate, dark, toggleTheme, children }: {
  page: PageId
  navigate: (page: PageId) => void
  dark: boolean
  toggleTheme: () => void
  children: ReactNode
}) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const current = titles[page]

  function selectPage(next: PageId) {
    navigate(next)
    setMobileOpen(false)
  }

  const nav = (
    <nav className="space-y-1 px-3" aria-label="Main navigation">
      {navigation.map(({ id, label, icon: Icon }) => {
        const active = page === id
        return (
          <button key={id} onClick={() => selectPage(id)} className={`group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium transition-colors ${active ? 'bg-blue-50 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-gray-100'}`}>
            <Icon size={18} className={active ? 'text-blue-600 dark:text-blue-400' : 'text-slate-400 group-hover:text-slate-600 dark:text-gray-500'} />
            <span className="flex-1">{label}</span>
            {active && <ChevronRight size={15} className="text-blue-500 dark:text-blue-400" />}
          </button>
        )
      })}
    </nav>
  )

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-gray-900 dark:text-gray-50">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[248px] border-r border-slate-200 bg-white dark:border-gray-700 dark:bg-gray-800 lg:flex lg:flex-col">
        <Brand />
        <div className="px-5 pb-3 pt-7 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400 dark:text-gray-500">Workspace</div>
        {nav}
        <div className="mt-auto border-t border-slate-100 p-4 dark:border-gray-700">
          <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-3 dark:bg-gray-900/70">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300"><Activity size={17} /></span>
            <div className="min-w-0"><p className="text-xs font-semibold text-slate-800 dark:text-gray-200">PostgreSQL queue</p><p className="mt-0.5 text-[11px] text-slate-500 dark:text-gray-400">Connected through API</p></div>
          </div>
        </div>
      </aside>

      {mobileOpen && <button aria-label="Close navigation" className="fixed inset-0 z-40 bg-slate-950/40 lg:hidden" onClick={() => setMobileOpen(false)} />}
      <aside className={`fixed inset-y-0 left-0 z-50 flex w-[280px] flex-col border-r border-slate-200 bg-white transition-transform dark:border-gray-700 dark:bg-gray-800 lg:hidden ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex items-center justify-between"><Brand /><button onClick={() => setMobileOpen(false)} aria-label="Close navigation" className="mr-3 rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:text-gray-300 dark:hover:bg-gray-700"><X size={18} /></button></div>
        <div className="px-5 pb-3 pt-7 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400 dark:text-gray-500">Workspace</div>
        {nav}
      </aside>

      <div className="lg:pl-[248px]">
        <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur dark:border-gray-700 dark:bg-gray-800/95">
          <div className="flex h-[72px] items-center justify-between gap-4 px-4 sm:px-7 lg:px-9">
            <div className="flex min-w-0 items-center gap-3">
              <button onClick={() => setMobileOpen(true)} aria-label="Open navigation" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:text-gray-300 dark:hover:bg-gray-700 lg:hidden"><Menu size={20} /></button>
              <div className="min-w-0"><h1 className="truncate text-lg font-semibold tracking-tight text-slate-900 dark:text-gray-100 sm:text-xl">{current.title}</h1><p className="hidden text-xs text-slate-500 dark:text-gray-400 sm:block">{current.subtitle}</p></div>
            </div>
            <button onClick={toggleTheme} aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'} title={dark ? 'Light mode' : 'Dark mode'} className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-slate-200 bg-white text-slate-500 hover:bg-slate-50 hover:text-slate-800 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700">
              {dark ? <Sun size={17} /> : <Moon size={17} />}
            </button>
          </div>
        </header>
        <main className="mx-auto max-w-[1500px] px-4 py-6 sm:px-7 sm:py-8 lg:px-9">{children}</main>
      </div>
    </div>
  )
}

function Brand() {
  return (
    <div className="flex h-[72px] items-center gap-3 border-b border-slate-100 px-5 dark:border-gray-700">
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-blue-600 text-white shadow-sm"><Boxes size={19} strokeWidth={2.2} /></span>
      <div><p className="text-[15px] font-bold tracking-tight text-slate-900 dark:text-white">TaskMesh</p><p className="text-[10px] font-medium tracking-[0.12em] text-slate-400 dark:text-gray-500">JOB ORCHESTRATION</p></div>
    </div>
  )
}
