import { Analytics } from '@vercel/analytics/react'
import AppHeader from './components/Layout/AppHeader.jsx'
import AppRouter from './router/AppRouter.jsx'

function App() {
  return (
    <>
      <AppHeader />
      <AppRouter />
      <Analytics />
    </>
  )
}

export default App
