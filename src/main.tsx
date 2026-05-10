import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { ThemeProvider } from './theme/ThemeProvider.tsx'
import { AuthProvider } from './auth/AuthProvider.tsx'
import { GoogleOAuthProvider } from '@react-oauth/google'
import { env, googleAuthEnabled } from './config/env.ts'

const app = (
  <ThemeProvider>
    <AuthProvider>
      <App />
    </AuthProvider>
  </ThemeProvider>
)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {googleAuthEnabled ? <GoogleOAuthProvider clientId={env.GOOGLE_CLIENT_ID}>{app}</GoogleOAuthProvider> : app}
  </StrictMode>,
)
