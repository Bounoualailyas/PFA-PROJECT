import React from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';

const OperateurLayout = () => {
  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f8fafc' }}>
      <Navbar />
      <main style={{ padding: '2rem' }}>
        <Outlet />
      </main>
    </div>
  );
};

export default OperateurLayout;