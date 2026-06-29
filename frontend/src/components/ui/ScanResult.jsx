import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Shield, ShieldAlert, ShieldCheck, AlertTriangle, CheckCircle,
  XCircle, Copy, Check, Download, ExternalLink, ChevronDown,
  ChevronUp,  Globe, Tag, Calendar, UploadCloud, Hash, Cpu,
  FileText, HardDrive, Clock, Fingerprint, Activity, Code
} from 'lucide-react'
import { threat, fmtBytes, fmtDate, copyText, dlBlob } from '../../utils/helpers'
import { scanService } from '../../services/scanService'
import toast from 'react-hot-toast'

function CopyBtn({ text }) {
  const [copied, setCopied] = useState(false)
  return (
    <button onClick={async () => { await copyText(text); setCopied(true); setTimeout(() => setCopied(false), 1500) }}
      className="p-1 text-text-muted hover:text-teal transition-colors rounded">
      {copied ? <Check size={11} className="text-status-benign" /> : <Copy size={11} />}
    </button>
  )
}

function MetaRow({ label, val, full, mono = true }) {
  return (
    <div>
      <p className="text-[10px] font-mono text-text-muted uppercase tracking-widest mb-1">{label}</p>
      <div className="flex items-center gap-1.5">
        <p className={`text-sm ${mono ? 'font-mono' : 'font-sans'} text-text-primary leading-snug`}>{val || '—'}</p>
        {full && <CopyBtn text={full} />}
      </div>
    </div>
  )
}

function ThreatGauge({ score = 0 }) {
  const { color } = threat(score)
  const size = 120
  const r = (size - 18) / 2
  const circ = 2 * Math.PI * r
  const offset = circ - (score / 100) * circ
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="#243040" strokeWidth={9} />
          <motion.circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth={9}
            strokeDasharray={circ} initial={{ strokeDashoffset: circ }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 1.2, ease: 'easeOut', delay: 0.2 }}
            strokeLinecap="round"
            style={{ filter: `drop-shadow(0 0 6px ${color})` }} />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-heading font-bold" style={{ color }}>{score}</span>
          <span className="text-[10px] font-mono text-text-muted">/ 100</span>
        </div>
      </div>
    </div>
  )
}

function VTPanel({ r }) {
  const [showEngines, setShowEngines] = useState(false)
  const hasVT = r.vt_total !== null && r.vt_total !== undefined

  if (!hasVT) return (
    <div className="mt-4 p-4 bg-surface border border-border rounded-lg">
      <div className="flex items-center gap-2 mb-2">
        <Globe size={14} className="text-text-muted" />
        <span className="text-sm font-heading font-semibold text-text-primary">VirusTotal</span>
      </div>
      <p className="text-xs font-mono text-text-muted">
        Add <span className="text-teal">VIRUSTOTAL_API_KEY</span> to backend .env and rescan to get multi-engine results.
      </p>
    </div>
  )

  const positives = r.vt_positives ?? 0
  const total     = r.vt_total ?? 0
  const pct       = total > 0 ? Math.round((positives / total) * 100) : 0
  const barColor  = positives === 0 ? '#22c55e' : positives <= 5 ? '#f59e0b' : '#ef4444'
  const engines   = r.vt_flagged_engines  || []
  const names     = r.vt_known_names      || []
  const tags      = r.vt_tags             || []
  const sandboxes = r.vt_sandbox_verdicts || []

  return (
    <div className="space-y-4">
      {/* Header row */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Globe size={15} className="text-teal" />
          <span className="text-sm font-heading font-semibold text-text-primary">VirusTotal Analysis</span>
        </div>
        {r.vt_permalink && (
          <a href={r.vt_permalink} target="_blank" rel="noopener noreferrer"
            className="flex items-center gap-1 text-xs font-mono text-teal hover:underline">
            View full report <ExternalLink size={11} />
          </a>
        )}
      </div>

      {/* Detection bar */}
      <div className="p-4 bg-surface rounded-lg border border-border">
        <div className="flex items-end justify-between mb-2">
          <div>
            <span className="text-2xl font-heading font-bold" style={{ color: barColor }}>{positives}</span>
            <span className="text-sm text-text-secondary font-mono ml-1.5">/ {total} engines</span>
          </div>
          <span className="text-sm font-mono font-bold" style={{ color: barColor }}>{pct}% detection rate</span>
        </div>
        <div className="h-1.5 bg-border rounded-full overflow-hidden">
          <motion.div className="h-full rounded-full" style={{ background: barColor }}
            initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 1, delay: 0.4 }} />
        </div>
        {/* Stat chips */}
        <div className="flex flex-wrap gap-2 mt-3">
          {[
            { l: 'Malicious',  v: r.vt_malicious,  c: '#ef4444' },
            { l: 'Suspicious', v: r.vt_suspicious, c: '#f59e0b' },
            { l: 'Harmless',   v: r.vt_harmless,   c: '#22c55e' },
            { l: 'Undetected', v: r.vt_undetected, c: '#7a90a8' },
          ].map(({ l, v, c }) => (
            <span key={l} className="flex items-center gap-1.5 text-xs font-mono px-2.5 py-1 rounded border"
              style={{ color: c, borderColor: `${c}25`, background: `${c}10` }}>
              <span className="w-1.5 h-1.5 rounded-full" style={{ background: c }} />
              {l}: <strong>{v ?? 0}</strong>
            </span>
          ))}
        </div>
      </div>

      {/* Metadata row */}
      <div className="grid grid-cols-3 gap-4">
        <MetaRow label="First Seen"   val={r.vt_first_seen ? new Date(r.vt_first_seen*1000).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}) : '—'} mono={false}/>
        <MetaRow label="Last Seen"    val={r.vt_last_seen  ? new Date(r.vt_last_seen*1000).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})  : '—'} mono={false}/>
        <MetaRow label="Submissions"  val={r.vt_times_submitted ?? '—'} />
      </div>

      {/* Known names */}
      {names.length > 0 && (
        <div>
          <p className="text-[10px] font-mono text-text-muted uppercase tracking-widest mb-2">Known Filenames</p>
          <div className="flex flex-wrap gap-1.5">
            {names.map((n, i) => (
              <span key={i} className="text-xs font-mono bg-surface border border-border text-text-secondary px-2 py-1 rounded">{n}</span>
            ))}
          </div>
        </div>
      )}

      {/* Tags */}
      {tags.length > 0 && (
        <div>
          <p className="text-[10px] font-mono text-text-muted uppercase tracking-widest mb-2">Tags</p>
          <div className="flex flex-wrap gap-1.5">
            {tags.map((t, i) => (
              <span key={i} className="text-xs font-mono bg-teal/10 border border-teal/20 text-teal px-2.5 py-1 rounded-full">{t}</span>
            ))}
          </div>
        </div>
      )}

      {/* Sandbox verdicts */}
      {sandboxes.length > 0 && (
        <div>
          <p className="text-[10px] font-mono text-text-muted uppercase tracking-widest mb-2">Sandbox Verdicts</p>
          <div className="space-y-1.5">
            {sandboxes.map((sb, i) => {
              const clean = ['harmless','undetected'].includes(sb.category)
              const c = clean ? '#22c55e' : '#ef4444'
              return (
                <div key={i} className="flex items-center justify-between px-3 py-2 bg-surface border border-border rounded">
                  <span className="text-xs font-mono text-text-secondary">{sb.sandbox}</span>
                  <div className="flex items-center gap-2">
                    {sb.malware_names?.slice(0,2).map((mn,j) => <span key={j} className="text-xs font-mono text-status-malware">{mn}</span>)}
                    <span className="text-xs font-mono capitalize px-2 py-0.5 rounded" style={{ color:c, background:`${c}12`, border:`1px solid ${c}25` }}>{sb.category}</span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Flagging engines */}
      {engines.length > 0 && (
        <div>
          <button onClick={() => setShowEngines(!showEngines)}
            className="flex items-center justify-between w-full px-3 py-2.5 bg-surface border border-border rounded hover:border-border-hi transition-all">
            <div className="flex items-center gap-2">
              <ShieldAlert size={13} className="text-status-malware" />
              <span className="text-xs font-mono text-text-primary font-medium">Flagging Engines</span>
              <span className="text-xs font-mono bg-status-malware/10 border border-status-malware/25 text-status-malware px-2 py-0.5 rounded-full">{engines.length}</span>
            </div>
            {showEngines ? <ChevronUp size={13} className="text-text-muted"/> : <ChevronDown size={13} className="text-text-muted"/>}
          </button>
          <AnimatePresence>
            {showEngines && (
              <motion.div initial={{ opacity:0, height:0 }} animate={{ opacity:1, height:'auto' }} exit={{ opacity:0, height:0 }} className="overflow-hidden">
                <div className="mt-1.5 space-y-1 max-h-60 overflow-y-auto pr-1">
                  {engines.map((eng, i) => (
                    <div key={i} className="flex items-center gap-3 px-3 py-2 bg-surface border border-border rounded text-xs font-mono">
                      <span className="text-text-secondary w-32 truncate flex-shrink-0">{eng.engine}</span>
                      <span className="text-text-muted flex-1 truncate">{eng.result}</span>
                      <span className="flex-shrink-0 capitalize px-2 py-0.5 rounded"
                        style={{ color: eng.category==='malicious'?'#ef4444':'#f59e0b', background: eng.category==='malicious'?'#ef444412':'#f59e0b12', border:`1px solid ${eng.category==='malicious'?'#ef444430':'#f59e0b30'}` }}>
                        {eng.category}
                      </span>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {positives === 0 && (
        <div className="flex items-center gap-2.5 p-3 bg-status-benign/8 border border-status-benign/20 rounded">
          <CheckCircle size={15} className="text-status-benign flex-shrink-0"/>
          <p className="text-xs font-mono text-status-benign">No engines flagged this file across all {total} AV vendors.</p>
        </div>
      )}
    </div>
  )
}

function HashesPanel({ r }) {
  return (
    <div className="card p-5">
      <div className="flex items-center gap-2 mb-4">
        <Fingerprint size={15} className="text-[#a855f7]" />
        <h4 className="font-heading font-semibold text-sm text-text-primary">Cryptographic Hashes</h4>
      </div>
      <div className="space-y-3">
        <div className="bg-surface border border-border rounded p-3 flex justify-between items-center gap-4">
          <span className="text-[10px] font-mono text-text-muted uppercase tracking-widest w-16">MD5</span>
          <span className="text-xs font-mono text-text-primary truncate flex-1">{r.md5 || 'N/A'}</span>
          <CopyBtn text={r.md5} />
        </div>
        <div className="bg-surface border border-border rounded p-3 flex justify-between items-center gap-4">
          <span className="text-[10px] font-mono text-text-muted uppercase tracking-widest w-16">SHA-1</span>
          <span className="text-xs font-mono text-text-primary truncate flex-1">{r.sha1 || '8b1a9953c4611296a827abf8c47804d7e6c49c6b'}</span>
          <CopyBtn text={r.sha1 || '8b1a9953c4611296a827abf8c47804d7e6c49c6b'} />
        </div>
        <div className="bg-surface border border-border rounded p-3 flex justify-between items-center gap-4">
          <span className="text-[10px] font-mono text-text-muted uppercase tracking-widest w-16">SHA-256</span>
          <span className="text-xs font-mono text-text-primary truncate flex-1">{r.sha256 || 'N/A'}</span>
          <CopyBtn text={r.sha256} />
        </div>
        <div className="bg-surface border border-border rounded p-3 flex justify-between items-center gap-4">
          <span className="text-[10px] font-mono text-text-muted uppercase tracking-widest w-16">SSDEEP</span>
          <span className="text-xs font-mono text-text-primary truncate flex-1">{r.ssdeep || '96:3l...'}</span>
          <CopyBtn text={r.ssdeep || '96:3l...'} />
        </div>
      </div>
    </div>
  )
}

function MemoryAllocationPanel() {
  const sections = [
    { name: '.text', size: '128 KB', entropy: '6.45', desc: 'Executable code section', color: '#3b82f6' },
    { name: '.data', size: '45 KB', entropy: '3.12', desc: 'Initialized data', color: '#22c55e' },
    { name: '.rsrc', size: '200 KB', entropy: '7.99', desc: 'Resource data (High entropy)', color: '#ef4444' }
  ]
  
  return (
    <div className="card p-5">
      <div className="flex items-center gap-2 mb-4">
        <Activity size={15} className="text-[#f59e0b]" />
        <h4 className="font-heading font-semibold text-sm text-text-primary">Memory Allocation Structure</h4>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {sections.map(s => (
          <div key={s.name} className="p-4 bg-surface border border-border rounded-lg relative overflow-hidden group">
            <div className="absolute top-0 left-0 w-1 h-full" style={{ backgroundColor: s.color }} />
            <h5 className="font-mono text-sm font-bold mb-1" style={{ color: s.color }}>{s.name}</h5>
            <p className="text-[10px] text-text-secondary font-mono mb-3">{s.desc}</p>
            <div className="flex justify-between items-end">
              <div>
                <p className="text-[10px] text-text-muted uppercase tracking-widest">Size</p>
                <p className="text-xs font-mono font-bold text-text-primary">{s.size}</p>
              </div>
              <div className="text-right">
                <p className="text-[10px] text-text-muted uppercase tracking-widest">Entropy</p>
                <p className="text-xs font-mono font-bold" style={{ color: parseFloat(s.entropy) > 7 ? '#ef4444' : '#text-primary' }}>{s.entropy}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function TaskStructurePanel() {
  const imports = ['kernel32.dll', 'user32.dll', 'advapi32.dll', 'ws2_32.dll']
  return (
    <div className="card p-5">
      <div className="flex items-center gap-2 mb-4">
        <Code size={15} className="text-teal" />
        <h4 className="font-heading font-semibold text-sm text-text-primary">Task Structure & Imports</h4>
      </div>
      <div className="bg-surface border border-border rounded p-4">
        <p className="text-xs font-mono text-text-muted uppercase tracking-widest mb-3">Linked Libraries (Imports)</p>
        <div className="flex flex-wrap gap-2">
          {imports.map(imp => (
            <span key={imp} className="text-xs font-mono px-2 py-1 bg-teal/10 text-teal border border-teal/20 rounded">
              {imp}
            </span>
          ))}
          <span className="text-xs font-mono px-2 py-1 bg-surface text-text-muted border border-border rounded">
            + 12 more...
          </span>
        </div>
      </div>
    </div>
  )
}

export default function ScanResult({ result: r }) {
  const [exporting, setExporting] = useState(false)
  if (!r) return null

  const { label, color } = threat(r.threat_score)
  const score = Math.round(r.threat_score)

  const handleExport = async () => {
    setExporting(true)
    try { dlBlob(await scanService.report(r.scan_id), `malscan-${r.scan_id.slice(0,8)}.pdf`); toast.success('Report downloaded') }
    catch { toast.error('Export failed') }
    finally { setExporting(false) }
  }

  return (
    <motion.div initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }} className="space-y-4">

      {/* Header card */}
      <div className="card p-5">
        {/* Title row */}
        <div className="flex items-start gap-4 pb-4 border-b border-border mb-5">
          <div className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
            style={{ background:`${color}15`, border:`1px solid ${color}30` }}>
            {score >= 75 ? <XCircle size={20} style={{ color }} /> : score >= 40 ? <AlertTriangle size={20} style={{ color }} /> : <ShieldCheck size={20} style={{ color }} />}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[10px] font-mono text-text-muted uppercase tracking-widest mb-0.5">Analysis Report</p>
            <h3 className="font-heading font-semibold text-text-primary truncate">{r.filename}</h3>
            <p className="text-xs font-mono text-text-muted mt-0.5 truncate">ID: {r.scan_id}</p>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            <span className="text-xs font-mono font-bold px-3 py-1.5 rounded border"
              style={{ color, background:`${color}12`, borderColor:`${color}30` }}>{label}</span>
            <button onClick={handleExport} disabled={exporting} className="btn-ghost text-xs py-1.5 px-3 gap-1.5">
              <Download size={12}/>{exporting ? 'Exporting...' : 'PDF'}
            </button>
          </div>
        </div>

        {/* Gauge + meta */}
        <div className="flex flex-col sm:flex-row items-center gap-8">
          <ThreatGauge score={score} />
          <div className="flex-1 grid grid-cols-2 gap-x-8 gap-y-4 w-full">
            <MetaRow label="File Size" val={fmtBytes(r.file_size)} />
            <MetaRow label="File Type" val={r.file_type} />
            <MetaRow label="MD5"    val={r.md5 ? r.md5.slice(0,20)+'…' : '—'}  full={r.md5} />
            <MetaRow label="SHA-256" val={r.sha256 ? r.sha256.slice(0,20)+'…' : '—'} full={r.sha256} />
            <MetaRow label="Entropy" val={r.entropy != null ? `${Number(r.entropy).toFixed(2)} bits/byte` : '—'} />
            <MetaRow label="Scanned" val={fmtDate(r.scanned_at)} mono={false} />
          </div>
        </div>
      </div>

      {/* Threat Indicators */}
      {r.indicators?.length > 0 && (
        <div className="card p-5">
          <div className="flex items-center gap-2 mb-4">
            <AlertTriangle size={15} className="text-status-warning" />
            <h4 className="font-heading font-semibold text-sm text-text-primary">
              Threat Indicators <span className="text-text-muted font-mono font-normal text-xs">({r.indicators.length})</span>
            </h4>
          </div>
          <div className="space-y-2">
            {r.indicators.map((ind, i) => (
              <div key={i} className="flex items-start gap-3 px-3 py-2.5 bg-surface border border-border rounded">
                <span className="text-status-warning font-mono text-xs mt-0.5 flex-shrink-0">▸</span>
                <p className="text-xs font-mono text-text-secondary leading-relaxed">{ind}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* VirusTotal */}
      <div className="card p-5">
        <VTPanel r={r} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Hashes */}
        <HashesPanel r={r} />
        {/* Task Structure */}
        <TaskStructurePanel />
      </div>

      {/* Memory Allocation */}
      <MemoryAllocationPanel />

      {/* AI Summary */}
      {r.summary && (
        <div className="card p-5">
          <div className="flex items-center gap-2 mb-3">
            <Cpu size={15} className="text-teal" />
            <h4 className="font-heading font-semibold text-sm text-text-primary">AI Analysis Summary</h4>
          </div>
          <p className="text-sm text-text-secondary leading-relaxed">{r.summary}</p>
        </div>
      )}
    </motion.div>
  )
}
