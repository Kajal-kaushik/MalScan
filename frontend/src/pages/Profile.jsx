import { useState } from 'react'
import { motion } from 'framer-motion'
import { Shield, Key } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { scanService } from '../services/scanService'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'

export default function Profile() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  
  const [form, setForm] = useState({ 
    name: user?.name || 'Kavya', 
    email: user?.email || 'acd@gmail.com',
    designation: 'Lead Threat Analyst',
    employeeId: 'MS-6A3F-INT'
  })
  const [mfa, setMfa] = useState(true)

  const handleSave = (e) => {
    e.preventDefault()
    toast.success('Profile saved')
  }

  const handleLogoutAll = async () => {
    if (!confirm('Are you sure you want to logout from all devices?')) return
    logout()
    navigate('/')
  }

  return (
    <div className="p-6 md:p-10 max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-heading font-bold text-text-primary">Security Analyst Profile</h1>
        <p className="text-sm text-text-secondary mt-1">Real-time analyst workspace configurations and node authorization</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column */}
        <div className="lg:col-span-4 space-y-6">
          {/* Avatar Card */}
          <div className="card border-border/50 bg-gradient-to-b from-[#162032] to-bg overflow-hidden relative p-8 flex flex-col items-center">
            <div className="absolute top-0 left-0 right-0 h-1/2 bg-gradient-to-b from-teal/10 to-transparent pointer-events-none" />
            
            <div className="w-24 h-24 rounded-2xl bg-[#2a3040] shadow-lg flex items-center justify-center mb-4 z-10 border border-white/5">
              <span className="text-3xl font-heading font-bold text-white tracking-wider">
                {form.name.slice(0, 2).toUpperCase()}
              </span>
            </div>
            
            <h2 className="text-xl font-heading font-bold text-white z-10">{form.name}</h2>
            <p className="text-xs font-mono text-text-muted z-10 mb-4">{form.email}</p>
            
            <div className="flex gap-2 z-10">
              <span className="text-[10px] font-mono px-3 py-1 rounded-full border border-teal text-teal uppercase tracking-widest bg-teal/10">Admin</span>
              <span className="text-[10px] font-mono px-3 py-1 rounded-full border border-[#3b82f6] text-[#3b82f6] uppercase tracking-widest bg-[#3b82f6]/10">SOC-OPS</span>
            </div>
          </div>

          {/* Certifications Card */}
          <div className="card p-6 border-border/50 bg-[#121624]">
            <div className="flex items-center gap-2 mb-6">
              <Shield size={16} className="text-teal" />
              <h3 className="font-heading text-sm font-semibold text-text-primary">Certification Status</h3>
            </div>
            
            <div className="space-y-4">
              <div className="flex justify-between items-center border-b border-border/30 pb-3">
                <span className="text-sm text-text-secondary">CISSP Professional</span>
                <span className="text-xs font-mono text-status-benign font-bold tracking-wider">ACTIVE</span>
              </div>
              <div className="flex justify-between items-center border-b border-border/30 pb-3">
                <span className="text-sm text-text-secondary">GIAC Mal. Analysis</span>
                <span className="text-xs font-mono text-status-benign font-bold tracking-wider">ACTIVE</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-text-secondary">Active Threat Scans</span>
                <span className="text-xs font-mono text-teal font-bold tracking-wider">8 RUNS</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="lg:col-span-8 space-y-6">
          {/* Account Settings */}
          <div className="card p-8 border-border/50 bg-[#121624]">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-heading text-lg font-bold text-text-primary">Account Settings</h3>
              <button onClick={handleSave} className="text-xs font-mono text-teal hover:text-teal/80 transition-colors">
                Save Changes
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="text-[10px] font-mono text-text-muted uppercase tracking-widest mb-2 block">Full Name</label>
                <input 
                  type="text" 
                  value={form.name} 
                  onChange={e => setForm({...form, name: e.target.value})}
                  className="w-full bg-[#0a0e27] border border-border rounded px-4 py-3 text-sm text-text-primary focus:border-border-hi outline-none"
                />
              </div>
              <div>
                <label className="text-[10px] font-mono text-text-muted uppercase tracking-widest mb-2 block">Email Address</label>
                <input 
                  type="email" 
                  value={form.email} 
                  onChange={e => setForm({...form, email: e.target.value})}
                  className="w-full bg-[#0a0e27] border border-border rounded px-4 py-3 text-sm text-text-primary focus:border-border-hi outline-none"
                />
              </div>
              <div>
                <label className="text-[10px] font-mono text-text-muted uppercase tracking-widest mb-2 block">Designation</label>
                <input 
                  type="text" 
                  value={form.designation} 
                  onChange={e => setForm({...form, designation: e.target.value})}
                  className="w-full bg-[#0a0e27] border border-border rounded px-4 py-3 text-sm text-text-primary focus:border-border-hi outline-none"
                />
              </div>
              <div>
                <label className="text-[10px] font-mono text-text-muted uppercase tracking-widest mb-2 block">Employee ID</label>
                <input 
                  type="text" 
                  value={form.employeeId} 
                  readOnly
                  className="w-full bg-[#0a0e27] border border-border rounded px-4 py-3 text-sm font-mono text-text-muted cursor-not-allowed outline-none"
                />
              </div>
            </div>
          </div>

          {/* Security & Authentication */}
          <div className="card p-8 border-border/50 bg-[#121624]">
            <h3 className="font-heading text-lg font-bold text-text-primary mb-6">Security & Authentication</h3>

            <div className="space-y-4">
              {/* 2FA */}
              <div className="flex items-center justify-between p-4 bg-[#0a0e27] border border-border rounded-lg">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded bg-teal/10 flex items-center justify-center border border-teal/20">
                    <Shield size={18} className="text-teal" />
                  </div>
                  <div>
                    <h4 className="text-sm font-heading font-semibold text-text-primary">Two-Factor Authentication (MFA)</h4>
                    <p className="text-xs text-text-secondary mt-0.5">Recommended: authenticator app enabled</p>
                  </div>
                </div>
                <div className="relative inline-block w-10 mr-2 align-middle select-none transition duration-200 ease-in">
                  <input type="checkbox" name="toggle" id="toggle" checked={mfa} onChange={() => setMfa(!mfa)} className="toggle-checkbox absolute block w-5 h-5 rounded-full bg-white border-4 appearance-none cursor-pointer border-border z-10 top-0.5 left-0.5" />
                  <label htmlFor="toggle" className="toggle-label block overflow-hidden h-6 rounded-full bg-border cursor-pointer transition-colors duration-200 ease-in-out"></label>
                </div>
              </div>

              {/* Hardware Key */}
              <div className="flex items-center justify-between p-4 bg-[#0a0e27] border border-border rounded-lg">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded bg-[#3b82f6]/10 flex items-center justify-center border border-[#3b82f6]/20">
                    <Key size={18} className="text-[#3b82f6]" />
                  </div>
                  <div>
                    <h4 className="text-sm font-heading font-semibold text-text-primary">Hardware Security Key</h4>
                    <p className="text-xs text-text-secondary mt-0.5">YubiKey or Titan security keys</p>
                  </div>
                </div>
                <button className="text-[10px] font-mono text-text-muted border border-border hover:border-border-hi hover:text-text-primary px-4 py-2 rounded transition-colors uppercase tracking-widest">
                  Configure
                </button>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-2 gap-4">
            <button className="w-full py-4 border border-status-malware/40 hover:bg-status-malware/10 text-status-malware text-sm font-heading font-medium rounded transition-colors tracking-wide">
              Reset Password / Revoke Key
            </button>
            <button onClick={handleLogoutAll} className="w-full py-4 bg-[#0a0e27] hover:bg-[#121624] border border-border text-text-secondary hover:text-text-primary text-sm font-heading font-medium rounded transition-colors tracking-wide">
              Logout of All Devices
            </button>
          </div>

        </div>
      </div>
    </div>
  )
}
