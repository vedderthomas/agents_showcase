import React from 'react';
import Sidebar from './Sidebar';
import Header from './Header';

const Layout = ({ children }) => {
    return (
        <div className="layout">
            <Sidebar />
            <div className="main-content">
                <Header />
                <main className="page-content">
                    {children}
                </main>
            </div>
            <style>{`
        .layout {
          display: flex;
          min-height: 100vh;
          background: var(--bg-app);
        }
        .main-content {
          flex: 1;
          display: flex;
          flex-direction: column;
        }
        .page-content {
          margin-left: 250px; /* Sidebar width */
          padding: var(--spacing-xl);
          flex: 1;
        }
      `}</style>
        </div>
    );
};

export default Layout;
