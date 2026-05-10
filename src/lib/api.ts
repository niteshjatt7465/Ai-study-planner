import axios from 'axios'
import { env } from '../config/env'

export const api = axios.create({
  baseURL: `${env.API_BASE_URL.replace(/\/$/, '')}/api`,
  withCredentials: true,
})

export function setAuthToken(token: string | null) {
  if (token) api.defaults.headers.common.Authorization = `Bearer ${token}`
  else delete api.defaults.headers.common.Authorization
}

