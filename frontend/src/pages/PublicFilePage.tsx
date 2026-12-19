import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Download, ExternalLink, FileArchive, FileText, ImageIcon, Play, Table2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { API_URL, apiFetch, formatBytes, formatDate } from '@/lib/api'
import { createPlyr, ensurePlyr } from '@/lib/plyr'
import { getPreviewKind, isSpreadsheetMimeType, officeViewerUrl } from '@/lib/preview'

type PublicFile = { name: string; mimeType: string; sizeBytes: string; createdAt: string }

function fileIcon(file: PublicFile, kind: ReturnType<typeof getPreviewKind>) {
  if (kind === 'image') return <ImageIcon className="h-5 w-5" />
  if (kind === 'video') return <Play className="h-5 w-5" />
  if (isSpreadsheetMimeType(file.mimeType)) return <Table2 className="h-5 w-5" />
  if (kind === 'document') return <FileText className="h-5 w-5" />
  if (kind === 'office') return <FileText className="h-5 w-5" />
  return <FileArchive className="h-5 w-5" />
}

function UnsupportedPreview({ file, downloadUrl }: { file: PublicFile; downloadUrl: string }) {
  return (
    <div className="flex h-full min-h-[360px] flex-col items-center justify-center px-6 text-center text-slate-300">
      <div className="flex h-20 w-20 items-center justify-center rounded-full border border-white/10 bg-white/5 text-slate-100 shadow-2xl shadow-black/30">
        <FileArchive className="h-9 w-9" />
      </div>
      <h2 className="mt-6 text-xl font-bold text-white">Preview not available</h2>
      <p className="mt-2 max-w-md text-sm text-slate-400">{file.name} cannot be previewed in browser. Download file to open it locally.</p>
      <a href={downloadUrl} download className="mt-6">
        <Button><Download className="h-4 w-4" />Download</Button>
      </a>
    </div>
  )
}

export function PublicFilePage({ embed = false }: { embed?: boolean }) {
  const { token } = useParams()
  const [file, setFile] = useState<PublicFile | null>(null)
  const [failed, setFailed] = useState(false)
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const previewUrl = `${API_URL}/public/files/${token}/preview`
  const downloadUrl = `${API_URL}/public/files/${token}/download`
  const kind = getPreviewKind(file?.mimeType)

  useEffect(() => {
    setFailed(false)
    apiFetch<{ file: PublicFile }>(`/public/files/${token}`, { skipAuth: true })
      .then((data) => setFile(data.file))
      .catch(() => {
        setFile(null)
        setFailed(true)
      })
  }, [token])

  useEffect(() => {
    document.title = file ? `${file.name} | Sparky's Drive` : "Shared file | Sparky's Drive"
    return () => {
      document.title = "Sparky's Drive"
    }
  }, [file])

  useEffect(() => {
    if (kind !== 'video' || !videoRef.current) return undefined
    let disposed = false
    let player: { destroy: () => void } | null = null

    ensurePlyr().then(() => {
      if (disposed || !videoRef.current) return
      player = createPlyr(videoRef.current)
    }).catch(() => undefined)

    return () => {
      disposed = true
      player?.destroy()
    }
  }, [kind, previewUrl])

  if (failed) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#0A0A0A] p-6 text-[#F5F5F5]">
        <div className="max-w-md rounded-xl border border-[#252525] bg-[#111111] p-8 text-center">
          <FileArchive className="mx-auto h-10 w-10 text-[#707070]" />
          <h1 className="mt-4 text-lg font-semibold">Shared file not found</h1>
          <p className="mt-1.5 text-xs text-[#A0A0A0]">Link may be expired, disabled, or deleted.</p>
        </div>
      </main>
    )
  }

  if (!file) {
    return <main className="flex min-h-screen items-center justify-center bg-[#0A0A0A] text-xs font-medium text-[#A0A0A0]">Loading shared file...</main>
  }

  const preview = (
    <div className="flex h-full w-full items-center justify-center">
      {kind === 'image' ? <img src={previewUrl} alt={file.name} className="max-h-full max-w-full object-contain shadow-2xl shadow-black/30" /> : null}
      {kind === 'video' ? <div className="shared-video-shell"><video ref={videoRef} controls playsInline preload="metadata"><source src={previewUrl} type={file.mimeType} /></video></div> : null}
      {kind === 'document' ? <iframe src={previewUrl} title={file.name} className="h-full w-full border-0 bg-white" /> : null}
      {kind === 'office' ? <iframe src={officeViewerUrl(previewUrl)} title={file.name} className="h-full w-full border-0 bg-white" /> : null}
      {!kind ? <UnsupportedPreview file={file} downloadUrl={downloadUrl} /> : null}
    </div>
  )

  if (embed) {
    return <main className="h-screen overflow-hidden bg-black text-white">{preview}</main>
  }

  return (
    <main className="min-h-screen overflow-hidden bg-[#0A0A0A] text-[#F5F5F5]">
      <header className="fixed inset-x-0 top-0 z-30 flex h-14 items-center justify-between border-b border-[#222222] bg-[#101010]/95 px-4 backdrop-blur sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#252525] bg-[#171717] text-[#F5F5F5]">
            {fileIcon(file, kind)}
          </div>
          <div className="min-w-0">
            <h1 className="truncate text-xs font-semibold text-[#F5F5F5] sm:text-sm">{file.name}</h1>
            <p className="truncate text-[11px] tabular-nums text-[#A0A0A0]">{formatBytes(file.sizeBytes)} • Uploaded {formatDate(file.createdAt)}</p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <a href={`/public/files/${token}/embed`} target="_blank" rel="noreferrer" className="hidden sm:block">
            <Button variant="ghost" size="sm"><ExternalLink className="h-3.5 w-3.5" />Embed</Button>
          </a>
          <a href={downloadUrl} download>
            <Button variant="outline" size="sm"><Download className="h-3.5 w-3.5" />Download</Button>
          </a>
        </div>
      </header>

      <section className="flex h-screen flex-col items-center justify-center px-3 pb-3 pt-18 sm:px-6">
        <div className="relative h-full w-full flex-1 overflow-hidden rounded-xl border border-[#252525] bg-[#080808]">
          {preview}
        </div>
        <footer className="mt-2 flex items-center justify-center gap-3 text-[11px] text-[#707070]">
          <span>Shared via Sparky&apos;s Drive</span>
          <span aria-hidden="true">•</span>
          <Link to="/privacy-policy" className="hover:text-[#F5F5F5] hover:underline">Privacy Policy</Link>
          <span aria-hidden="true">•</span>
          <Link to="/terms" className="hover:text-[#F5F5F5] hover:underline">Terms</Link>
        </footer>
      </section>
    </main>
  )
}
