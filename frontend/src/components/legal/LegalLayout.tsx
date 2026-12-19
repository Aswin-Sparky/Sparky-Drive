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
    <main className="sd-shell min-h-screen px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <Link to="/" className="group flex items-center gap-2.5">
            <BrandLogo className="h-8 w-8" />
            <div className="flex items-center gap-1.5">
              <span className="text-[15px] font-semibold tracking-tight text-[var(--text-primary)]">
                Sparky&apos;s Drive
              </span>
              <Zap className="h-3.5 w-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
            </div>
          </Link>
          <div className="flex items-center gap-4 text-xs font-medium">
            <Link to="/" className="inline-flex items-center gap-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Home
            </Link>
            <Link to="/login" className="text-[var(--text-primary)] hover:underline">
              Login
            </Link>
          </div>
        </header>

        <Card className="p-6 sm:p-10">
          <div className="border-b border-[var(--border-subtle)] pb-6">
            <h1 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-3xl">{title}</h1>
            <p className="mt-2 text-xs text-[var(--text-secondary)]">{subtitle}</p>
          </div>

          <div className="mt-6 space-y-6 text-sm leading-relaxed text-[var(--text-secondary)] [&_h2]:mb-2 [&_h2]:text-base [&_h2]:font-semibold [&_h2]:text-[var(--text-primary)] [&_strong]:text-[var(--text-primary)] [&_code]:rounded [&_code]:border [&_code]:border-[var(--border-default)] [&_code]:bg-[var(--elevated-bg)] [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:text-xs [&_code]:text-[var(--text-primary)] [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-5">
            {children}
          </div>

          <footer className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border-subtle)] pt-6 text-xs text-[var(--text-muted)]">
            <span>&copy; {new Date().getFullYear()} Sparky&apos;s Drive. All rights reserved.</span>
            <div className="flex items-center gap-4">
              <Link to="/" className="hover:text-[var(--text-primary)] hover:underline">Home</Link>
              <Link to="/privacy-policy" className="hover:text-[var(--text-primary)] hover:underline">Privacy Policy</Link>
              <Link to="/terms" className="hover:text-[var(--text-primary)] hover:underline">Terms of Service</Link>
            </div>
          </footer>
        </Card>
      </div>
    </main>
  )
}
