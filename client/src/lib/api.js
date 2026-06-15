import axios from 'axios'

/**
 * Axios instance that automatically uses:
 * - In development: Vite proxy → localhost:5000
 * - In production: VITE_API_URL environment variable
 */
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 8000,
})

export default api
