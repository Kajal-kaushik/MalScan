import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function Spinner() {
  return (
    <div className="h-screen bg-background flex flex-col items-center justify-center gap-3">
      <div className="w-8 h-8 border-2 border-border border-t-teal rounded-full animate-spin" />
      <span className="text-xs font-mono text-text-muted tracking-widest">INITIALIZING...</span>
    </div>
  )
}

export function Protected() {
  const { isAuth, loading } = useAuth()
  if (loading) return <Spinner />
  return isAuth ? <Outlet /> : <Navigate to="/login" replace />
}

export function PublicOnly() {
  const { isAuth, loading } = useAuth()
  if (loading) return <Spinner />
  return !isAuth ? <Outlet /> : <Navigate to="/dashboard" replace />
}
