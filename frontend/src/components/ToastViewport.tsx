import { CircleCheck, CircleX, X } from 'lucide-react'

export interface ToastMessage {
  id: number
  kind: 'success' | 'error'
  text: string
}

export function ToastViewport({ toasts, dismiss }: { toasts: ToastMessage[]; dismiss: (id: number) => void }) {
  return (
    <div className="fixed bottom-4 right-4 z-[60] flex w-[min(92vw,380px)] flex-col gap-2" aria-live="polite">
      {toasts.map((toast) => (
        <div key={toast.id} role="status" className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-lg dark:border-gray-700 dark:bg-gray-800">
          {toast.kind === 'success' ? <CircleCheck className="mt-0.5 shrink-0 text-emerald-500" size={18} /> : <CircleX className="mt-0.5 shrink-0 text-rose-500" size={18} />}
          <p className="flex-1 text-sm text-slate-700 dark:text-gray-200">{toast.text}</p>
          <button onClick={() => dismiss(toast.id)} aria-label="Dismiss notification" className="text-slate-400 hover:text-slate-700 dark:hover:text-gray-100"><X size={16} /></button>
        </div>
      ))}
    </div>
  )
}
