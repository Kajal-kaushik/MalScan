import api from './api'

export const scanService = {
  upload:    (file, onProgress) => {
    const f = new FormData(); f.append('file', file)
    return api.post('/scan/upload', f, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: e => onProgress?.(Math.round((e.loaded*100)/e.total))
    }).then(r => r.data)
  },
  stats:     ()         => api.get('/scan/stats').then(r => r.data),
  history:   (p,l,f,s) => api.get('/scan/history', { params:{page:p,limit:l,filter:f,search:s} }).then(r => r.data),
  get:       id         => api.get(`/scan/${id}`).then(r => r.data),
  delete:    id         => api.delete(`/scan/${id}`),
  report:    id         => api.get(`/scan/${id}/report`, { responseType:'blob' }).then(r => r.data),
  lookup:    hash       => api.get(`/scan/lookup/${hash}`).then(r => r.data),
  updateProfile: payload => api.put('/user/profile', payload).then(r => r.data),
  deleteAccount: ()     => api.delete('/user/profile'),
}
