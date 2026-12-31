import { useState, type FormEvent } from 'react'
import { ArrowRight, Braces, CircleAlert, CircleCheck, Info } from 'lucide-react'
import { Panel, PanelHeading } from '../components/Panel'
import type { PageId } from '../components/AppShell'
import { createJob, getApiErrorMessage } from '../services/api'

const examples: Record<string, string> = {
  LOG_MESSAGE: '{\n  "message": "Hello from TaskMesh"\n}',
  UPPERCASE_TEXT: '{\n  "text": "taskmesh distributed processing"\n}',
}

export function CreateJobPage({ onCreated, notify }: { onCreated: (page: PageId) => void; notify: (kind: 'success' | 'error', text: string) => void }) {
  const [jobType, setJobType] = useState('LOG_MESSAGE')
  const [payload, setPayload] = useState(examples.LOG_MESSAGE)
  const [priority, setPriority] = useState('0')
  const [scheduledAt, setScheduledAt] = useState('')
  const [maxAttempts, setMaxAttempts] = useState('3')
  const [jsonError, setJsonError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  function changeType(value: string) {
    setJobType(value)
    setPayload(examples[value])
    setJsonError('')
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setJsonError('')
    let parsedPayload: unknown
    try {
      parsedPayload = JSON.parse(payload)
    } catch {
      setJsonError('Enter valid JSON before creating the job.')
      return
    }

    setSubmitting(true)
    try {
      await createJob({
        jobType,
        payload: parsedPayload,
        priority: Number(priority),
        scheduledAt: scheduledAt ? new Date(scheduledAt).toISOString() : undefined,
        maxAttempts: Number(maxAttempts),
      })
      notify('success', 'Job created and added to the queue.')
      onCreated('jobs')
    } catch (requestError) {
      notify('error', getApiErrorMessage(requestError))
    } finally {
      setSubmitting(false)
    }
  }

  const inputClass = 'mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 outline-none placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 dark:placeholder:text-gray-500 dark:focus:border-blue-500 dark:focus:ring-blue-500/10'

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <div><p className="text-sm text-slate-600 dark:text-gray-400">Configure a job and submit it to the shared PostgreSQL queue.</p><p className="mt-1 text-xs text-slate-400 dark:text-gray-500">Jobs are initially queued and picked up by an available worker.</p></div>
      <form onSubmit={(event) => void submit(event)} className="space-y-5">
        <Panel>
          <PanelHeading title="Job configuration" subtitle="Choose a registered job handler and scheduling options" />
          <div className="grid gap-5 p-5 sm:grid-cols-2 sm:p-6">
            <label className="text-xs font-semibold text-slate-700 dark:text-gray-300">Job type<select required value={jobType} onChange={(event) => changeType(event.target.value)} className={inputClass}><option value="LOG_MESSAGE">LOG_MESSAGE</option><option value="UPPERCASE_TEXT">UPPERCASE_TEXT</option></select></label>
            <label className="text-xs font-semibold text-slate-700 dark:text-gray-300">Priority<span className="ml-1 font-normal text-slate-400">(higher runs first)</span><input required type="number" min="0" value={priority} onChange={(event) => setPriority(event.target.value)} className={inputClass} /></label>
            <label className="text-xs font-semibold text-slate-700 dark:text-gray-300">Schedule at<span className="ml-1 font-normal text-slate-400">(optional)</span><input type="datetime-local" value={scheduledAt} onChange={(event) => setScheduledAt(event.target.value)} className={inputClass} /><span className="mt-1.5 block font-normal text-slate-400">Leave blank to make the job eligible now.</span></label>
            <label className="text-xs font-semibold text-slate-700 dark:text-gray-300">Maximum attempts<input required type="number" min="1" max="1000" value={maxAttempts} onChange={(event) => setMaxAttempts(event.target.value)} className={inputClass} /><span className="mt-1.5 block font-normal text-slate-400">Retries use an increasing delay, up to five minutes.</span></label>
          </div>
        </Panel>

        <Panel>
          <PanelHeading title="Payload" subtitle="Provide a valid JSON value for the selected job handler" action={<span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1.5 text-[11px] font-medium text-slate-500 dark:bg-gray-700 dark:text-gray-300"><Braces size={13} />JSON</span>} />
          <div className="p-5 sm:p-6"><textarea value={payload} onChange={(event) => { setPayload(event.target.value); setJsonError('') }} spellCheck={false} rows={9} aria-label="JSON payload" className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 font-mono text-[13px] leading-6 text-slate-800 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 dark:focus:border-blue-500 dark:focus:ring-blue-500/10" />
            <div className="mt-3 flex items-start gap-2 text-xs text-slate-500 dark:text-gray-400"><Info size={14} className="mt-0.5 shrink-0 text-blue-500" /><span>{jobType === 'LOG_MESSAGE' ? 'This handler expects a string “message” field.' : 'This handler expects a string “text” field.'}</span></div>
            {jsonError && <p role="alert" className="mt-3 flex items-center gap-2 text-xs font-medium text-rose-600 dark:text-rose-300"><CircleAlert size={14} />{jsonError}</p>}
          </div>
        </Panel>
        <div className="flex flex-wrap items-center justify-between gap-3"><p className="inline-flex items-center gap-2 text-xs text-slate-500 dark:text-gray-400"><CircleCheck size={15} className="text-emerald-500" />Payload is validated in the browser before submission.</p><button disabled={submitting} type="submit" className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 disabled:cursor-wait disabled:opacity-60 dark:bg-blue-500 dark:hover:bg-blue-400">{submitting ? 'Creating…' : 'Create job'}<ArrowRight size={16} /></button></div>
      </form>
    </div>
  )
}
