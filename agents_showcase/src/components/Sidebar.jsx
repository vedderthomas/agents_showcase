import React from 'react';
import { useSimulation } from '../context/SimulationContext';

const Sidebar = () => {
  const { activeView, setActiveView, triggerRandomCase } = useSimulation();

  return (
    <aside className="sidebar">
      <div className="logo-container">
        <h2 className="logo">UWV<span className="logo-accent">Agent</span></h2>
      </div>
      <nav className="nav-menu">
        <button
          className={`nav-item ${activeView === 'dashboard' ? 'active' : ''}`}
          onClick={() => setActiveView('dashboard')}
        >
          <span className="icon">📊</span> Dashboard
        </button>
        <button
          className={`nav-item ${activeView === 'dossiers' ? 'active' : ''}`}
          onClick={() => setActiveView('dossiers')}
        >
          <span className="icon">📁</span> Dossiers
        </button>
        <button
          className={`nav-item ${activeView === 'analytics' ? 'active' : ''}`}
          onClick={() => setActiveView('analytics')}
        >
          <span className="icon">📈</span> Analytics
        </button>
      </nav>

      <div className="simulation-controls">
        <button className="btn-simulate" onClick={triggerRandomCase}>
          + New Case
        </button>
      </div>

      <style>{`
        .sidebar {
          width: 250px;
          background: white;
          border-right: 1px solid var(--border-color);
          height: 100vh;
          display: flex;
          flex-direction: column;
          position: fixed;
          left: 0;
          top: 0;
          z-index: 100;
        }
        .logo-container {
          padding: var(--spacing-lg);
          border-bottom: 1px solid var(--border-color);
        }
        .logo {
          color: var(--uwv-blue);
          margin: 0;
        }
        .logo-accent {
          color: var(--text-primary);
          font-weight: 400;
        }
        .nav-menu {
          padding: var(--spacing-md);
          display: flex;
          flex-direction: column;
          gap: var(--spacing-xs);
          flex: 1;
        }
        .nav-item {
          display: flex;
          align-items: center;
          gap: var(--spacing-md);
          padding: var(--spacing-md);
          color: var(--text-secondary);
          text-decoration: none;
          border-radius: var(--radius-md);
          transition: all 0.2s;
          background: none;
          border: none;
          width: 100%;
          text-align: left;
          font-size: 1rem;
        }
        .nav-item:hover, .nav-item.active {
          background: var(--uwv-blue-light);
          color: var(--uwv-blue);
        }
        .icon {
          font-size: 1.2rem;
        }
        .simulation-controls {
          padding: var(--spacing-md);
          border-top: 1px solid var(--border-color);
        }
        .btn-simulate {
          width: 100%;
          padding: var(--spacing-md);
          background: var(--text-primary);
          color: white;
          border: none;
          border-radius: var(--radius-md);
          cursor: pointer;
          font-weight: 600;
          transition: opacity 0.2s;
        }
        .btn-simulate:hover {
          opacity: 0.9;
        }
      `}</style>
    </aside>
  );
};

export default Sidebar;
