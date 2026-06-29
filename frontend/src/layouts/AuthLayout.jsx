import { Outlet, Link } from 'react-router-dom'

export default function AuthLayout() {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <div className="fixed inset-0 pointer-events-none"
        style={{ background: 'radial-gradient(ellipse at 50% 0%, rgba(0,212,170,0.08) 0%, transparent 60%)' }} />

      <header className="relative z-10 flex items-center justify-between px-8 py-4 border-b border-border">
        <Link to="/">
          <img src="/logo.png" alt="MalScan" className="h-9 w-auto object-contain" />
        </Link>
        <div className="flex items-center gap-2 text-xs font-mono text-text-muted">
          <span className="w-1.5 h-1.5 rounded-full bg-status-benign animate-pulse" />
          SECURE SESSION
        </div>
      </header>

      <main className="relative z-10 flex-1 flex items-center justify-center px-4 py-12">
        <Outlet />
      </main>

      <footer className="relative z-10 border-t border-border px-8 py-4 flex justify-between">
        <span className="text-xs font-mono text-text-muted">© 2024 MalScan</span>
        <span className="text-xs font-mono text-text-muted">E2E_ENCRYPTED · v3.0</span>
      </footer>
    </div>
  )
}
