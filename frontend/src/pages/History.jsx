import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Search, Trash2, ChevronRight, ChevronLeft, FileText, Filter } from 'lucide-react'
import { useHistory, useDebounce } from '../hooks/index.js'
import { threat, fmtBytes, timeAgo } from '../utils/helpers'
import { scanService } from '../services/scanService'
import toast from 'react-hot-toast'

const FILTERS = ['all', 'benign', 'medium', 'critical']

function ScanRow({ scan, onDelete, index }) {
  const { label, color } = threat(scan.threat_score)
  return (
    <motion.div initial={{ opacity:0, y:6 }} animate={{ opacity:1, y:0 }} transition={{ delay:index*0.04 }}
      className="group flex items-center gap-4 px-4 py-3 border-b border-border hover:bg-card-2 transition-colors relative">
      {/* File icon */}
      <div className="w-9 h-9 bg-surface border border-border rounded flex items-center justify-center flex-shrink-0">
        <span className="text-[10px] font-mono font-bold text-text-muted">{scan.filename.split('.').pop().toUpperCase().slice(0,4)}</span>
      </div>

      {/* Filename + meta */}
      <div className="flex-1 min-w-0">
        <Link to={`/history/${scan.scan_id}`} className="text-sm font-medium text-text-primary hover:text-teal transition-colors truncate block">{scan.filename}</Link>
        <div className="flex items-center gap-3 mt-0.5 flex-wrap">
          <span className="text-xs font-mono text-text-muted">{timeAgo(scan.scanned_at)}</span>
          <span className="text-text-muted text-xs">·</span>
          <span className="text-xs font-mono text-text-muted">{fmtBytes(scan.file_size)}</span>
          <span className="text-text-muted text-xs hidden sm:block">·</span>
          <span className="text-xs font-mono text-text-muted hidden sm:block truncate max-w-[160px]">{scan.md5?.slice(0,16)}…</span>
        </div>
      </div>

      {/* Score */}
      <div className="text-right flex-shrink-0 hidden sm:block">
        <span className="text-lg font-heading font-bold" style={{ color }}>{Math.round(scan.threat_score)}</span>
        <p className="text-[10px] font-mono text-text-muted">score</p>
      </div>

      {/* Badge */}
      <span className="text-xs font-mono font-bold px-2.5 py-1 rounded border flex-shrink-0"
        style={{ color, background:`${color}12`, borderColor:`${color}30` }}>{label}</span>

      {/* Actions */}
      <div className="flex items-center gap-1 flex-shrink-0">
        <button onClick={() => onDelete(scan.scan_id)}
          className="p-1.5 text-text-muted hover:text-status-malware hover:bg-status-malware/8 rounded transition-all opacity-0 group-hover:opacity-100">
          <Trash2 size={13}/>
        </button>
        <Link to={`/history/${scan.scan_id}`} className="p-1.5 text-text-muted hover:text-teal rounded transition-all">
          <ChevronRight size={14}/>
        </Link>
      </div>
    </motion.div>
  )
}

export default function History() {
  const [page,   setPage]   = useState(1)
  const [filter, setFilter] = useState('all')
  const [raw,    setRaw]    = useState('')
  const search = useDebounce(raw, 350)
  const { data, loading, err, refresh } = useHistory(page, filter, search)

  const scans  = data?.scans || []
  const total  = data?.total_count || 0
  const pages  = data?.total_pages || 1

  const handleDelete = async id => {
    try { await scanService.delete(id); toast.success('Deleted'); refresh() }
    catch { toast.error('Delete failed') }
  }

  const changeFilter = f => { setFilter(f); setPage(1) }
  const changeSearch = v => { setRaw(v); setPage(1) }

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-heading font-bold text-text-primary">Scan History</h1>
        <p className="text-sm text-text-secondary mt-0.5">{total > 0 ? `${total} scan records` : 'No records yet'}</p>
      </div>

      {/* Controls */}
      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none"/>
          <input value={raw} onChange={e => changeSearch(e.target.value)} placeholder="Search filename, hash..." className="input pl-9 text-sm"/>
        </div>
        <div className="flex items-center gap-1 p-1 bg-surface border border-border rounded">
          {FILTERS.map(f => (
            <button key={f} onClick={() => changeFilter(f)}
              className={`px-3 py-1.5 rounded text-xs font-mono uppercase tracking-wide transition-all ${filter===f?'bg-teal text-background font-bold':'text-text-muted hover:text-text-primary'}`}>
              {f}
            </button>
          ))}
        </div>
      </div>

      {err && <div className="p-4 bg-status-malware/8 border border-status-malware/20 rounded text-sm text-status-malware font-mono mb-4">{err}</div>}

      {/* Table */}
      <div className="card overflow-hidden">
        {/* Table header */}
        <div className="flex items-center gap-4 px-4 py-2.5 border-b border-border bg-surface">
          <div className="w-9 flex-shrink-0" />
          <span className="text-xs font-mono text-text-muted uppercase tracking-widest flex-1">Filename</span>
          <span className="text-xs font-mono text-text-muted uppercase tracking-widest hidden sm:block w-16 text-right">Score</span>
          <span className="text-xs font-mono text-text-muted uppercase tracking-widest w-24 text-center">Verdict</span>
          <div className="w-16 flex-shrink-0" />
        </div>

        {loading ? (
          <div className="divide-y divide-border">
            {Array(6).fill(0).map((_, i) => (
              <div key={i} className="flex items-center gap-4 px-4 py-3">
                <div className="w-9 h-9 shimmer rounded flex-shrink-0"/>
                <div className="flex-1 space-y-1.5"><div className="h-3.5 shimmer rounded w-48"/><div className="h-2.5 shimmer rounded w-32"/></div>
                <div className="h-6 shimmer rounded w-20"/>
              </div>
            ))}
          </div>
        ) : scans.length > 0 ? (
          <div className="divide-y divide-border">
            {scans.map((s, i) => <ScanRow key={s.scan_id} scan={s} onDelete={handleDelete} index={i}/>)}
          </div>
        ) : (
          <div className="py-16 text-center">
            <FileText size={32} className="text-text-muted mx-auto mb-3"/>
            <p className="text-sm font-medium text-text-primary mb-1">{raw||filter!=='all'?'No matching scans':'No scan history'}</p>
            <p className="text-xs text-text-secondary">Upload a file on the Scan page to get started.</p>
          </div>
        )}
      </div>

      {/* Pagination */}
      {pages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-5">
          <button disabled={page===1} onClick={() => setPage(p=>p-1)} className="btn-ghost py-1.5 px-3 text-xs gap-1 disabled:opacity-40">
            <ChevronLeft size={13}/> Prev
          </button>
          {Array.from({length:Math.min(pages,7)},(_,i)=>i+1).map(p => (
            <button key={p} onClick={() => setPage(p)}
              className={`w-8 h-8 rounded text-xs font-mono transition-all ${page===p?'bg-teal text-background font-bold':'text-text-secondary hover:bg-surface hover:text-text-primary'}`}>
              {p}
            </button>
          ))}
          <button disabled={page===pages} onClick={() => setPage(p=>p+1)} className="btn-ghost py-1.5 px-3 text-xs gap-1 disabled:opacity-40">
            Next <ChevronRight size={13}/>
          </button>
        </div>
      )}
    </div>
  )
}
