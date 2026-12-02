import { Suspense, lazy } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { useAuth } from './auth/AuthContext'
import Layout from './components/Layout'
import { Spinner } from './components/ui'
import { canAccess, homePath } from './roles'
import Login from './pages/Login'

// Sahifalar kerak bo'lganda yuklanadi (code splitting) — birinchi ochilish tezroq
const Analytics = lazy(() => import('./pages/top/Analytics'))
const Branches = lazy(() => import('./pages/top/Branches'))
const Staff = lazy(() => import('./pages/top/Staff'))
const Orders = lazy(() => import('./pages/Orders'))
const Kpi = lazy(() => import('./pages/Kpi'))
const Documents = lazy(() => import('./pages/Documents'))
const Inventory = lazy(() => import('./pages/warehouse/Inventory'))
const SalesKanban = lazy(() => import('./pages/sales/SalesKanban'))
const CarCatalog = lazy(() => import('./pages/sales/CarCatalog'))
const ServiceBoard = lazy(() => import('./pages/service/ServiceBoard'))

/** Auth Guard: token bo'lmasa — login, rolga ruxsat bo'lmasa — bosh sahifa. */
function Guard({ children }) {
  const { user, loading } = useAuth()
  const location = useLocation()
  if (loading) return <div className="p-10"><Spinner /></div>
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />
  if (!canAccess(user.role, location.pathname)) return <Navigate to={homePath(user.role)} replace />
  return <Suspense fallback={<Spinner />}>{children}</Suspense>
}

const PAGES = {
  '/analytics': <Analytics />,
  '/branches': <Branches />,
  '/staff': <Staff />,
  '/kpi': <Kpi />,
  '/documents': <Documents />,
  '/inventory': <Inventory />,
  '/orders': <Orders />,
  '/sales': <SalesKanban />,
  '/catalog': <CarCatalog />,
  '/service': <ServiceBoard />,
}

export default function App() {
  const { user } = useAuth()
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={<Layout />}>
        {Object.entries(PAGES).map(([path, element]) => (
          <Route key={path} path={path} element={<Guard>{element}</Guard>} />
        ))}
      </Route>
      <Route path="*" element={<Navigate to={user ? homePath(user.role) : '/login'} replace />} />
    </Routes>
  )
}
