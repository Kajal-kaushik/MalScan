import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { Protected, PublicOnly } from './layouts/Guards'
import AppLayout    from './layouts/AppLayout'
import AuthLayout   from './layouts/AuthLayout'
import PublicLayout from './layouts/PublicLayout'
import { Landing, NotFound } from './pages/Landing'
import Login      from './pages/Login'
import Register   from './pages/Register'
import Dashboard  from './pages/Dashboard'
import Scan       from './pages/Scan'
import History    from './pages/History'
import ScanDetail from './pages/ScanDetail'
import Profile    from './pages/Profile'

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route element={<PublicLayout/>}>
            <Route path="/" element={<Landing/>}/>
          </Route>

          <Route element={<PublicOnly/>}>
            <Route element={<AuthLayout/>}>
              <Route path="/login"    element={<Login/>}/>
              <Route path="/register" element={<Register/>}/>
            </Route>
          </Route>

          <Route element={<Protected/>}>
            <Route element={<AppLayout/>}>
              <Route path="/dashboard"   element={<Dashboard/>}/>
              <Route path="/scan"        element={<Scan/>}/>
              <Route path="/history"     element={<History/>}/>
              <Route path="/history/:id" element={<ScanDetail/>}/>
              <Route path="/profile"     element={<Profile/>}/>
            </Route>
          </Route>

          <Route path="/logout" element={<Navigate to="/" replace/>}/>
          <Route path="*"       element={<NotFound/>}/>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
