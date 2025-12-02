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
                    background: var(--surface-color);
                    border-right: 1px solid var(--border-color);
                    padding: 24px;
                    display: flex;
                    flex-direction: column;
                    z-index: 10;
                }

                .sidebar-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin-bottom: 32px;
                    padding-bottom: 0;
                }

                .sidebar-header h2 {
                    color: var(--text-primary);
                    margin: 0;
                    font-size: 1.25rem;
                    font-weight: 700;
                    letter-spacing: -0.02em;
                }

                .badge {
                    background: var(--primary-soft);
                    color: var(--primary-color);
                    padding: 4px 10px;
                    border-radius: 20px;
                    font-size: 0.75rem;
                    font-weight: 700;
                }

                .case-item {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    padding: 16px;
                    border-radius: var(--radius-md);
                    cursor: pointer;
                    transition: all 0.2s ease;
                    margin-bottom: 8px;
                    border: 1px solid transparent;
                }

                .case-item:hover {
                    background: var(--surface-hover);
                    transform: translateX(4px);
                }

                .case-item.active {
                    background: white;
                    border-color: var(--border-color);
                    box-shadow: var(--shadow-md);
                }

                .case-avatar {
                    width: 40px;
                    height: 40px;
                    background: var(--primary-soft);
                    color: var(--primary-color);
                    border-radius: 12px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-weight: 700;
                    font-size: 1rem;
                    transition: all 0.3s;
                }
                
                .case-item.active .case-avatar {
                    background: var(--primary-color);
                    color: white;
                    box-shadow: 0 4px 12px rgba(0, 119, 255, 0.3);
                }

                .case-info {
                    display: flex;
                    flex-direction: column;
                    flex: 1;
                    gap: 4px;
                }

                .case-name {
                    font-weight: 600;
                    color: var(--text-primary);
                    font-size: 0.95rem;
                }

                .case-type {
                    font-size: 0.75rem;
                    color: var(--text-secondary);
                    font-weight: 500;
                }

                .status-dot {
                    width: 8px;
                    height: 8px;
                    border-radius: 50%;
                    margin-left: auto;
                    box-shadow: 0 0 0 2px white;
                }
                .status-dot.new { background: var(--primary-color); }
                .status-dot.in-progress { background: #f59e0b; }
                .status-dot.pending { background: #ef4444; }

                /* Main Content */
                .main-content {
                    padding: 0;
                    overflow-y: auto;
                    display: flex;
                    flex-direction: column;
                    height: 100vh;
                    background: linear-gradient(to bottom right, #f8fafc, #f1f5f9);
                }

                .dashboard-header-wrapper .header {
                    margin-left: 0 !important;
                    padding: 0 40px;
                    background: rgba(255, 255, 255, 0.8);
                    backdrop-filter: blur(12px);
                    border-bottom: 1px solid var(--border-color);
                    position: sticky;
                    top: 0;
                    z-index: 100;
                }
                
                .toolbar {
                    padding: 32px 40px 0 40px;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin-bottom: 24px;
                    flex-shrink: 0;
                }

                .toolbar-left h1 {
                    margin: 0;
                    font-size: 1.75rem;
                    color: var(--text-primary);
                    font-weight: 700;
                    letter-spacing: -0.03em;
                }

                .case-id {
                    color: var(--text-tertiary);
                    font-size: 0.9rem;
                    margin-top: 4px;
                    display: block;
                    font-family: 'JetBrains Mono', monospace;
                }

                .toolbar-right {
                    display: flex;
                    gap: 12px;
                }

                .btn-primary {
                    background: var(--primary-color);
                    color: white;
                    border: none;
                    padding: 10px 20px;
                    border-radius: var(--radius-full);
                    font-size: 0.9rem;
                    font-weight: 600;
                    cursor: pointer;
                    box-shadow: var(--shadow-glow);
                    transition: all 0.2s;
                    display: flex;
                    align-items: center;
                    gap: 8px;
                }

                .btn-primary:hover:not(.disabled) {
                    background: var(--primary-dark);
                    transform: translateY(-2px);
                    box-shadow: 0 4px 12px rgba(0, 119, 255, 0.4);
                }

                .btn-secondary {
                    background: white;
                    color: var(--text-primary);
                    border: 1px solid var(--border-color);
                    padding: 10px 20px;
                    border-radius: var(--radius-full);
                    font-size: 0.9rem;
                    font-weight: 600;
                    cursor: pointer;
                    transition: all 0.2s;
                }

                .btn-secondary:hover {
                    background: var(--surface-hover);
                    border-color: var(--border-hover);
                }

                .visualization-area {
                    flex: 1;
                    display: flex;
                    flex-direction: column;
                    padding: 0 40px 40px 40px;
                }

                .glass-panel {
                    background: rgba(255, 255, 255, 0.7);
                    backdrop-filter: blur(20px);
                    border: 1px solid white;
                    border-radius: 24px;
                    box-shadow: var(--shadow-xl);
                    padding: 32px;
                    flex: 1;
                    display: flex;
                    flex-direction: column;
                }

                .nav-tabs {
                    background: rgba(0, 0, 0, 0.03);
                    padding: 4px;
                    border-radius: 12px;
                    border: none;
                }

                .nav-tab {
                    border-radius: 8px;
                    padding: 8px 16px;
                }
                
                .nav-tab.active {
                    box-shadow: var(--shadow-sm);
                }

                .content-area {
                    flex: 1;
                    display: flex;
                    flex-direction: column;
                    min-height: 0;
                }

                .visualizer-section {
                    background: white;
                    border-radius: 20px;
                    border: 1px solid var(--border-color);
                    padding: 24px;
                    box-shadow: var(--shadow-sm);
                    margin-bottom: 32px;
                    min-height: 500px;
                }

                .panels-grid {
                    display: grid;
                    grid-template-columns: repeat(3, 1fr);
                    gap: 24px;
                    padding-bottom: 40px;
                    align-items: stretch;
                    min-height: 300px;
                }

                .scroll-content-wrapper {
                    flex-shrink: 0;
                    width: 100%;
                }

                .empty-state {
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                    height: 100%;
                    color: var(--text-tertiary);
                    font-size: 1.1rem;
                    font-weight: 500;
                    gap: 16px;
                }
            `}</style>
        </div>
    );
};

export default Dashboard;
