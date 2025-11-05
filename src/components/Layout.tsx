
import React from 'react';
import Navigation from './Navigation';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout = ({ children }: LayoutProps) => {
  return (
    <div className="page-container">
      <Navigation />
      <main className="animate-fade-in">
        {children}
      </main>
    </div>
  );
};

export default Layout;
