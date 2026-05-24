import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <div className='border px-18 py-12 rounded-2xl border-gray-300 dark:border-gray-100 w-md'>
      <App />
    </div>
  </StrictMode>,
)
