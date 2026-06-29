import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Mail, Lock, Eye, EyeOff, AlertCircle } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [show, setShow] = useState(false)
  const [loading, setLoading] = useState(false)
  const [err, setErr] = useState('')

  const submit = async e => {
    e.preventDefault(); setErr(''); setLoading(true)
    try { await login(form.email, form.password); toast.success('Welcome back'); navigate('/dashboard') }
    catch (e) { setErr(e.response?.data?.detail || 'Invalid credentials') }
    finally { setLoading(false) }
  }

  return (
    <motion.div initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ duration:0.35 }} className="w-full max-w-sm">
      <div className="text-center mb-8">
        <img src="/logo.png" alt="MalScan" className="h-16 w-auto object-contain mx-auto mb-5" />
        <h1 className="text-2xl font-heading font-bold text-text-primary">Sign in</h1>
        <p className="text-sm text-text-secondary mt-1">Access your threat intelligence workspace</p>
      </div>

      <div className="card p-7 relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-teal/40 to-transparent" />

        {err && (
          <div className="flex items-center gap-2 p-3 bg-status-malware/8 border border-status-malware/20 rounded mb-5 text-sm text-status-malware font-mono">
            <AlertCircle size={14} />{err}
          </div>
        )}

        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="label">Email</label>
            <div className="relative">
              <Mail size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
              <input type="email" value={form.email} onChange={e => setForm({...form,email:e.target.value})} placeholder="analyst@org.com" className="input pl-9" required />
            </div>
          </div>
          <div>
            <label className="label">Password</label>
            <div className="relative">
              <Lock size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
              <input type={show?'text':'password'} value={form.password} onChange={e => setForm({...form,password:e.target.value})} placeholder="••••••••" className="input pl-9 pr-10" required />
              <button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-secondary">
                {show ? <EyeOff size={14}/> : <Eye size={14}/>}
              </button>
            </div>
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full py-2.5 mt-1">
            {loading ? <><span className="w-4 h-4 border-2 border-bg/30 border-t-bg rounded-full animate-spin"/>Authenticating...</> : 'Sign In'}
          </button>
        </form>

        <p className="text-center text-sm text-text-secondary mt-5">
          No account? <Link to="/register" className="text-teal hover:underline">Create one</Link>
        </p>
      </div>
    </motion.div>
  )
}
