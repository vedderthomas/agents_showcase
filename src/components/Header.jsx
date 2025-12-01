import React from 'react';

const Header = () => {
  return (
    <header className="header">
      <div className="breadcrumbs">
        <span className="crumb">Dashboard</span>
        <span className="separator">/</span>
        <span className="crumb active">Werkvoorraad</span>
      </div>
      <div className="user-profile">
        <div className="avatar">TV</div>
        <div className="user-info">
          <span className="name">T. Vedder</span>
          <span className="role">Senior Behandelaar</span>
        </div>
      </div>
      <style>{`
        .header {
          height: 64px;
          background: white;
          border-bottom: 1px solid var(--border-color);
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 var(--spacing-xl);
          margin-left: 250px; /* Sidebar width */
        }
        .breadcrumbs {
          display: flex;
          align-items: center;
          gap: var(--spacing-sm);
          color: var(--text-secondary);
        }
        .crumb.active {
          color: var(--text-primary);
          font-weight: 500;
        }
        .user-profile {
          display: flex;
          align-items: center;
          gap: var(--spacing-md);
        }
        .avatar {
          width: 32px;
          height: 32px;
          background: var(--uwv-blue);
          color: white;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 0.8rem;
          font-weight: 600;
        }
        .user-info {
          display: flex;
          flex-direction: column;
          line-height: 1.2;
        }
        .name {
          font-weight: 500;
          font-size: 0.9rem;
        }
        .role {
          font-size: 0.8rem;
          color: var(--text-secondary);
        }
      `}</style>
    </header>
  );
};

export default Header;
