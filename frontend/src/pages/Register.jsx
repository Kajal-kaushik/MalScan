import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { User, Mail, Lock, Eye, EyeOff, AlertCircle, CheckCircle } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name:'', email:'', password:'', confirm:'' })
  const [show, setShow] = useState(false)
  const [loading, setLoading] = useState(false)
  const [err, setErr] = useState('')
  const set = k => e => setForm({...form,[k]:e.target.value})

  const strength = (() => {
    const p = form.password
    return [p.length>=8,/[A-Z]/.test(p),/[0-9]/.test(p),/[^A-Za-z0-9]/.test(p)].filter(Boolean).length
  })()

  const submit = async e => {
    e.preventDefault(); setErr('')
    if (form.password !== form.confirm) { setErr('Passwords do not match'); return }
    if (form.password.length < 8) { setErr('Password must be 8+ characters'); return }
    setLoading(true)
    try { await register(form.name, form.email, form.password); toast.success('Account created'); navigate('/dashboard') }
    catch (e) { setErr(e.response?.data?.detail || 'Registration failed') }
    finally { setLoading(false) }
  }

  const sColors = ['#243040','#ef4444','#f59e0b','#3b82f6','#00d4aa']

  return (
    <motion.div initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ duration:0.35 }} className="w-full max-w-sm">
      <div className="text-center mb-8">
        <img src="/logo.png" alt="MalScan" className="h-16 w-auto object-contain mx-auto mb-5" />
        <h1 className="text-2xl font-heading font-bold text-text-primary">Create account</h1>
        <p className="text-sm text-text-secondary mt-1">Join the MalScan threat intelligence platform</p>
      </div>

      <div className="card p-7 relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-teal/40 to-transparent" />

        {err && <div className="flex items-center gap-2 p-3 bg-status-malware/8 border border-status-malware/20 rounded mb-4 text-sm text-status-malware font-mono"><AlertCircle size={14}/>{err}</div>}

        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="label">Full Name</label>
            <div className="relative"><User size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted"/><input type="text" value={form.name} onChange={set('name')} placeholder="John Doe" className="input pl-9" required/></div>
          </div>
          <div>
            <label className="label">Email</label>
            <div className="relative"><Mail size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted"/><input type="email" value={form.email} onChange={set('email')} placeholder="analyst@org.com" className="input pl-9" required/></div>
          </div>
          <div>
            <label className="label">Password</label>
            <div className="relative">
              <Lock size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted"/>
              <input type={show?'text':'password'} value={form.password} onChange={set('password')} placeholder="Min 8 characters" className="input pl-9 pr-10" required/>
              <button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-secondary">{show?<EyeOff size={14}/>:<Eye size={14}/>}</button>
            </div>
            {form.password && (
              <div className="mt-2 flex gap-1">{[1,2,3,4].map(i=><div key={i} className="h-0.5 flex-1 rounded-full transition-all duration-300" style={{background:i<=strength?sColors[strength]:'#243040'}}/>)}</div>
            )}
          </div>
          <div>
            <label className="label">Confirm Password</label>
            <div className="relative">
              <Lock size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted"/>
              <input type="password" value={form.confirm} onChange={set('confirm')} placeholder="Repeat password" className="input pl-9 pr-10" required/>
              {form.confirm && form.password===form.confirm && <CheckCircle size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-status-benign"/>}
            </div>
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full py-2.5">
            {loading ? <><span className="w-4 h-4 border-2 border-bg/30 border-t-bg rounded-full animate-spin"/>Creating...</> : 'Create Account'}
          </button>
        </form>

        <p className="text-center text-sm text-text-secondary mt-5">
          Have an account? <Link to="/login" className="text-teal hover:underline">Sign in</Link>
        </p>
      </div>
    </motion.div>
  )
}
