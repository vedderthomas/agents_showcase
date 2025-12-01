import React, { useState, useEffect, useRef } from 'react';

const OrchestratorVisualizer = ({ status, activeAgents, logs, caseType, agentStates }) => {
  const [selectedAgent, setSelectedAgent] = useState(null);
  const logsContainerRef = useRef(null);

  // Auto-scroll logs
  useEffect(() => {
    if (logsContainerRef.current) {
      logsContainerRef.current.scrollTop = logsContainerRef.current.scrollHeight;
    }
  }, [logs]);

  // Define positions (percentage based)
  const positions = [
    { x: 20, y: 25, id: 'DossierAnalyst', icon: '📄', label: 'Dossier Analyst' },
    { x: 80, y: 25, id: 'LawDoctor', icon: '⚖️', label: 'Law Doctor' },
    { x: 20, y: 75, id: 'SystemSpecialist', icon: '💾', label: 'System Specialist' },
    { x: 80, y: 75, id: 'Communicator', icon: '💬', label: 'Communicator' }
  ];

  const orchestratorPos = { x: 50, y: 50 };

  const getAgentStatus = (agentId) => {
    if (activeAgents.includes(agentId)) return 'active';
    if (agentStates[agentId]?.status === 'completed') return 'completed';
    return 'idle';
  };

  const getAgentResult = (agentId) => {
    const data = agentStates[agentId]?.data;
    if (!data) return null;

    if (agentId === 'DossierAnalyst') return data.missingDocs ? "Missing Doc Flagged" : "Documents Complete";
    if (agentId === 'LawDoctor') return data.complianceIssue ? "Gap Found" : "Compliant";
    if (agentId === 'SystemSpecialist') return "History Verified";
    if (agentId === 'Communicator') return "Draft Ready";
    return null;
  };

  return (
    <div className="visualizer-container">
      <div className="visualizer-graph">
        {/* Connections (SVG Layer) */}
        <svg className="connections-layer">
          {positions.map((pos, i) => (
            <line
              key={i}
              x1={`${orchestratorPos.x}%`}
              y1={`${orchestratorPos.y}%`}
              x2={`${pos.x}%`}
              y2={`${pos.y}%`}
              className={`connection-line ${getAgentStatus(pos.id) !== 'idle' ? 'active' : ''}`}
            />
          ))}
        </svg>

        {/* Orchestrator Node (Center) */}
        <div
          className={`node orchestrator ${status === 'RUNNING' ? 'pulsing' : ''}`}
          style={{ left: `${orchestratorPos.x}%`, top: `${orchestratorPos.y}%` }}
        >
          <div className="node-icon">🤖</div>
          <div className="node-label">Orchestrator</div>
          {status === 'REVIEW' && <div className="status-badge review">REVIEW</div>}
        </div>

        {/* Agent Nodes */}
        {positions.map((pos) => {
          const status = getAgentStatus(pos.id);
          const result = getAgentResult(pos.id);

          return (
            <div
              key={pos.id}
              className={`node agent ${status}`}
              style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
              onClick={() => setSelectedAgent(pos.id)}
            >
              <div className="node-icon">{pos.icon}</div>
              <div className="node-label">{pos.label}</div>

              {/* Status Badge */}
              {status === 'active' && <div className="status-badge working">⚙️</div>}
              {status === 'completed' && <div className="status-badge done">✅</div>}

              {/* Result Bubble */}
              {result && (
                <div className="result-bubble">
                  {result}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Logs Panel (Right Side) */}
      <div className="logs-panel">
        <h3>System Logs</h3>
        <div className="logs-list" ref={logsContainerRef}>
          {logs.map((log, i) => (
            <div key={i} className="log-entry">
              <span className="log-time">{log.timestamp}</span>
              <span className={`log-source ${log.source.toLowerCase()}`}>[{log.source}]</span>
              <span className="log-message">{log.message}</span>
            </div>
          ))}
        </div>
      </div>

      <style>{`
                .visualizer-container {
                    display: grid;
                    grid-template-columns: 2fr 1fr;
                    gap: var(--spacing-lg);
                    height: 100%;
                    min-height: 550px;
                }

                .visualizer-graph {
                    position: relative;
                    background: #f8f9fa;
                    border-radius: var(--radius-md);
                    border: 1px solid #eee;
                    overflow: hidden; /* Contain everything */
                }

                .connections-layer {
                    position: absolute;
                    top: 0;
                    left: 0;
                    width: 100%;
                    height: 100%;
                    z-index: 0; /* Behind nodes */
                    pointer-events: none;
                }

                .connection-line {
                    stroke: #e0e0e0;
                    stroke-width: 2;
                    transition: all 0.5s;
                }

                .connection-line.active {
                    stroke: var(--uwv-blue);
                    stroke-dasharray: 10;
                    animation: dash 1s linear infinite;
                }

                @keyframes dash {
                    to { stroke-dashoffset: -20; }
                }

                .node {
                    position: absolute;
                    transform: translate(-50%, -50%);
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    cursor: pointer;
                    z-index: 1; /* Above lines */
                    transition: all 0.3s;
                }

                .node:hover {
                    transform: translate(-50%, -50%) scale(1.05);
                }

                .node-icon {
                    width: 60px;
                    height: 60px;
                    background: white;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 2rem;
                    box-shadow: 0 4px 12px rgba(0,0,0,0.1);
                    border: 2px solid white;
                    z-index: 2;
                }

                .node.orchestrator .node-icon {
                    width: 80px;
                    height: 80px;
                    font-size: 2.5rem;
                    border: 3px solid var(--uwv-blue);
                    box-shadow: 0 0 20px rgba(0, 119, 255, 0.2);
                }

                .node.pulsing .node-icon {
                    animation: pulse 2s infinite;
                }

                @keyframes pulse {
                    0% { box-shadow: 0 0 0 0 rgba(0, 119, 255, 0.4); }
                    70% { box-shadow: 0 0 0 20px rgba(0, 119, 255, 0); }
                    100% { box-shadow: 0 0 0 0 rgba(0, 119, 255, 0); }
                }

                .node-label {
                    margin-top: 8px;
                    background: white;
                    padding: 4px 12px;
                    border-radius: 12px;
                    font-size: 0.85rem;
                    font-weight: 600;
                    box-shadow: 0 2px 4px rgba(0,0,0,0.05);
                    white-space: nowrap;
                    z-index: 2;
                }

                .status-badge {
                    position: absolute;
                    top: -5px;
                    right: -5px;
                    width: 24px;
                    height: 24px;
                    background: white;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 0.8rem;
                    box-shadow: 0 2px 4px rgba(0,0,0,0.1);
                    z-index: 3;
                }

                .status-badge.review {
                    width: auto;
                    padding: 4px 8px;
                    border-radius: 12px;
                    background: var(--uwv-blue);
                    color: white;
                    font-size: 0.7rem;
                    font-weight: 700;
                    top: auto;
                    bottom: -15px;
                    right: 50%;
                    transform: translateX(50%);
                }

                .result-bubble {
                    position: absolute;
                    bottom: -50px; /* Position below label */
                    left: 50%;
                    transform: translateX(-50%);
                    background: white;
                    border: 2px solid var(--uwv-blue);
                    color: var(--uwv-blue);
                    padding: 6px 12px;
                    border-radius: 12px;
                    font-size: 0.75rem;
                    font-weight: 600;
                    white-space: normal; /* Allow wrapping */
                    text-align: center;
                    box-shadow: 0 4px 8px rgba(0,0,0,0.1);
                    z-index: 4; /* Top most */
                    min-width: 100px;
                    max-width: 140px;
                    line-height: 1.2;
                }

                /* Result Bubble Arrow */
                .result-bubble::after {
                    content: '';
                    position: absolute;
                    top: -6px;
                    left: 50%;
                    transform: translateX(-50%);
                    border-width: 0 6px 6px;
                    border-style: solid;
                    border-color: transparent transparent var(--uwv-blue) transparent;
                }

                /* Logs Panel */
                .logs-panel {
                    display: flex;
                    flex-direction: column;
                    border-left: 1px solid var(--border-color);
                    padding-left: var(--spacing-lg);
                    height: 100%;
                    overflow: hidden;
                }

                .logs-panel h3 {
                    margin: 0 0 var(--spacing-md) 0;
                    color: var(--uwv-blue);
                    font-size: 1.1rem;
                }

                .logs-list {
                    flex: 1;
                    overflow-y: auto;
                    font-family: 'Courier New', monospace;
                    font-size: 0.85rem;
                    background: #f8f9fa;
                    padding: var(--spacing-sm);
                    border-radius: var(--radius-sm);
                    border: 1px solid #eee;
                    max-height: 500px; /* Constrain height */
                    scrollbar-width: thin;
                    scrollbar-color: rgba(0, 0, 0, 0.1) transparent;
                }

                .logs-list::-webkit-scrollbar {
                    width: 6px;
                }
                .logs-list::-webkit-scrollbar-track {
                    background: transparent;
                }
                .logs-list::-webkit-scrollbar-thumb {
                    background: rgba(0, 0, 0, 0.1);
                    border-radius: 3px;
                }
                .logs-list::-webkit-scrollbar-thumb:hover {
                    background: rgba(0, 0, 0, 0.2);
                }

                .log-entry {
                    margin-bottom: 8px;
                    line-height: 1.4;
                    display: flex;
                    gap: 8px;
                }

                .log-time {
                    color: #999;
                    font-size: 0.75rem;
                    min-width: 50px;
                }

                .log-source {
                    font-weight: 600;
                    color: var(--uwv-blue);
                }

                .log-message {
                    color: #333;
                }
            `}</style>
    </div>
  );
};

export default OrchestratorVisualizer;
