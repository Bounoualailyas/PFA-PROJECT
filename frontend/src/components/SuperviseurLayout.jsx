import React from 'react';
import { Outlet } from 'react-router-dom';
import SuperviseurNavbar from './SuperviseurNavbar';

const SuperviseurLayout = () => {
  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: '#f8fafc',
      }}
    >
      <SuperviseurNavbar />

      <main style={{ padding: '2rem' }}>
        <Outlet />
      </main>
    </div>
  );
};

export default SuperviseurLayout;