import Image from 'next/image src={new URL("./moe-ministry logo.png", import.meta.url).href}
import { FileDown, FileSpreadsheet, Loader2, Minimize2, MonitorPlay, PencilLine } from 'lucide-react'
import { Button } from '@/components/ui/button'

type Props = {
  uploading: boolean
  presenting: boolean
  onUploadClick: () => void
  onManualClick: () => void
  onTemplateClick: () => void
  onTogglePresent: () => void
}

export function DashboardHeader({
  uploading,
  presenting,
  onUploadClick,
  onManualClick,
  onTemplateClick,
  onTogglePresent,
}: Props) {
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-card/95 backdrop-blur">
      <div className="h-1 w-full bg-primary" aria-hidden="true" />
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-4 px-4 py-3 md:px-8 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex items-center gap-4">
          <div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-card p-1 md:size-20">
            <Image
      src={moeLogo}
              alt="شعار وزارة التعليم - سلطنة عُمان"
              width={160}
              height={160}
              className="h-full w-full object-contain"
              priority
            />
          </div>
          <div className="flex flex-col">
            <span className="text-xs leading-relaxed text-muted-foreground">
              سلطنة عُمان - وزارة التعليم - المديرية العامة للتعليم بمحافظة شمال الباطنة
            </span>
            <span className="font-heading text-base font-semibold text-primary md:text-lg">
              منصة مؤشرات تفعيل أبعاد المواطنة
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!presenting && (
            <>
              <Button onClick={onUploadClick} disabled={uploading} className="h-9 px-3.5">
                {uploading ? <Loader2 className="animate-spin" aria-hidden="true" /> : <FileSpreadsheet aria-hidden="true" />}
                تغذية البيانات / رفع ملف المدارس (Excel / CSV)
              </Button>
              <Button variant="outline" onClick={onManualClick} className="h-9 px-3.5">
                <PencilLine aria-hidden="true" />
                إدخال/تعديل الأرقام يدوياً
              </Button>
              <Button variant="ghost" onClick={onTemplateClick} className="h-9 px-3 text-primary">
                <FileDown aria-hidden="true" />
                تحميل قالب Excel فارغ
              </Button>
            </>
          )}
          <Button
            variant={presenting ? 'outline' : 'secondary'}
            onClick={onTogglePresent}
            aria-pressed={presenting}
            className="h-9 px-3.5"
          >
            {presenting ? <Minimize2 aria-hidden="true" /> : <MonitorPlay aria-hidden="true" />}
            {presenting ? 'إنهاء وضع العرض' : 'وضع العرض الكامل'}
          </Button>
        </div>
      </div>
    </header>
  )
}
