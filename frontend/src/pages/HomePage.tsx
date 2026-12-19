import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Cloud, FolderKanban, Gauge, Lock, Share2, ShieldCheck, UploadCloud, Zap } from 'lucide-react'
import { BrandLogo } from '@/components/drive/BrandLogo'
import { Button } from '@/components/ui/button'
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
    <div
      className="min-h-screen text-slate-100"
      style={{
        background:
          'radial-gradient(at 15% 0%, rgba(37, 99, 235, 0.24) 0px, transparent 50%), radial-gradient(at 85% 10%, rgba(14, 165, 233, 0.16) 0px, transparent 45%), radial-gradient(at 50% 100%, rgba(250, 204, 21, 0.08) 0px, transparent 50%), #090e1a',
      }}
    >
      <header className="sticky top-0 z-20 border-b border-slate-800/80 bg-[#090e1a]/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-3">
            <BrandLogo className="h-10 w-10" />
            <div className="flex items-center gap-1.5">
              <span className="text-xl font-extrabold tracking-tight text-white">Sparky&apos;s Drive</span>
              <Zap className="h-4 w-4 fill-amber-400 text-amber-400" aria-hidden="true" />
            </div>
          </Link>

          <nav aria-label="Primary navigation" className="flex items-center gap-3 sm:gap-4">
            <Link to="/privacy-policy" className="hidden text-sm font-semibold text-slate-300 transition-colors hover:text-sky-400 sm:inline">
              Privacy Policy
            </Link>
            <Link to="/terms" className="hidden text-sm font-semibold text-slate-300 transition-colors hover:text-sky-400 sm:inline">
              Terms
            </Link>
            {isAuthenticated ? (
              <Link to="/all-files">
                <Button size="sm">Open Dashboard</Button>
              </Link>
            ) : (
              <>
                <Link to="/login">
                  <Button
                    variant="outline"
                    size="sm"
                    className="border-slate-700 bg-slate-900/70 text-slate-100 hover:bg-slate-800"
                  >
                    Login
                  </Button>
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
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-3.5 py-1.5 text-xs font-bold text-sky-300">
            <Zap className="h-3.5 w-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
            Unified Google Drive Storage Gateway
          </div>
          <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
            Manage your cloud storage faster with{' '}
            <span className="bg-gradient-to-r from-sky-400 via-blue-400 to-amber-300 bg-clip-text text-transparent">
              Sparky&apos;s Drive
            </span>
          </h1>
          <p className="mt-4 text-base leading-relaxed text-slate-300 sm:text-lg">
            Sparky&apos;s Drive connects your Google Drive accounts into one clean dark-mode workspace—letting you
            organize virtual folders, track combined storage quotas, stream uploads directly to Drive, and share files
            securely.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            {isAuthenticated ? (
              <Link to="/all-files">
                <Button className="px-6 py-3 text-base">Go to My Files</Button>
              </Link>
            ) : (
              <>
                <Link to="/register">
                  <Button className="px-6 py-3 text-base">Create Free Account</Button>
                </Link>
                <Link to="/login">
                  <Button
                    variant="outline"
                    className="border-slate-700 bg-slate-900/70 px-6 py-3 text-base text-slate-100 hover:bg-slate-800"
                  >
                    Sign In
                  </Button>
                </Link>
              </>
            )}
          </div>
        </section>

        <section aria-labelledby="features-heading" className="mt-16">
          <h2 id="features-heading" className="sr-only">Key Features</h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => {
              const Icon = feature.icon
              return (
                <div
                  key={feature.title}
                  className="rounded-2xl border border-slate-800/90 bg-slate-900/65 p-6 shadow-xl shadow-black/25 backdrop-blur-md transition-all hover:border-blue-500/40 hover:bg-slate-900/85"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-blue-500/25 bg-blue-500/15 text-sky-400">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-white">{feature.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-400">{feature.description}</p>
                </div>
              )
            })}
          </div>
        </section>

        <section className="mt-14">
          <div className="rounded-2xl border border-slate-800/90 bg-slate-900/70 p-6 shadow-xl shadow-black/25 backdrop-blur-md sm:p-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-amber-400/25 bg-amber-400/10 text-amber-400">
                  <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-white">Google OAuth &amp; Data Transparency</h2>
                  <p className="mt-1 text-sm leading-relaxed text-slate-300">
                    Sparky&apos;s Drive requests Google OAuth permissions solely to identify your account, sync Drive
                    quota, and manage files inside your dedicated <code className="rounded bg-slate-800 px-1.5 py-0.5 text-sky-300">9drive</code> folder. Review our full{' '}
                    <Link to="/privacy-policy" className="font-semibold text-sky-400 hover:underline">
                      Privacy Policy
                    </Link>{' '}
                    and{' '}
                    <Link to="/terms" className="font-semibold text-sky-400 hover:underline">
                      Terms of Service
                    </Link>
                    .
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-800/80 bg-[#070b14]/80">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-6 text-xs text-slate-400 sm:px-6 lg:px-8">
          <span>&copy; {new Date().getFullYear()} Sparky&apos;s Drive. All rights reserved.</span>
          <div className="flex items-center gap-5">
            <Link to="/privacy-policy" className="font-medium transition-colors hover:text-sky-400 hover:underline">
              Privacy Policy
            </Link>
            <Link to="/terms" className="font-medium transition-colors hover:text-sky-400 hover:underline">
              Terms of Service
            </Link>
            <Link to="/login" className="font-medium transition-colors hover:text-sky-400 hover:underline">
              Login
            </Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
