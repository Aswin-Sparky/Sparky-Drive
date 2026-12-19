import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Cloud, FolderKanban, Gauge, Lock, Share2, ShieldCheck, UploadCloud, Zap } from 'lucide-react'
import { BrandLogo } from '@/components/drive/BrandLogo'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { getAccessToken } from '@/lib/auth'

const features = [
  {
    icon: Cloud,
    title: 'Multi-Drive Gateway',
    description:
      'Connect one or more Google Drive accounts and manage files from a single unified dashboard with automatic quota-aware upload routing.',
  },
  {
    icon: UploadCloud,
    title: 'Direct Streaming Uploads',
    description:
      "Files stream directly through the Sparky's Drive backend into your connected Google Drive storage without being saved to server disk.",
  },
  {
    icon: FolderKanban,
    title: 'Virtual Folders & Previews',
    description:
      'Organize files into nested virtual folders, search across connected storage, and preview documents, images, and videos in-browser.',
  },
  {
    icon: Share2,
    title: 'Secure Sharing & Invites',
    description:
      'Create revocable public share links with hashed tokens or invite collaborators directly to specific files and folders.',
  },
  {
    icon: Gauge,
    title: 'Live Quota Tracking',
    description:
      'Monitor combined storage usage, available space, and per-account capacity across all connected Google Drive accounts.',
  },
  {
    icon: Lock,
    title: 'Encrypted Token Protection',
    description:
      'Google OAuth access and refresh tokens are encrypted at rest, while session refresh tokens and share tokens are stored as hashes.',
  },
]

export function HomePage() {
  const isAuthenticated = Boolean(getAccessToken())

  useEffect(() => {
    document.title = "Sparky's Drive — Cloud Storage Gateway"
  }, [])

  return (
    <div className="sd-shell min-h-screen">
      <header className="sticky top-0 z-20 border-b border-[var(--border-subtle)] bg-[var(--sidebar-bg)]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-2.5">
            <BrandLogo className="h-8 w-8" />
            <div className="flex items-center gap-1.5">
              <span className="text-[15px] font-semibold tracking-tight text-[var(--text-primary)]">
                Sparky&apos;s Drive
              </span>
              <Zap className="h-3.5 w-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
            </div>
          </Link>

          <nav aria-label="Primary navigation" className="flex items-center gap-2.5 sm:gap-4">
            <Link to="/privacy-policy" className="hidden text-xs font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)] sm:inline">
              Privacy Policy
            </Link>
            <Link to="/terms" className="hidden text-xs font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)] sm:inline">
              Terms
            </Link>
            {isAuthenticated ? (
              <Link to="/dashboard">
                <Button size="sm">Open Dashboard</Button>
              </Link>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="outline" size="sm">Login</Button>
                </Link>
                <Link to="/register">
                  <Button size="sm">Get Started</Button>
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <section className="mx-auto max-w-3xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border-default)] bg-[var(--elevated-bg)] px-3 py-1 text-[11px] font-medium text-[var(--text-secondary)]">
            <Zap className="h-3 w-3 fill-amber-400 text-amber-400" aria-hidden="true" />
            Unified Google Drive Storage Gateway
          </div>
          <h1 className="mt-5 text-3xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-5xl">
            Cloud storage control, unified in Sparky&apos;s Drive
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
            Connect one or more Google Drive accounts into a single matte-dark workspace. Organize virtual folders,
            track combined storage quotas, stream uploads directly to Drive, and share files securely.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            {isAuthenticated ? (
              <Link to="/dashboard">
                <Button className="h-10 px-5">
                  Open Dashboard
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            ) : (
              <>
                <Link to="/register">
                  <Button className="h-10 px-5">
                    Create Free Account
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link to="/login">
                  <Button variant="outline" className="h-10 px-5">Sign In</Button>
                </Link>
              </>
            )}
          </div>
        </section>

        <section aria-labelledby="features-heading" className="mt-16">
          <h2 id="features-heading" className="sr-only">Key Features</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => {
              const Icon = feature.icon
              return (
                <Card key={feature.title} className="p-5 transition-colors hover:border-[var(--border-strong)]">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-default)] bg-[var(--elevated-bg)] text-[var(--text-primary)]">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 text-sm font-semibold text-[var(--text-primary)]">{feature.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">{feature.description}</p>
                </Card>
              )
            })}
          </div>
        </section>

        <section className="mt-10">
          <Card className="p-5 sm:p-6">
            <div className="flex items-start gap-3.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--border-default)] bg-[var(--elevated-bg)] text-emerald-400">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-[var(--text-primary)]">Google OAuth &amp; Data Transparency</h2>
                <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                  Sparky&apos;s Drive requests Google OAuth permissions solely to identify your account, sync Drive
                  quota, and manage files inside your dedicated{' '}
                  <code className="rounded border border-[var(--border-default)] bg-[var(--elevated-bg)] px-1.5 py-0.5 text-[11px] text-[var(--text-primary)]">
                    9drive
                  </code>{' '}
                  folder. Review our full{' '}
                  <Link to="/privacy-policy" className="font-medium text-[var(--text-primary)] underline underline-offset-4">
                    Privacy Policy
                  </Link>{' '}
                  and{' '}
                  <Link to="/terms" className="font-medium text-[var(--text-primary)] underline underline-offset-4">
                    Terms of Service
                  </Link>
                  .
                </p>
              </div>
            </div>
          </Card>
        </section>
      </main>

      <footer className="border-t border-[var(--border-subtle)] bg-[var(--sidebar-bg)]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-5 text-xs text-[var(--text-muted)] sm:px-6 lg:px-8">
          <span>&copy; {new Date().getFullYear()} Sparky&apos;s Drive. All rights reserved.</span>
          <div className="flex items-center gap-5">
            <Link to="/privacy-policy" className="transition-colors hover:text-[var(--text-primary)] hover:underline">
              Privacy Policy
            </Link>
            <Link to="/terms" className="transition-colors hover:text-[var(--text-primary)] hover:underline">
              Terms of Service
            </Link>
            <Link to="/login" className="transition-colors hover:text-[var(--text-primary)] hover:underline">
              Login
            </Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
