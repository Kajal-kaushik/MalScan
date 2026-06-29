import { useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Upload, Shield, Loader, X, AlertTriangle, Hash, Search } from 'lucide-react'
import { scanService } from '../services/scanService'
import { fmtBytes } from '../utils/helpers'
import toast from 'react-hot-toast'
import ScanResult from '../components/ui/ScanResult'

const PHASES = ['Reading file headers...','Computing entropy...','Extracting strings...','Checking imports...','Running classifier...','Querying VirusTotal...','Building report...']

export default function Scan() {
  const [file, setFile] = useState(null)
  const [drag, setDrag] = useState(false)
  const [status, setStatus] = useState('idle') // idle|uploading|scanning|done|error
  const [progress, setProgress] = useState(0)
  const [phase, setPhase] = useState(0)
  const [result, setResult] = useState(null)
  const [err, setErr] = useState('')
  const [hash, setHash] = useState('')
  const [hashResult, setHashResult] = useState(null)
  const [hashLoading, setHashLoading] = useState(false)

  const handleFile = useCallback(f => {
    if (!f) return
    if (f.size > 50*1024*1024) { toast.error('File exceeds 50 MB limit'); return }
    if (f.size === 0) { toast.error('File is empty'); return }
    setFile(f); setResult(null); setErr(''); setStatus('idle')
  }, [])

  const scan = async () => {
    if (!file) return
    setStatus('uploading'); setProgress(0); setPhase(0); setErr(''); setResult(null)
    let ticker
    try {
      const data = await scanService.upload(file, p => {
        setProgress(p)
        if (p===100) {
          setStatus('scanning')
          let i=0; ticker = setInterval(() => { i=(i+1)%PHASES.length; setPhase(i) }, 700)
        }
      })
      clearInterval(ticker)
      setResult(data); setStatus('done')
      toast.success(data.threat_score>=75 ? '⚠ Malware detected!' : 'Scan complete — file appears clean')
    } catch(e) {
      clearInterval(ticker)
      setErr(e.response?.data?.detail || 'Scan failed'); setStatus('error')
      toast.error('Scan failed')
    }
  }

  const reset = () => { setFile(null); setResult(null); setStatus('idle'); setErr(''); setProgress(0) }

  const lookupHash = async () => {
    if (!hash.trim()) return
    setHashLoading(true); setHashResult(null)
    try { const d = await scanService.lookup(hash.trim()); setHashResult(d) }
    catch(e) { toast.error(e.response?.data?.detail || 'Hash not found') }
    finally { setHashLoading(false) }
  }

  return (
    <div className="p-6 max-w-3xl">
      <div className="mb-6">
        <h1 className="text-2xl font-heading font-bold text-text-primary">Scan File</h1>
        <p className="text-sm text-text-secondary mt-0.5">Static analysis with AI classification and VirusTotal lookup</p>
      </div>

      {status !== 'done' && (
        <div className="card p-6 mb-5">
          {/* Drop zone */}
          <label
            onDragOver={e=>{e.preventDefault();setDrag(true)}}
            onDragLeave={()=>setDrag(false)}
            onDrop={e=>{e.preventDefault();setDrag(false);handleFile(e.dataTransfer.files[0])}}
            className={`drop-zone flex flex-col items-center justify-center min-h-48 cursor-pointer ${drag?'drop-zone-active':''}`}
          >
            <input type="file" className="sr-only" onChange={e=>handleFile(e.target.files[0])}/>
            {file ? (
              <div className="flex items-center gap-4 px-6 w-full">
                <div className="w-12 h-12 bg-teal/10 border border-teal/25 rounded-lg flex items-center justify-center flex-shrink-0">
                  <span className="text-xs font-mono font-bold text-teal">{file.name.split('.').pop().toUpperCase()}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-text-primary truncate">{file.name}</p>
                  <p className="text-xs font-mono text-text-secondary mt-0.5">{fmtBytes(file.size)}</p>
                  <div className="flex items-center gap-1.5 mt-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-status-benign"/>
                    <span className="text-xs font-mono text-status-benign">Ready for analysis</span>
                  </div>
                </div>
                <button onClick={e=>{e.preventDefault();reset()}} className="p-2 text-text-muted hover:text-status-malware hover:bg-status-malware/8 rounded transition-all"><X size={15}/></button>
              </div>
            ) : (
              <div className="text-center py-4 px-6">
                <div className={`w-14 h-14 rounded-xl border-2 flex items-center justify-center mx-auto mb-4 transition-all ${drag?'border-teal bg-teal/8':'border-border bg-surface'}`}>
                  <Upload size={22} className={drag?'text-teal':'text-text-muted'}/>
                </div>
                <p className="text-sm font-medium text-text-primary mb-1">{drag?'Drop file here':'Drop a file or click to browse'}</p>
                <p className="text-xs font-mono text-text-muted">PE · ELF · Mach-O · ZIP · PDF · Max 50 MB</p>
              </div>
            )}
          </label>

          {/* Progress */}
          <AnimatePresence>
            {(status==='uploading'||status==='scanning') && (
              <motion.div initial={{opacity:0,height:0}} animate={{opacity:1,height:'auto'}} exit={{opacity:0,height:0}} className="mt-4 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Loader size={13} className="text-teal animate-spin"/>
                    <span className="text-xs font-mono text-text-secondary">{status==='uploading'?`Uploading... ${progress}%`:PHASES[phase]}</span>
                  </div>
                  <span className="text-xs font-mono text-teal">{status==='uploading'?`${progress}%`:''}</span>
                </div>
                <div className="h-1 bg-surface rounded-full overflow-hidden">
                  <motion.div className="h-full bg-teal rounded-full" style={{width:`${status==='scanning'?100:progress}%`}}
                    animate={status==='scanning'?{opacity:[0.5,1,0.5]}:{}}
                    transition={status==='scanning'?{repeat:Infinity,duration:1.5}:{duration:0.3}}/>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {err && (
            <div className="mt-4 p-3 bg-status-malware/8 border border-status-malware/20 rounded flex items-center gap-2 text-sm text-status-malware font-mono">
              <AlertTriangle size={14}/>{err}
              <button onClick={reset} className="ml-auto text-xs hover:underline">Reset</button>
            </div>
          )}

          {file && status==='idle' && (
            <motion.div initial={{opacity:0}} animate={{opacity:1}} className="mt-4">
              <button onClick={scan} className="btn-primary w-full py-3 gap-2.5"><Shield size={16}/>Analyze File</button>
            </motion.div>
          )}
        </div>
      )}

      {status==='done' && result && (
        <div>
          <ScanResult result={result}/>
          <button onClick={reset} className="mt-4 text-xs font-mono text-text-secondary hover:text-teal transition-colors">← Scan another file</button>
        </div>
      )}

      {/* Hash lookup */}
      {status==='idle' && (
        <div className="card p-5">
          <div className="flex items-center gap-2 mb-3">
            <Hash size={15} className="text-teal"/>
            <h3 className="font-heading font-semibold text-sm text-text-primary">Hash Lookup</h3>
          </div>
          <p className="text-xs text-text-secondary mb-3">Look up an MD5 or SHA-256 hash against your scan history.</p>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted"/>
              <input value={hash} onChange={e=>setHash(e.target.value)} placeholder="Enter hash..." className="input pl-9 text-xs font-mono" onKeyDown={e=>e.key==='Enter'&&lookupHash()}/>
            </div>
            <button onClick={lookupHash} disabled={hashLoading||!hash.trim()} className="btn-ghost px-4">
              {hashLoading?<Loader size={13} className="animate-spin"/>:<Search size={13}/>}
            </button>
          </div>
          {hashResult && (
            <motion.div initial={{opacity:0,y:6}} animate={{opacity:1,y:0}} className="mt-3 p-3 bg-surface border border-border rounded text-sm">
              <p className="font-mono text-text-primary">{hashResult.filename}</p>
              <div className="flex items-center gap-3 mt-1">
                <span className="text-xs font-mono text-text-secondary">{hashResult.scanned_at?.slice(0,10)}</span>
                <span className="text-xs font-mono text-teal">Score: {hashResult.threat_score}</span>
              </div>
            </motion.div>
          )}
        </div>
      )}
    </div>
  )
}
