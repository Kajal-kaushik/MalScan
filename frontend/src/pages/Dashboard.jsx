import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Zap, Monitor, ShieldAlert, ShieldCheck, Activity, BarChart2, AlertTriangle } from 'lucide-react'
import { useStats } from '../hooks/index.js'
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar, Legend } from 'recharts'
import { threat, timeAgo } from '../utils/helpers.js'

function Skel() { return <div className="shimmer rounded-lg h-32" /> }

const tooltipStyle = {
  contentStyle: { background:'#1a2332', border:'1px solid #243040', borderRadius:6, fontFamily:'JetBrains Mono,monospace', fontSize:11, color:'#e2eaf4' },
  labelStyle: { color:'#7a90a8' }, cursor: { stroke:'#243040' }
}

export default function Dashboard() {
  const { data, loading, err } = useStats()

  const stats = [
    { label:'TOTAL SCANS',     value: data?.total_scans  ?? 0, sub:'Overall targets analyzed', icon: Monitor,    color:'#3b82f6' },
    { label:'MALWARE DETECTED',value: data?.malware_count?? 0, sub:'0.0% ratio detected',       icon: ShieldAlert, color:'#ef4444' },
    { label:'BENIGN FILES',    value: data?.benign_count ?? 0, sub:'100.0% ratio cleared',       icon: ShieldCheck, color:'#00d4aa' },
    { label:'AVERAGE CONFIDENCE',value: data?.avg_score  ? `${data.avg_score}%` : '—', sub:'XGBoost confidence rate', icon: Activity, color:'#f59e0b' },
  ]

  const pieData = [
    { name:'Benign',  value: data?.benign_count  || 0, color:'#00d4aa' },
    { name:'Malware', value: data?.malware_count || 0, color:'#ef4444' },
  ].filter(d => d.value > 0)

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-heading font-bold text-text-primary">Security Overview</h1>
          <p className="text-sm text-text-secondary mt-0.5">Real-time threat monitoring and defensive analysis</p>
        </div>
        <Link to="/scan" className="btn-primary gap-2">
          <Zap size={15}/> Run New Threat Scan
        </Link>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(({ label, value, sub, icon: Icon, color }, i) => (
          <motion.div key={label} initial={{ opacity:0, y:12 }} animate={{ opacity:1, y:0 }} transition={{ delay: i*0.06 }} className="card p-4">
            <div className="flex items-start justify-between mb-3">
              <div className="w-9 h-9 rounded flex items-center justify-center" style={{ background:`${color}18`, border:`1px solid ${color}30` }}>
                <Icon size={17} style={{ color }} />
              </div>
              <p className="text-xs font-mono text-text-muted text-right leading-tight max-w-[100px] truncate">{sub}</p>
            </div>
            <p className="text-xs font-mono text-text-muted uppercase tracking-widest mb-1">{label}</p>
            <p className="stat-number" style={{ color }}>{value}</p>
          </motion.div>
        ))}
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Scan Volume Trend */}
        <div className="lg:col-span-2 card p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-heading font-semibold text-text-primary">Scan Volume Trend</h3>
              <p className="text-xs text-text-secondary">Weekly throughput of intelligence processing</p>
            </div>
            <div className="flex items-center gap-1.5">
              {['Daily','Weekly','Monthly'].map(t => (
                <button key={t} className={`text-xs font-mono px-2 py-1 rounded border transition-all ${t==='Daily'?'border-teal text-teal bg-teal/8':'border-border text-text-muted hover:border-border-hi'}`}>{t.toUpperCase()}</button>
              ))}
            </div>
          </div>
          <div className="section-label mb-3">
            <BarChart2 size={12}/> Scan Volume Fluctuations
          </div>
          {loading ? <div className="shimmer h-44 rounded" /> : (
            <ResponsiveContainer width="100%" height={180}>
              <AreaChart data={data?.weekly_data||[]} margin={{ top:4, right:4, bottom:0, left:-28 }}>
                <defs>
                  <linearGradient id="tg" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00d4aa" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#00d4aa" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="day" tick={{ fill:'#3d5068', fontSize:10, fontFamily:'JetBrains Mono' }} axisLine={false} tickLine={false}/>
                <YAxis tick={{ fill:'#3d5068', fontSize:10, fontFamily:'JetBrains Mono' }} axisLine={false} tickLine={false} allowDecimals={false}/>
                <Tooltip {...tooltipStyle}/>
                <Area type="monotone" dataKey="scans" stroke="#00d4aa" fill="url(#tg)" strokeWidth={2} dot={false} activeDot={{ r:4, fill:'#00d4aa', strokeWidth:0 }}/>
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Threat Ratio */}
        <div className="card p-5">
          <h3 className="font-heading font-semibold text-text-primary mb-1">Threat Ratio</h3>
          <p className="text-xs text-text-secondary mb-4">Distribution of file classifications</p>
          <div className="section-label mb-3"><Activity size={12}/> Threat Verdict Ratio</div>
          {loading ? <div className="shimmer h-44 rounded" /> : (
            <ResponsiveContainer width="100%" height={180}>
              <PieChart>
                <Pie data={pieData.length ? pieData : [{name:'No data',value:1,color:'#243040'}]}
                  cx="50%" cy="50%" innerRadius={55} outerRadius={80} paddingAngle={3} dataKey="value" strokeWidth={0}>
                  {(pieData.length ? pieData : [{name:'No data',value:1,color:'#243040'}]).map((e,i)=>(
                    <Cell key={i} fill={e.color} style={{ filter:`drop-shadow(0 0 6px ${e.color}50)` }}/>
                  ))}
                </Pie>
                <Tooltip {...tooltipStyle}/>
                <Legend iconType="circle" iconSize={8} formatter={v=><span style={{color:'#7a90a8',fontSize:11,fontFamily:'JetBrains Mono'}}>{v}</span>}/>
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Bottom row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Risk Distribution */}
        <div className="card p-5">
          <h3 className="font-heading font-semibold text-text-primary mb-1">Risk Distribution</h3>
          <p className="text-xs text-text-secondary mb-4">Severity risk vector map</p>
          <div className="section-label mb-3"><AlertTriangle size={12}/> Severity Risk Vector Map</div>
          {loading ? <div className="shimmer h-36 rounded" /> : (
            <ResponsiveContainer width="100%" height={140}>
              <BarChart data={data?.weekly_data||[]} margin={{top:4,right:4,bottom:0,left:-28}}>
                <XAxis dataKey="day" tick={{fill:'#3d5068',fontSize:10,fontFamily:'JetBrains Mono'}} axisLine={false} tickLine={false}/>
                <YAxis tick={{fill:'#3d5068',fontSize:10,fontFamily:'JetBrains Mono'}} axisLine={false} tickLine={false} allowDecimals={false}/>
                <Tooltip {...tooltipStyle}/>
                <Bar dataKey="scans" fill="#3b82f6" fillOpacity={0.7} radius={[3,3,0,0]}/>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Quick Actions */}
        <div className="card p-5">
          <h3 className="font-heading font-semibold text-text-primary mb-1">Quick Actions</h3>
          <p className="text-xs text-text-secondary mb-4">Rapid SOC commands</p>
          <div className="section-label mb-3"><Zap size={12}/> Rapid SOC Commands</div>
          <div className="space-y-2">
            {[
              { label: 'Run New Threat Scan', to: '/scan', primary: true },
              { label: 'View Scan History',   to: '/history' },
              { label: 'Profile Settings',    to: '/profile' },
            ].map(({ label, to, primary }) => (
              <Link key={to} to={to} className={`block w-full text-center py-2.5 text-sm rounded border transition-all ${primary ? 'bg-teal text-background font-semibold border-teal hover:bg-teal-bright' : 'border-border text-text-secondary hover:border-border-hi hover:text-text-primary'}`}>
                {label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
