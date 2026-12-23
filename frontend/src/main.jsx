import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router'
import { router } from '@/router'
import '@/store/themeStore'
import '@/styles/index.css'
import { wakeServer } from '@/services/apiClient'

// a sleeping server starts waking while the first page draws
wakeServer()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)
