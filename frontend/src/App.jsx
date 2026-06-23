import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Suspense, lazy } from 'react';
import { ToastContainer } from 'react-toastify';
import Navbar       from './components/common/Navbar';
import Footer       from './components/common/Footer';
import Loader       from './components/common/Loader';
import PrivateRoute from './components/common/PrivateRoute';
import AdminRoute   from './components/common/AdminRoute';

// Lazy-loaded pages
const Home             = lazy(() => import('./pages/Home'));
const ProductList      = lazy(() => import('./pages/ProductList'));
const ProductDetail    = lazy(() => import('./pages/ProductDetail'));
const Cart             = lazy(() => import('./pages/Cart'));
const Checkout         = lazy(() => import('./pages/Checkout'));
const OrderSuccess     = lazy(() => import('./pages/OrderSuccess'));
const Login            = lazy(() => import('./pages/Login'));
const Register         = lazy(() => import('./pages/Register'));
const Profile          = lazy(() => import('./pages/Profile'));
const OrderHistory     = lazy(() => import('./pages/OrderHistory'));
const Dashboard        = lazy(() => import('./pages/admin/Dashboard'));
const ProductMgmt      = lazy(() => import('./pages/admin/ProductManagement'));
const OrderMgmt        = lazy(() => import('./pages/admin/OrderManagement'));
const UserMgmt         = lazy(() => import('./pages/admin/UserManagement'));

export default function App() {
  return (
    <BrowserRouter>
      <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
        <Navbar />
        <main style={{ flex: 1 }}>
          <Suspense fallback={<Loader />}>
            <Routes>
              {/* Public */}
              <Route path="/"             element={<Home />} />
              <Route path="/products"     element={<ProductList />} />
              <Route path="/products/:id" element={<ProductDetail />} />
              <Route path="/login"        element={<Login />} />
              <Route path="/register"     element={<Register />} />

              {/* Protected — Customer */}
              <Route element={<PrivateRoute />}>
                <Route path="/cart"          element={<Cart />} />
                <Route path="/checkout"      element={<Checkout />} />
                <Route path="/order-success/:id" element={<OrderSuccess />} />
                <Route path="/profile"       element={<Profile />} />
                <Route path="/orders"        element={<OrderHistory />} />
              </Route>

              {/* Protected — Admin */}
              <Route element={<AdminRoute />}>
                <Route path="/admin"              element={<Dashboard />} />
                <Route path="/admin/products"     element={<ProductMgmt />} />
                <Route path="/admin/orders"       element={<OrderMgmt />} />
                <Route path="/admin/users"        element={<UserMgmt />} />
              </Route>
            </Routes>
          </Suspense>
        </main>
        <Footer />
      </div>

      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        closeOnClick
        pauseOnHover
        theme="dark"
      />
    </BrowserRouter>
  );
}
