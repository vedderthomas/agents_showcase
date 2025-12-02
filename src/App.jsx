import React, { useState } from 'react';
import Layout from './components/Layout';
import './styles/ModernTheme.css';
import Dashboard from './components/Dashboard';
import AnalyticsView from './components/AnalyticsView';
import GovernmentIntake from './components/GovernmentIntake';
import { SimulationProvider, useSimulation } from './context/SimulationContext';

const MainContent = () => {
  const { activeView } = useSimulation();

  if (activeView === 'dashboard') {
    return <Dashboard />;
  }

  return (
    <Layout>
      {activeView === 'analytics' && <AnalyticsView />}
      {activeView === 'dossiers' && <div style={{ padding: 20 }}><h2>Dossiers View (Placeholder)</h2><p>Overview of all active dossiers.</p></div>}
    </Layout>
  );
};

function App() {
  const [prototypeMode, setPrototypeMode] = useState('uwv'); // 'uwv' or 'gov'

  return (
    <SimulationProvider>
      {prototypeMode === 'uwv' ? (
        <MainContent />
      ) : (
        <GovernmentIntake onSwitchToDashboard={() => setPrototypeMode('uwv')} />
      )}

      <button
        className="prototype-switcher"
        onClick={() => setPrototypeMode(prev => prev === 'uwv' ? 'gov' : 'uwv')}
      >
        Switch to {prototypeMode === 'uwv' ? 'Gov Intake' : 'UWV Agent'}
      </button>

      <style>{`
        .prototype-switcher {
          position: fixed;
          bottom: 20px;
          left: 20px;
          z-index: 9999;
          background: #333;
          color: white;
          border: none;
          padding: 10px 20px;
          border-radius: 30px;
          cursor: pointer;
          font-weight: 600;
          box-shadow: 0 4px 12px rgba(0,0,0,0.2);
          transition: transform 0.2s;
        }
        .prototype-switcher:hover {
          transform: scale(1.05);
        }
      `}</style>
    </SimulationProvider>
  );
}

export default App;
