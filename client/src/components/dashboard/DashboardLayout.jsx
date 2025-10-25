import React from 'react';
import Sidebar from './Sidebar';

const DashboardLayout = ({ children, title = 'Dashboard' }) => {
  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Bar for Mobile/Context */}
        <header className="flex items-center justify-between p-4 bg-white shadow-md border-b border-gray-100 md:hidden">
          <h1 className="text-xl font-bold text-gray-800">{title}</h1>
          {/* Add a hamburger menu button here for mobile sidebar toggle if needed */}
        </header>
        
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-50">
          {children}
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;