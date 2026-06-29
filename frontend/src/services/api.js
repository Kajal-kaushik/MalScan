import axios from 'axios'

const api = axios.create({ baseURL: '/api', timeout: 60000 })

api.interceptors.request.use(cfg => {
  const t = sessionStorage.getItem('ms_tok')
  if (t) cfg.headers.Authorization = `Bearer ${t}`
  return cfg
})

api.interceptors.response.use(r => r, err => {
  if (err.response?.status === 401) { sessionStorage.removeItem('ms_tok'); window.location.href = '/login' }
  return Promise.reject(err)
})

export default api
