import { useState, useCallback } from 'react'

const API_BASE = '/api'

export function useApi() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const request = useCallback(async (endpoint, options = {}) => {
    setLoading(true)
    setError(null)

    try {
      const url = `${API_BASE}${endpoint}`
      const config = {
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
        ...options,
      }

      // If body is FormData, remove Content-Type to let browser set boundary
      if (options.body instanceof FormData) {
        delete config.headers['Content-Type']
      }

      const response = await fetch(url, config)

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.detail || `Error ${response.status}: ${response.statusText}`)
      }

      // Check if response is a file download
      const contentType = response.headers.get('content-type')
      if (contentType && contentType.includes('application/octet-stream')) {
        const blob = await response.blob()
        return blob
      }

      const data = await response.json()
      return data
    } catch (err) {
      setError(err.message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  const get = useCallback((endpoint) => request(endpoint), [request])

  const post = useCallback((endpoint, body) => {
    if (body instanceof FormData) {
      return request(endpoint, { method: 'POST', body })
    }
    return request(endpoint, { method: 'POST', body: JSON.stringify(body) })
  }, [request])

  const downloadFile = useCallback(async (endpoint, filename) => {
    const blob = await request(endpoint)
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename || 'download.stl'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }, [request])

  return { get, post, downloadFile, loading, error, setError }
}

export function usePiezas() {
  const [piezas, setPiezas] = useState({ capa1: [], capa2: [], capa3: [] })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const fetchPiezas = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await fetch(`${API_BASE}/piezas`)
      if (!response.ok) throw new Error('Error al cargar piezas')
      const data = await response.json()
      setPiezas(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  return { piezas, fetchPiezas, loading, error }
}

export default useApi
