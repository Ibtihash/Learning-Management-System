import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { UserCircleIcon, BellIcon, ChevronDownIcon } from '@heroicons/react/24/outline'; 

const Navbar = () => {
    const { isAuthenticated, user, logout } = useAuth();
    const [open, setOpen] = useState(false);

    const getLinkClassName = ({ isActive }) => 
      `px-3 py-2 rounded-md text-sm font-medium transition-colors duration-200 ${
        isActive 
          ? 'text-blue-600 bg-blue-50' 
          : 'text-gray-600 hover:text-blue-600 hover:bg-gray-50'
      }`;

    return (
      <nav className="bg-white shadow-lg sticky top-0 z-40 border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-8">
              <Link
                to="/"
                className="text-3xl font-extrabold text-blue-700 hover:text-blue-900 transition-colors"
              >
                LMS
              </Link>
              <div className="hidden md:flex items-center space-x-1">
                <NavLink to="/home" className={getLinkClassName}>
                  Home
                </NavLink>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              {isAuthenticated && user ? (
                <>
                  <button
                    className="relative p-2 rounded-full hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
                  >
                    <BellIcon className="h-6 w-6 text-gray-500" />
                    <span className="absolute -top-1 -right-1 inline-flex items-center justify-center px-2 py-0.5 text-xs font-bold leading-none text-white bg-red-500 rounded-full min-w-[1.25rem] transform translate-x-1/2 -translate-y-1/2">
                      2
                    </span>
                  </button>
                  <div className="relative">
                    <button
                      onClick={() => setOpen((s) => !s)}
                      className="flex items-center gap-x-2 p-1 rounded-lg hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
                      aria-haspopup="true"
                      aria-expanded={open}
                    >
                      <UserCircleIcon className="h-8 w-8 text-blue-500" />
                      <div className="hidden sm:flex flex-col text-left">
                        <span className="text-sm font-medium text-gray-800">{user.name}</span>
                        <span className="text-xs text-gray-500">{user.role}</span>
                      </div>
                      <ChevronDownIcon className={`h-4 w-4 text-gray-400 transform transition-transform ${open ? 'rotate-180' : ''}`} />
                    </button>
                    {open && (
                      <div className="absolute right-0 mt-2 w-48 bg-white border border-gray-200 rounded-lg shadow-xl py-1 z-50 origin-top-right animate-fade-in">
                        <Link
                          to={`/${user.role}/dashboard`}
                          onClick={() => setOpen(false)}
                          className="block px-4 py-2 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors"
                        >
                          Dashboard
                        </Link>
                        <Link
                          to="/profile"
                          onClick={() => setOpen(false)}
                          className="block px-4 py-2 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors"
                        >
                          Profile
                        </Link>
                        <div className="border-t my-1" />
                        {/* LOGOUT BUTTON - Always available in the dropdown for logged-in users */}
                        <button
                          onClick={() => {
                            logout();
                            setOpen(false);
                          }}
                          className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                        >
                          Logout
                        </button>
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <div className="hidden sm:flex items-center gap-x-2">
                  <NavLink
                    to="/login"
                    className="px-4 py-2 rounded-lg text-sm font-medium text-blue-600 hover:bg-blue-50 transition-colors"
                  >
                    Login
                  </NavLink>
                  <NavLink
                    to="/signup"
                    className="px-4 py-2 rounded-lg text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 shadow-md transition-colors"
                  >
                    Sign Up
                  </NavLink>
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>
    );
};
export default Navbar;