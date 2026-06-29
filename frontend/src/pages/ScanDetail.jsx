import { useEffect, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, Trash2, Loader } from 'lucide-react'
import ScanResult from '../components/ui/ScanResult'
import { scanService } from '../services/scanService'
import toast from 'react-hot-toast'

export default function ScanDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(true)
  const [err, setErr] = useState('')
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    scanService.get(id)
      .then(setResult)
      .catch(e => setErr(e.response?.data?.detail || 'Scan not found'))
      .finally(() => setLoading(false))
  }, [id])

  const handleDelete = async () => {
    if (!confirm('Delete this scan record permanently?')) return
    setDeleting(true)
    try { await scanService.delete(id); toast.success('Deleted'); navigate('/history') }
    catch { toast.error('Delete failed'); setDeleting(false) }
  }

  return (
    <div className="p-6 max-w-3xl">
      <div className="flex items-center justify-between mb-6">
        <Link to="/history" className="flex items-center gap-2 text-xs font-mono text-text-secondary hover:text-text-primary transition-colors">
          <ArrowLeft size={13}/> Back to History
        </Link>
        {result && (
          <button onClick={handleDelete} disabled={deleting} className="btn-danger text-xs py-1.5 px-3 gap-1.5">
            <Trash2 size={12}/>{deleting?'Deleting...':'Delete Record'}
          </button>
        )}
      </div>

      <div className="mb-5">
        <h1 className="text-2xl font-heading font-bold text-text-primary">Analysis Report</h1>
      </div>

      {loading && (
        <div className="flex flex-col items-center gap-3 py-20">
          <div className="w-8 h-8 border-2 border-border border-t-teal rounded-full animate-spin"/>
          <span className="text-xs font-mono text-text-muted">Loading analysis...</span>
        </div>
      )}
      {err && (
        <div className="card p-8 text-center border-status-malware/20">
          <p className="text-sm text-status-malware font-mono">{err}</p>
          <Link to="/history" className="text-xs text-teal hover:underline mt-3 inline-block">← Back</Link>
        </div>
      )}
      {result && <ScanResult result={result}/>}
    </div>
  )
}
