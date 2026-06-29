import React from 'react'
import ReactDOM from 'react-dom/client'
import { Toaster } from 'react-hot-toast'
import App from './App.jsx'
import './styles/index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
    <Toaster position="top-right" toastOptions={{
      style: { background:'#1a2332', color:'#e2eaf4', border:'1px solid #243040', borderRadius:'6px', fontSize:'13px', fontFamily:'Inter,sans-serif' },
      success: { iconTheme: { primary:'#00d4aa', secondary:'#0d1117' } },
      error:   { iconTheme: { primary:'#ef4444', secondary:'#0d1117' } },
    }}/>
  </React.StrictMode>
)
