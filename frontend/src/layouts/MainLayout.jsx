import React from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from '../components/navbar/Navbar';
import Sidebar from '../components/sidebar/Sidebar';
import './MainLayout.css';

const MainLayout = () => {
  return (
    <div className="main-layout">
      <div className="main-layout-body">
        <Sidebar />
        <div className="main-layout-content">
          <Navbar />
          <main className="main-layout-outlet">
            <div className="container-fluid py-4">
              <Outlet />
            </div>
          </main>
        </div>
      </div>
    </div>
  );
};

export default MainLayout;
