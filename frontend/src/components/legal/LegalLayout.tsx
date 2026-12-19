import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Zap } from 'lucide-react'
import { BrandLogo } from '@/components/drive/BrandLogo'
import { Card } from '@/components/ui/card'

export function LegalLayout({
  title,
  subtitle,
  children,
}: {
  title: string
  subtitle: string
  children: ReactNode
}) {
  return (
    <main className="min-h-screen bg-gradient-to-br from-sky-50 via-white to-blue-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-3 group">
            <BrandLogo className="h-10 w-10" />
            <div className="flex items-center gap-1.5">
              <span className="text-xl font-extrabold tracking-tight text-slate-950 group-hover:text-blue-600 transition-colors">
                Sparky&apos;s Drive
              </span>
              <Zap className="h-4 w-4 fill-amber-400 text-amber-500" aria-hidden="true" />
            </div>
          </Link>
          <div className="flex items-center gap-4 text-sm font-semibold">
            <Link to="/" className="inline-flex items-center gap-1.5 text-slate-600 hover:text-blue-600">
              <ArrowLeft className="h-4 w-4" />
              Back to Home
            </Link>
            <Link to="/login" className="text-blue-600 hover:underline">
              Login
            </Link>
          </div>
        </header>

        <Card className="border-blue-100/80 p-6 sm:p-10">
          <div className="border-b border-slate-200/80 pb-6">
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-950">{title}</h1>
            <p className="mt-2 text-sm text-slate-500">{subtitle}</p>
          </div>

          <div className="mt-6 space-y-6 text-sm leading-relaxed text-slate-700 [&_h2]:text-lg [&_h2]:font-bold [&_h2]:text-slate-950 [&_h2]:mb-2 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:space-y-1.5">
            {children}
          </div>

          <footer className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200/80 pt-6 text-xs text-slate-500">
            <span>&copy; {new Date().getFullYear()} Sparky&apos;s Drive. All rights reserved.</span>
            <div className="flex items-center gap-4">
              <Link to="/" className="hover:text-blue-600 hover:underline">Home</Link>
              <Link to="/privacy-policy" className="hover:text-blue-600 hover:underline">Privacy Policy</Link>
              <Link to="/terms" className="hover:text-blue-600 hover:underline">Terms of Service</Link>
            </div>
          </footer>
        </Card>
      </div>
    </main>
  )
}
