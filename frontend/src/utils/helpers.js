export const fmtBytes = b => {
  if (!b) return '0 B'
  const k = 1024, s = ['B','KB','MB','GB'], i = Math.floor(Math.log(b)/Math.log(k))
  return `${parseFloat((b/Math.pow(k,i)).toFixed(2))} ${s[i]}`
}

export const fmtDate = d => {
  if (!d) return '—'
  return new Date(d).toLocaleString('en-US',{month:'short',day:'numeric',year:'numeric',hour:'2-digit',minute:'2-digit'})
}

export const timeAgo = d => {
  if (!d) return '—'
  const diff = Date.now() - new Date(d).getTime()
  const m = Math.floor(diff/60000), h = Math.floor(diff/3600000), dy = Math.floor(diff/86400000)
  if (m < 1) return 'just now'; if (m < 60) return `${m}m ago`; if (h < 24) return `${h}h ago`; return `${dy}d ago`
}

export const threat = score => {
  if (score >= 75) return { label:'MALWARE',  color:'#ef4444', cls:'badge-threat'  }
  if (score >= 40) return { label:'SUSPICIOUS',color:'#f59e0b', cls:'badge-medium'  }
  return                   { label:'BENIGN',   color:'#22c55e', cls:'badge-benign'  }
}

export const copyText = t => navigator.clipboard.writeText(t)
export const dlBlob   = (blob, name) => { const u = URL.createObjectURL(blob); const a = document.createElement('a'); a.href=u; a.download=name; a.click(); URL.revokeObjectURL(u) }
