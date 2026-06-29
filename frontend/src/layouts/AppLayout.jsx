import { useState } from 'react'
import { NavLink, Link, Outlet, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { LayoutDashboard, Upload, History, User, Settings, HelpCircle, LogOut, Menu, X, Search, Bell, Shield, RefreshCw } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'
import BackgroundAnimation from '../components/ui/BackgroundAnimation'

const nav = [
  { to: '/dashboard', label: 'Dashboard',  icon: LayoutDashboard },
  { to: '/scan',      label: 'Scan File',   icon: Upload },
  { to: '/history',   label: 'Scan History',icon: History },
  { to: '/profile',   label: 'Profile',     icon: User },
]

export default function AppLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [mobile, setMobile] = useState(false)

  const handleLogout = () => { logout(); toast.success('Signed out'); navigate('/') }

  const Sidebar = ({ onClose }) => (
    <aside className="flex flex-col h-full bg-surface border-r border-border w-[200px] flex-shrink-0">
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-4 py-4 border-b border-border">
        <img src="/logo.png" alt="MalScan" className="h-8 w-auto object-contain" />
        <div>
          <p className="text-sm font-heading font-bold text-text-primary leading-none">MalScan</p>
          <p className="text-[10px] font-mono text-teal tracking-widest uppercase leading-none mt-0.5">Threat Intelligence</p>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-2 py-3 space-y-0.5">
        {nav.map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} onClick={onClose}
            className={({ isActive }) => isActive ? 'sidebar-link-active' : 'sidebar-link'}>
            <Icon size={16} />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* Bottom */}
      <div className="px-2 py-3 border-t border-border space-y-0.5">
        <Link to="/profile" onClick={onClose} className="sidebar-link">
          <Settings size={16} /> Settings
        </Link>
        <button className="sidebar-link w-full text-left">
          <HelpCircle size={16} /> Support
        </button>
        <button onClick={handleLogout}
          className="flex items-center gap-3 px-4 py-2.5 rounded-sm text-sm text-white bg-status-malware w-full mt-1 hover:bg-status-malware/90 transition-all font-medium select-none">
          <LogOut size={16} /> Logout
        </button>
      </div>
    </aside>
  )

  return (
    <div className="flex h-screen bg-transparent overflow-hidden">
      <BackgroundAnimation />
      {/* Desktop sidebar */}
      <div className="hidden md:flex flex-col">
        <Sidebar onClose={undefined} />
      </div>

      {/* Mobile sidebar */}
      <AnimatePresence>
        {mobile && (
          <>
            <motion.div className="fixed inset-0 bg-black/60 z-40" initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }} onClick={() => setMobile(false)} />
            <motion.div className="fixed left-0 top-0 bottom-0 z-50" initial={{ x:-220 }} animate={{ x:0 }} exit={{ x:-220 }} transition={{ type:'tween', duration:0.2 }}>
              <Sidebar onClose={() => setMobile(false)} />
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Main */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar */}
        <header className="flex items-center gap-3 px-4 md:px-6 h-14 border-b border-border bg-surface flex-shrink-0">
          <button className="md:hidden p-1.5 text-text-secondary hover:text-text-primary" onClick={() => setMobile(true)}>
            <Menu size={18} />
          </button>

          {/* Search */}
          <div className="relative flex-1 max-w-lg">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search threats, hash, or file names..."
              className="input pl-9 py-2 text-sm bg-surface"
            />
          </div>

          {/* Right icons */}
          <div className="ml-auto flex items-center gap-2">
            <button className="p-2 text-text-secondary hover:text-text-primary transition-colors"><Bell size={17} /></button>
            <button className="p-2 text-text-secondary hover:text-text-primary transition-colors"><Shield size={17} /></button>
            <button className="p-2 text-text-secondary hover:text-text-primary transition-colors"><RefreshCw size={17} /></button>

            {/* User chip */}
            <div className="flex items-center gap-2 pl-2 border-l border-border">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-medium text-text-primary leading-none">{user?.name}</p>
                <p className="text-[10px] font-mono text-status-malware uppercase tracking-wider mt-0.5">● BACKEND ONLINE</p>
              </div>
              <div className="w-8 h-8 rounded bg-teal/20 border border-teal/30 flex items-center justify-center text-xs font-heading font-bold text-teal">
                {user?.name?.slice(0,2).toUpperCase() || 'MS'}
              </div>
            </div>
          </div>
        </header>

        {/* Page */}
        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
