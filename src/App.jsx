// src/App.jsx
import React, { useContext } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'

import Home from './Pages/Customers/Home'
import Collection from './Pages/Customers/Collection'
import About from './Pages/Customers/About'
import Contact from './Pages/Customers/Contact'
import Product from './Pages/Customers/Product'
import Cart from './Pages/Customers/Cart'
import Login from './Pages/Customers/Login'
import PlaceOrder from './Pages/Customers/PlaceOrder'
import Orders from './Pages/Customers/Orders'
import Admin from './Pages/Admin/Dashboard'
import AdminLogin from './Pages/Admin/Login'
import Navbar from './Components/Navbar'
import Footer from './Components/Footer'
import { NotifyContainer } from './Components/Notify'
import { ShopContext } from './Context/ShopContext'
import AddressBook from './Pages/Customers/AddressBook'

const ProtectedAdminRoute = ({ children }) => {
  const { user } = useContext(ShopContext)
  if (!user) return <Navigate to="/admin-login" replace />
  return children
}

const App = () => {
  return (
    <>
      <NotifyContainer />

      <Routes>
        <Route path='/admin-login' element={<AdminLogin />} />
        <Route path='/admin' element={
          <ProtectedAdminRoute>
            <Admin />
          </ProtectedAdminRoute>
        } />

        <Route path='/*' element={
          <div className='px-4 sm:px-[5vw] md:px-[7vw] lg:px-[9vw]'>
            <Navbar />
            <Routes>
              <Route path='/' element={<Home />} />
              <Route path='/collection' element={<Collection />} />
              <Route path='/about' element={<About />} />
              <Route path='/contact' element={<Contact />} />
              <Route path='/product/:productID' element={<Product />} />
              <Route path='/cart' element={<Cart />} />
              <Route path='/login' element={<Login />} />
              <Route path='/place-order' element={<PlaceOrder />} />
              <Route path='/orders' element={<Orders />} />
              <Route path='/address-book' element={<AddressBook />} />
            </Routes>
            <Footer />
          </div>
        } />
      </Routes>
    </>
  )
}

export default App