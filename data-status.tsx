import { CircleAlert, CircleCheck, Download, FlaskConical, RotateCcw, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export type DataSource =
  | { type: 'sample' }
  | { type: 'upload'; fileName: string }
  | { type: 'manual' }

export type Notice = { tone: 'success' | 'warning' | 'error'; text: string }

type Props = {
  source: DataSource
  notice: Notice | null
  recordCount: number
  onReset: () => void
  onExport: () => void
  onDismissNotice: () => void
  presenting: boolean
}

export function DataStatus({ source, notice, recordCount, onReset, onExport, onDismissNotice, presenting }: Props) {
  return (
    <div className="flex flex-col items-start gap-2 lg:items-end">
      <div className="flex flex-wrap items-center gap-2">
        {source.type === 'sample' ? (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/40 bg-gold/10 px-3 py-1 text-xs font-medium text-gold-foreground">
            <FlaskConical className="size-3.5" aria-hidden="true" />
            بيانات تجريبية للعرض · تُستبدل ببيانات المدارس الفعلية فور اكتمالها
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-xs font-medium text-primary">
            <CircleCheck className="size-3.5" aria-hidden="true" />
            {source.type === 'upload'
              ? `بيانات فعلية من: ${source.fileName}`
              : 'بيانات معدّلة يدوياً'}
            {' · '}
            {recordCount.toLocaleString('ar-EG')} سجل
          </span>
        )}
        {!presenting && (
          <Button variant="ghost" size="sm" onClick={onExport} className="text-muted-foreground">
            <Download aria-hidden="true" />
            تصدير البيانات
          </Button>
        )}
        {!presenting && source.type !== 'sample' && (
          <Button variant="ghost" size="sm" onClick={onReset} className="text-muted-foreground">
            <RotateCcw aria-hidden="true" />
            استعادة البيانات التجريبية
          </Button>
        )}
      </div>

      {notice && !presenting && (
        <div
          role={notice.tone === 'error' ? 'alert' : 'status'}
          className={cn(
            'flex max-w-xl items-start gap-2 rounded-lg border px-3 py-2 text-sm',
            notice.tone === 'error' && 'border-destructive/30 bg-destructive/5 text-destructive',
            notice.tone === 'warning' && 'border-gold/40 bg-gold/10 text-gold-foreground',
            notice.tone === 'success' && 'border-primary/20 bg-primary/5 text-primary',
          )}
        >
          {notice.tone === 'error' ? (
            <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          ) : (
            <CircleCheck className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          )}
          <span className="flex-1 leading-relaxed">{notice.text}</span>
          <button
            type="button"
            onClick={onDismissNotice}
            className="rounded p-0.5 opacity-70 hover:opacity-100 focus-visible:outline-2"
            aria-label="إغلاق التنبيه"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  )
}
