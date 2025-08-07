import React from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { LogOut, User, Plus, Home } from 'lucide-react'

const Navbar = () => {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  return (
    <nav className="bg-white border-b border-gray-200 shadow-sm sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="text-2xl font-bold text-blue-500 hover:text-blue-600 transition-colors">
            BlogApp
          </Link>
          
          {user && (
            <div className="flex items-center space-x-1 sm:space-x-4">
              <Link 
                to="/" 
                className="flex items-center gap-2 px-3 py-2 rounded-lg text-gray-600 hover:text-blue-500 hover:bg-gray-50 transition-all"
              >
                <Home size={20} />
                <span className="hidden sm:inline">Home</span>
              </Link>
              <Link 
                to="/create-post" 
                className="flex items-center gap-2 px-3 py-2 rounded-lg text-gray-600 hover:text-blue-500 hover:bg-gray-50 transition-all"
              >
                <Plus size={20} />
                <span className="hidden sm:inline">Create</span>
              </Link>
              <Link 
                to="/profile" 
                className="flex items-center gap-2 px-3 py-2 rounded-lg text-gray-600 hover:text-blue-500 hover:bg-gray-50 transition-all"
              >
                <User size={20} />
                <span className="hidden sm:inline">Profile</span>
              </Link>
              <button 
                onClick={handleLogout} 
                className="flex items-center gap-2 px-3 py-2 rounded-lg text-red-600 hover:text-red-700 hover:bg-red-50 transition-all"
              >
                <LogOut size={20} />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  )
}

export default Navbar
