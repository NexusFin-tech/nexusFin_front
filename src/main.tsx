import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Toaster } from 'sonner'
import 'pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
    <Toaster
      position="top-center"
      toastOptions={{
        actionButtonStyle: { background: '#fff', color: 'var(--foreground)' },
        style: { background: 'var(--foreground)', color: '#fff', border: 0, borderRadius: 'var(--radius)' },
      }}
    />
  </StrictMode>,
)
