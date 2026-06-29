import { Outlet, Link } from 'react-router-dom'
import BackgroundAnimation from '../components/ui/BackgroundAnimation'

export default function PublicLayout() {
  return (
    <div className="min-h-screen bg-transparent flex flex-col">
      <BackgroundAnimation />
      <div className="fixed inset-0 pointer-events-none z-0" style={{ background:'radial-gradient(ellipse at 50% 0%, rgba(0,212,170,0.07) 0%, transparent 60%)' }}/>
      <header className="fixed top-0 left-0 right-0 z-50 h-16 bg-background/85 backdrop-blur-xl border-b border-border flex items-center justify-between px-6">
        <Link to="/"><img src="/logo.png" alt="MalScan" className="h-9 w-auto object-contain"/></Link>
        <div className="flex items-center gap-3">
          <Link to="/login"    className="btn-ghost text-sm py-1.5 px-4">Sign In</Link>
          <Link to="/register" className="btn-primary text-sm py-1.5 px-4">Get Started</Link>
        </div>
      </header>
      <main className="relative z-10 flex-1 pt-16"><Outlet/></main>
      <footer className="relative z-10 border-t border-border px-6 py-5 flex justify-between items-center">
        <img src="/logo.png" alt="MalScan" className="h-7 w-auto object-contain opacity-60"/>
        <p className="text-xs font-mono text-text-muted">© 2024 MalScan · v3.0.0</p>
      </footer>
    </div>
  )
}
