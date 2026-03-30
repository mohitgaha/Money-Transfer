import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <nav className="bg-white shadow-lg">
      <div className="px-6 py-3 flex justify-between items-center">
        <h1 
          className="text-xl font-bold text-blue-600 cursor-pointer" 
          onClick={() => navigate('/dashboard')}
        >
          MoneyApp
        </h1>
        <div className="flex items-center gap-4">
          <span className="text-gray-700">Welcome, {user?.username || 'User'}</span>
          <button
            onClick={logout}
            className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600 transition-colors"
          >
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
}