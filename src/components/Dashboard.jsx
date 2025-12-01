import React, { useState } from 'react';
import OrchestratorVisualizer from './OrchestratorVisualizer';
import { DossierPanel, SynthesisPanel, ActionPanel } from './AgentPanels';
import RegelRechtView from './RegelRechtView';
import { useSimulation } from '../hooks/useSimulation';
import { mockCases } from '../data/mockCases';
import Header from './Header';
import ProcessComparison from './ProcessComparison';

const Dashboard = () => {
    // ... existing state ...
    const [activeCaseId, setActiveCaseId] = useState(mockCases[0]?.id);
    const [activeTab, setActiveTab] = useState('orchestrator');

    console.log('Dashboard render, activeTab:', activeTab);

    const activeCase = mockCases.find(c => c.id === activeCaseId);

    const {
        simulationStatus,
        activeAgents,
        agentStates,
        logs,
        startSimulation,
        approveAction,
        resetSimulation
    } = useSimulation(activeCase);

    return (
        <div className="dashboard-container">
            <div className="sidebar">
                <div className="sidebar-header">
                    <h2>Dossiers</h2>
                    <span className="badge">{mockCases.length} Actief</span>
                </div>
                <div className="case-list">
                    {mockCases.map(c => (
                        <div
                            key={c.id}
                            className={`case-item ${activeCase?.id === c.id ? 'active' : ''}`}
                            onClick={() => setActiveCaseId(c.id)}
                        >
                            <div className="case-avatar">{c.applicantName?.charAt(0) || 'U'}</div>
                            <div className="case-info">
                                <span className="case-name">{c.applicantName || c.id}</span>
                                <span className="case-type">{c.type}</span>
                            </div>
                            <span className={`status-dot ${c.status.toLowerCase().replace(' ', '-')}`}></span>
                        </div>
                    ))}
                </div>
            </div>

            <div className="main-content">
                <div className="dashboard-header-wrapper">
                    <Header />
                </div>
                <div className="toolbar">
                    <div className="toolbar-left">
                        <h1>{activeCase ? `${activeCase.type} - ${activeCase.applicantName}` : 'Selecteer een dossier'}</h1>
                        <span className="case-id">#{activeCase ? activeCase.id : '---'}</span>
                    </div>
                    <div className="toolbar-right">
                        <button
                            className={`btn-primary ${simulationStatus === 'running' ? 'disabled' : ''}`}
                            onClick={() => startSimulation(activeCase?.type)}
                            disabled={simulationStatus === 'running' || !activeCase}
                        >
                            {simulationStatus === 'running' ? 'Behandelen...' : 'Start Agent Workflow'}
                        </button>
                        <button className="btn-secondary" onClick={resetSimulation}>Reset</button>
                    </div>
                </div>

                <div className="visualization-area">
                    <div className="glass-panel">
                        {activeCase ? (
                            <>
                                <div className="nav-tabs">
                                    <button
                                        className={`nav-tab ${activeTab === 'orchestrator' ? 'active' : ''}`}
                                        onClick={() => setActiveTab('orchestrator')}
                                    >
                                        🤖 Orchestrator View
                                    </button>
                                    <button
                                        className={`nav-tab ${activeTab === 'comparison' ? 'active' : ''}`}
                                        onClick={() => setActiveTab('comparison')}
                                    >
                                        ⚡ Process Comparison
                                    </button>
                                </div>

                                <div className="content-area">
                                    {activeTab === 'orchestrator' && (
                                        <div className="animate-fadeIn scroll-content-wrapper">
                                            <div className="visualizer-section">
                                                <OrchestratorVisualizer
                                                    status={simulationStatus}
                                                    activeAgents={activeAgents}
                                                    logs={logs}
                                                    caseType={activeCase.type}
                                                    agentStates={agentStates}
                                                />
                                            </div>

                                            <div className="panels-grid">
                                                <DossierPanel
                                                    caseData={agentStates.DossierAnalyst?.data || agentStates.MedicalAgent?.data || agentStates.SentimentAgent?.data}
                                                    active={!!(agentStates.DossierAnalyst?.data || agentStates.MedicalAgent?.data || agentStates.SentimentAgent?.data) || activeAgents.includes('DossierAnalyst') || activeAgents.includes('MedicalAgent') || activeAgents.includes('SentimentAgent')}
                                                />
                                                <SynthesisPanel
                                                    caseData={agentStates.LawDoctor?.data || agentStates.LaborExpert?.data || agentStates.LegalAgent?.data}
                                                    active={!!(agentStates.LawDoctor?.data || agentStates.LaborExpert?.data || agentStates.LegalAgent?.data) || activeAgents.includes('LawDoctor') || activeAgents.includes('LaborExpert') || activeAgents.includes('LegalAgent')}
                                                />
                                                <ActionPanel
                                                    caseData={agentStates.Communicator?.data}
                                                    active={!!agentStates.Communicator?.data || activeAgents.includes('Communicator')}
                                                    onApprove={approveAction}
                                                    status={simulationStatus === 'IN_REVIEW' ? 'REVIEW' : agentStates.Communicator?.status}
                                                />
                                            </div>
                                        </div>
                                    )}

                                    {activeTab === 'comparison' && (
                                        <ProcessComparison activeCase={activeCase} />
                                    )}
                                </div>
                            </>
                        ) : (
                            <div className="empty-state">Selecteer een casus om te beginnen</div>
                        )}
                    </div>
                </div>
            </div>

            <style>{`
                /* Inherit variables from ModernTheme.css */
                
                .dashboard-container {
                    display: grid;
                    grid-template-columns: 280px 1fr;
                    height: 100vh;
                    overflow: hidden;
                    background: var(--bg-color);
                }

                /* Sidebar */
                .sidebar {
                    background: white;
                    border-right: 1px solid var(--border-color);
                    padding: 24px;
                    display: flex;
                    flex-direction: column;
                }

                .sidebar-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin-bottom: 24px;
                }

                .sidebar-header h2 {
                    color: var(--primary-color);
                    margin: 0;
                    font-size: 1.5rem;
                }

                .badge {
                    background: #e6f2ff;
                    color: var(--primary-color);
                    padding: 4px 12px;
                    border-radius: 12px;
                    font-size: 0.85rem;
                    font-weight: 600;
                }

                .case-item {
                    display: flex;
                    align-items: center;
                    gap: 16px;
                    padding: 16px;
                    border-radius: 12px;
                    cursor: pointer;
                    transition: all 0.2s;
                    margin-bottom: 8px;
                    border: 1px solid transparent;
                }

                .case-item:hover {
                    background: var(--bg-color);
                }

                .case-item.active {
                    background: #e6f2ff;
                    border-color: var(--primary-color);
                }

                .case-avatar {
                    width: 40px;
                    height: 40px;
                    background: var(--primary-color);
                    color: white;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-weight: bold;
                    font-size: 1.2rem;
                }

                .case-info {
                    display: flex;
                    flex-direction: column;
                    flex: 1;
                }

                .case-name {
                    font-weight: 600;
                    color: var(--text-primary);
                }

                .case-type {
                    font-size: 0.85rem;
                    color: var(--text-secondary);
                }

                .status-dot {
                    width: 8px;
                    height: 8px;
                    border-radius: 50%;
                    margin-left: auto;
                }
                .status-dot.new { background: #3b82f6; }
                .status-dot.in-progress { background: #f59e0b; }
                .status-dot.pending { background: #ef4444; }

                /* Main Content */
                .main-content {
                    padding: 0; /* Remove padding as Header is now full width */
                    overflow-y: auto; /* Scroll the whole page */
                    display: flex;
                    flex-direction: column;
                    height: 100vh; /* Full viewport height */
                }

                .dashboard-header-wrapper .header {
                    margin-left: 0 !important; /* Override default header margin */
                    padding: 0 32px;
                }
                
                .toolbar {
                    padding: 32px 32px 0 32px; /* Add padding back to toolbar */
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin-bottom: 24px;
                    flex-shrink: 0;
                }



                .toolbar-left h1 {
                    margin: 0;
                    font-size: 1.8rem;
                    color: var(--text-primary);
                }

                .case-id {
                    color: var(--text-secondary);
                    font-size: 0.9rem;
                    margin-top: 4px;
                    display: block;
                }

                .toolbar-right {
                    display: flex;
                    gap: 12px;
                }

                .btn-primary {
                    background: var(--primary-color);
                    color: white;
                    border: none;
                    padding: 12px 24px;
                    border-radius: 8px;
                    font-weight: 600;
                    cursor: pointer;
                    box-shadow: var(--shadow-sm);
                    transition: all 0.2s;
                }

                .btn-primary:hover:not(.disabled) {
                    background: var(--primary-dark);
                    transform: translateY(-1px);
                    box-shadow: var(--shadow-md);
                }

                .btn-primary.disabled {
                    background: #ccc;
                    cursor: not-allowed;
                    transform: none;
                    box-shadow: none;
                }

                .btn-secondary {
                    background: white;
                    color: var(--text-primary);
                    border: 1px solid var(--border-color);
                    padding: 12px 24px;
                    border-radius: 8px;
                    font-weight: 600;
                    cursor: pointer;
                    transition: all 0.2s;
                }

                .btn-secondary:hover {
                    background: var(--bg-color);
                }

                .visualization-area {
                    flex: 1;
                    display: flex;
                    flex-direction: column;
                    padding: 0 32px 32px 32px; /* Add padding here */
                }

                .glass-panel {
                    background: rgba(255, 255, 255, 0.8);
                    backdrop-filter: blur(10px);
                    border-radius: 20px;
                    border: 1px solid white;
                    box-shadow: var(--shadow-md);
                    padding: 24px;
                    flex: 1;
                    display: flex;
                    flex-direction: column;
                }

                .nav-tabs {
                    display: flex;
                    gap: 12px;
                    margin-bottom: 24px;
                    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
                    padding-bottom: 12px;
                    overflow-x: auto;
                    white-space: nowrap;
                    scrollbar-width: none; /* Firefox */
                }
                .nav-tabs::-webkit-scrollbar {
                    display: none; /* Chrome/Safari */
                }

                .nav-tab {
                    background: transparent;
                    border: none;
                    padding: 8px 16px;
                    border-radius: 8px;
                    color: var(--text-secondary);
                    font-weight: 600;
                    cursor: pointer;
                    transition: all 0.2s;
                    white-space: nowrap;
                }

                .nav-tab:hover {
                    background: rgba(0, 0, 0, 0.05);
                    color: var(--primary-color);
                }

                .nav-tab.active {
                    background: #e6f2ff;
                    color: var(--primary-color);
                }

                .content-area {
                    flex: 1;
                    display: flex;
                    flex-direction: column;
                    min-height: 0;
                    /* Removed internal scrolling */
                }

                .visualizer-section {
                    background: white;
                    border-radius: 20px;
                    border: 1px solid var(--border-color);
                    padding: 24px;
                    box-shadow: var(--shadow-sm);
                    margin-bottom: 32px;
                    min-height: 550px;
                }

                .panels-grid {
                    display: grid;
                    grid-template-columns: repeat(3, 1fr);
                    gap: 16px;
                    padding-bottom: 100px; /* Extra space at bottom */
                    align-items: stretch;
                    min-height: 300px; /* Ensure it takes space */
                }

                .scroll-content-wrapper {
                    flex-shrink: 0;
                    width: 100%;
                }

                .empty-state {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    height: 100%;
                    color: var(--text-secondary);
                    font-size: 1.2rem;
                }
            `}</style>
        </div>
    );
};

export default Dashboard;
