import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import TopHeader from './TopHeader';

export default function AppLayout() {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  return (
    <div className="app-container">
      {/* Sidebar for desktop and mobile drawer */}
      <div className={`sidebar-wrapper ${mobileSidebarOpen ? 'mobile-open' : ''}`}>
        <Sidebar onClose={() => setMobileSidebarOpen(false)} />
      </div>

      {/* Backdrop for mobile drawer */}
      {mobileSidebarOpen && (
        <div
          className="sidebar-backdrop"
          onClick={() => setMobileSidebarOpen(false)}
        />
      )}

      {/* Main Workspace */}
      <div className="main-workspace">
        <TopHeader onToggleSidebar={() => setMobileSidebarOpen(!mobileSidebarOpen)} />
        <div className="scroll-area">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
