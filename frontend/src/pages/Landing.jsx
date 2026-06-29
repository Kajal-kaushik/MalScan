// Landing.jsx
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Upload, Shield, Cpu, Lock, Activity, CheckCircle, Globe, Zap } from 'lucide-react'

export function Landing() {
  const features = [
    { icon:Cpu,      title:'AI Detection',        desc:'Neural network identifies metamorphic malware that bypasses signature scanners.',  color:'#00d4aa' },
    { icon:Shield,   title:'Static Analysis',      desc:'PE, ELF, Mach-O, ZIP, PDF inspection. No execution needed.',                      color:'#3b82f6' },
    { icon:Activity, title:'Threat Scoring',       desc:'0–100 confidence score combining heuristics, entropy, and behavioral indicators.', color:'#f59e0b' },
    { icon:Globe,    title:'VirusTotal Lookup',    desc:'Cross-reference 70+ AV engines via VirusTotal API on every scan.',               color:'#a855f7' },
    { icon:Lock,     title:'Private & Secure',     desc:'Zero-retention architecture. Files analyzed in memory only.',                     color:'#22c55e' },
    { icon:Zap,      title:'PDF Report Export',    desc:'Download branded PDF reports with full threat indicators and AI summaries.',      color:'#ef4444' },
  ]

  return (
    <div className="pt-16">
      {/* Hero */}
      <section className="min-h-[90vh] flex items-center justify-center px-6 text-center py-20">
        <div className="max-w-3xl">
          <motion.img src="/logo.png" alt="MalScan" initial={{ opacity:0, scale:0.9 }} animate={{ opacity:1, scale:1 }} transition={{ duration:0.5 }} className="h-24 w-auto mx-auto mb-8 object-contain" />
          <motion.div initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.1 }}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-teal/20 bg-teal/5 text-teal text-xs font-mono uppercase tracking-widest mb-8">
            <span className="w-1.5 h-1.5 rounded-full bg-teal animate-pulse"/> Live Threat Intelligence
          </motion.div>
          <motion.h1 initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.15 }}
            className="text-5xl md:text-7xl font-heading font-extrabold text-white leading-tight mb-6 drop-shadow-lg">
            Detect Malware<br/><span className="text-transparent bg-clip-text bg-gradient-to-r from-teal to-[#3b82f6]">Before It Strikes</span>
          </motion.h1>
          <motion.p initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ delay:0.25 }}
            className="text-lg text-text-secondary mb-10 max-w-xl mx-auto leading-relaxed">
            AI-powered static analysis with VirusTotal integration. Built for security teams that cannot afford a single false negative.
          </motion.p>
          <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ delay:0.35 }} className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link to="/register" className="btn-primary text-base py-3 px-8"><Upload size={18}/> Start Free Scan</Link>
            <Link to="/login"    className="btn-ghost text-base py-3 px-8">Sign In</Link>
          </motion.div>
          <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ delay:0.45 }}
            className="flex flex-wrap justify-center gap-10 mt-16 pt-10 border-t border-white/10">
            {[['99.8%','Accuracy'],['< 4ms','Analysis'],['70+','AV Engines'],['500+','Teams']].map(([v,l]) => (
              <div key={l} className="text-center glass-panel px-6 py-4 rounded-xl border border-white/5">
                <p className="text-3xl font-heading font-bold text-transparent bg-clip-text bg-gradient-to-r from-teal to-[#3b82f6] drop-shadow-sm">{v}</p>
                <p className="text-xs font-mono text-text-muted mt-2 uppercase tracking-wider">{l}</p>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section className="py-24 px-6 border-t border-border">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <p className="text-xs font-mono text-teal uppercase tracking-widest mb-3">Platform</p>
            <h2 className="text-4xl font-heading font-bold text-text-primary">Defensive Intelligence</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {features.map(({ icon:Icon, title, desc, color }, i) => (
              <motion.div key={title} initial={{ opacity:0, y:16 }} whileInView={{ opacity:1, y:0 }} viewport={{ once:true }} transition={{ delay:i*0.07 }}
                className="glass-panel p-6 rounded-xl hover:border-white/20 transition-all duration-300 transform hover:-translate-y-1">
                <div className="w-10 h-10 rounded-lg flex items-center justify-center mb-5" style={{ background:`${color}15`, border:`1px solid ${color}30`, boxShadow: `0 0 15px ${color}20` }}>
                  <Icon size={17} style={{ color }}/>
                </div>
                <h3 className="font-heading font-semibold text-text-primary mb-2">{title}</h3>
                <p className="text-sm text-text-secondary leading-relaxed">{desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-6 border-t border-white/5 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-teal/5 pointer-events-none" />
        <div className="max-w-2xl mx-auto text-center glass-panel p-12 rounded-2xl relative z-10 border border-white/10 shadow-2xl">
          <img src="/logo.png" alt="MalScan" className="h-16 w-auto mx-auto mb-6 object-contain drop-shadow-md"/>
          <h2 className="text-4xl font-heading font-bold text-white mb-4">Ready to start scanning?</h2>
          <p className="text-text-secondary mb-8 text-lg">Free forever. No credit card required.</p>
          <Link to="/register" className="btn-primary text-lg py-4 px-10 shadow-lg shadow-red/20"><CheckCircle size={19}/> Create Free Account</Link>
        </div>
      </section>
    </div>
  )
}

export function NotFound() {
  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center text-center px-6">
      <img src="/logo.png" alt="MalScan" className="h-14 w-auto mx-auto mb-6 object-contain opacity-60"/>
      <p className="text-xs font-mono text-teal uppercase tracking-widest mb-3">ERROR_404</p>
      <h1 className="text-4xl font-heading font-bold text-text-primary mb-3">Page not found</h1>
      <p className="text-text-secondary mb-8">This route doesn't exist in the system.</p>
      <Link to="/" className="btn-primary">Return to Base</Link>
    </div>
  )
}
