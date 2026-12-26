
import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAppContext } from '../../context/AppContext';
import { APP_TITLE } from '../../constants';
import { User, LogOut, Shield, HelpCircle } from 'lucide-react';

const Header: React.FC = () => {
  const { user, logout } = useAppContext();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
    setIsMenuOpen(false);
  };

  return (
    <header className="bg-white dark:bg-gray-800 shadow-md">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center">
            <NavLink to="/" className="text-2xl font-bold text-primary-600 dark:text-primary-400">
              {APP_TITLE}
            </NavLink>
          </div>
          <div className="flex items-center space-x-4">
            {user && (
              <>
                <NavLink 
                  to="/instructions" 
                  className="hidden sm:flex items-center text-gray-600 dark:text-gray-300 hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
                  title="Instructions"
                >
                  <HelpCircle className="w-5 h-5 mr-1" />
                  Help
                </NavLink>
                {user.type === 'admin' && (
                  <NavLink to="/admin" className="hidden sm:flex items-center text-gray-600 dark:text-gray-300 hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
                    <Shield className="w-5 h-5 mr-1" />
                    Admin
                  </NavLink>
                )}
                <div className="relative">
                  <button
                    onClick={() => setIsMenuOpen(!isMenuOpen)}
                    className="flex items-center space-x-2 p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                  >
                    <User className="w-6 h-6 text-gray-700 dark:text-gray-200" />
                    <span className="hidden sm:inline text-gray-700 dark:text-gray-200 font-medium">{user.name}</span>
                  </button>
                  {isMenuOpen && (
                    <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-md shadow-lg py-1 ring-1 ring-black ring-opacity-5 z-50">
                      <div className="px-4 py-2 border-b dark:border-gray-700">
                        <p className="text-sm text-gray-700 dark:text-gray-300">Signed in as</p>
                        <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{user.name}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{user.email}</p>
                        <p className="text-xs text-primary-600 dark:text-primary-400 capitalize">{user.type} User</p>
                      </div>
                      <button
                        onClick={() => { navigate('/profile'); setIsMenuOpen(false); }}
                        className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center"
                      >
                        <User className="w-4 h-4 mr-2" />
                        My Profile
                      </button>
                      <button
                        onClick={handleLogout}
                        className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center"
                      >
                        <LogOut className="w-4 h-4 mr-2" />
                        Logout
                      </button>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
