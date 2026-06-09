import { createBrowserRouter } from 'react-router-dom'
import { lazy, Suspense } from 'react'
import { RootLayout } from '@/components/common/RootLayout'
import { ProtectedRoute } from './ProtectedRoute'
import { AdminRoute } from './AdminRoute'

const HomePage = lazy(() => import('@/pages/HomePage'))
const ProductsPage = lazy(() => import('@/pages/ProductsPage'))
const ProductDetailPage = lazy(() => import('@/pages/ProductDetailPage'))
const CartPage = lazy(() => import('@/pages/CartPage'))
const CheckoutPage = lazy(() => import('@/pages/CheckoutPage'))
const LoginPage = lazy(() => import('@/pages/LoginPage'))
const RegisterPage = lazy(() => import('@/pages/RegisterPage'))
const OrdersPage = lazy(() => import('@/pages/OrdersPage'))

const AdminLayout = lazy(() => import('@/features/admin/components/AdminLayout'))
const AdminDashboardPage = lazy(() => import('@/pages/admin/AdminDashboardPage'))
const AdminProductsPage = lazy(() => import('@/pages/admin/AdminProductsPage'))
const AdminProductFormPage = lazy(() => import('@/pages/admin/AdminProductFormPage'))
const AdminCategoriesPage = lazy(() => import('@/pages/admin/AdminCategoriesPage'))

function PageLoader() {
  return (
    <div className="flex h-64 items-center justify-center">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
    </div>
  )
}

export const router = createBrowserRouter([
  {
    path: '/',
    element: <RootLayout />,
    children: [
      { index: true, element: <Suspense fallback={<PageLoader />}><HomePage /></Suspense> },
      { path: 'products', element: <Suspense fallback={<PageLoader />}><ProductsPage /></Suspense> },
      { path: 'products/:slug', element: <Suspense fallback={<PageLoader />}><ProductDetailPage /></Suspense> },
      { path: 'cart', element: <Suspense fallback={<PageLoader />}><CartPage /></Suspense> },
      { path: 'login', element: <Suspense fallback={<PageLoader />}><LoginPage /></Suspense> },
      { path: 'register', element: <Suspense fallback={<PageLoader />}><RegisterPage /></Suspense> },
      {
        element: <ProtectedRoute />,
        children: [
          { path: 'checkout', element: <Suspense fallback={<PageLoader />}><CheckoutPage /></Suspense> },
          { path: 'orders', element: <Suspense fallback={<PageLoader />}><OrdersPage /></Suspense> },
        ],
      },
      {
        element: <AdminRoute />,
        children: [
          {
            path: 'admin',
            element: <Suspense fallback={<PageLoader />}><AdminLayout /></Suspense>,
            children: [
              { index: true, element: <Suspense fallback={<PageLoader />}><AdminDashboardPage /></Suspense> },
              { path: 'products', element: <Suspense fallback={<PageLoader />}><AdminProductsPage /></Suspense> },
              { path: 'products/new', element: <Suspense fallback={<PageLoader />}><AdminProductFormPage /></Suspense> },
              { path: 'products/:id/edit', element: <Suspense fallback={<PageLoader />}><AdminProductFormPage /></Suspense> },
              { path: 'categories', element: <Suspense fallback={<PageLoader />}><AdminCategoriesPage /></Suspense> },
            ],
          },
        ],
      },
    ],
  },
])
