import React, { useState, useEffect, useRef } from 'react';

const OrchestratorVisualizer = ({ status, activeAgents, logs, caseType, agentStates }) => {
  const [selectedAgent, setSelectedAgent] = useState(null);
  const logsContainerRef = useRef(null);
  const shouldAutoScroll = useRef(true); // Default to true

  // Handle manual scroll to toggle auto-scroll
  const handleScroll = () => {
    if (logsContainerRef.current) {
      const { scrollTop, scrollHeight, clientHeight } = logsContainerRef.current;
      // If user is within 50px of the bottom, enable auto-scroll
      const isAtBottom = scrollHeight - scrollTop - clientHeight < 50;
      shouldAutoScroll.current = isAtBottom;
    }
  };

  // Auto-scroll logs if enabled
  useEffect(() => {
    if (logsContainerRef.current && shouldAutoScroll.current) {
      logsContainerRef.current.scrollTop = logsContainerRef.current.scrollHeight;
    }
  }, [logs]);

  // Define hierarchical positions (Compact)
  const orchestratorPos = { x: 50, y: 15, id: 'Orchestrator', label: 'Orchestrator', icon: '🧠' };

  const specialists = [
    { x: 20, y: 50, id: 'DossierAnalyst', icon: '📄', label: 'Dossier' },
    { x: 50, y: 50, id: 'LawDoctor', icon: '⚖️', label: 'Jurist' },
    { x: 80, y: 50, id: 'SystemSpecialist', icon: '💾', label: 'Systeem' }
  ];

  const communicatorPos = { x: 50, y: 85, id: 'Communicator', icon: '💬', label: 'Comms' };

  const allNodes = [orchestratorPos, ...specialists, communicatorPos];

  const getAgentStatus = (agentId) => {
    if (agentId === 'Orchestrator') return status === 'running' ? 'active' : 'idle';
    if (activeAgents.includes(agentId)) return 'active';
    if (agentStates[agentId]?.status === 'completed') return 'completed';
    return 'idle';
  };

  const getAgentResult = (agentId) => {
    const data = agentStates[agentId]?.data;
    if (!data) return null;
    if (agentId === 'DossierAnalyst') return data.missingDocs ? "⚠️" : "✅";
    if (agentId === 'LawDoctor') return data.complianceIssue ? "⚠️" : "✅";
    if (agentId === 'SystemSpecialist') return "✅";
    if (agentId === 'Communicator') return "📝";
    return null;
  };

  const getAvatar = (source) => {
    switch (source) {
      case 'Orchestrator': return '🧠';
      case 'DossierAnalyst': return '📄';
      case 'LawDoctor': return '⚖️';
      case 'SystemSpecialist': return '💾';
      case 'Communicator': return '💬';
      case 'MedicalAgent': return '🩺';
      case 'LaborExpert': return '👷';
      case 'SentimentAgent': return '❤️';
      case 'LegalAgent': return '⚖️';
      default: return '🤖';
    }
  };

  return (
    <div className="visualizer-container">
      {/* Left: Compact Visualizer */}
      <div className="visualizer-graph glass-panel">
        <h4 className="panel-title">Agent Netwerk</h4>
        <div className="graph-content">
          <svg className="connections-layer">
            {specialists.map((spec, i) => (
              <line
                key={`down-${i}`}
                x1={`${orchestratorPos.x}%`}
                y1={`${orchestratorPos.y}%`}
                x2={`${spec.x}%`}
                y2={`${spec.y}%`}
                className={`connection-line ${getAgentStatus(spec.id) !== 'idle' ? 'active' : ''}`}
              />
            ))}
            {specialists.map((spec, i) => (
              <line
                key={`up-${i}`}
                x1={`${spec.x}%`}
                y1={`${spec.y}%`}
                x2={`${communicatorPos.x}%`}
                y2={`${communicatorPos.y}%`}
                className={`connection-line ${getAgentStatus('Communicator') !== 'idle' && getAgentStatus(spec.id) === 'completed' ? 'active' : ''}`}
              />
            ))}
          </svg>

          {allNodes.map((node) => {
            const status = getAgentStatus(node.id);
            const result = getAgentResult(node.id);
            const thought = agentStates[node.id]?.thought;
            const isOrchestrator = node.id === 'Orchestrator';

            return (
              <div
                key={node.id}
                className={`node ${isOrchestrator ? 'orchestrator' : 'agent'} ${status}`}
                style={{ left: `${node.x}%`, top: `${node.y}%` }}
                onClick={() => setSelectedAgent(node.id)}
              >
                <div className="node-icon">{node.icon}</div>
                <div className="node-label">{node.label}</div>
                {status === 'active' && <div className="status-badge working">⚙️</div>}
                {status === 'completed' && <div className="status-badge done">✅</div>}
                {result && <div className="result-bubble animate-pop-in">{result}</div>}

                {/* Thought Bubble */}
                {thought && (
                  <div className="thought-bubble animate-pop-in">
                    <span className="thought-dots">💭</span> {thought}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <style>{`
        /* ... existing styles ... */
        
        .thought-bubble {
            position: absolute;
            top: -40px;
            left: 50%;
            transform: translateX(-50%);
            background: white;
            padding: 6px 12px;
            border-radius: 12px;
            font-size: 0.75rem;
            color: var(--text-primary);
            box-shadow: 0 4px 12px rgba(0,0,0,0.1);
            border: 1px solid var(--uwv-blue);
            white-space: nowrap;
            z-index: 20;
            display: flex;
            align-items: center;
            gap: 6px;
            font-weight: 500;
        }

        .thought-bubble::after {
            content: '';
            position: absolute;
            bottom: -6px;
            left: 50%;
            transform: translateX(-50%);
            border-width: 6px 6px 0;
            border-style: solid;
            border-color: var(--uwv-blue) transparent transparent transparent;
        }
        
        .thought-dots {
            font-size: 0.9rem;
        }
      `}</style>

      {/* Right: Team Chat (Expanded) */}
      <div className="chat-panel glass-panel">
        <div className="chat-header">
          <div className="chat-title">
            <span className="live-indicator"></span>
            <h3>Agent Collaboration Channel</h3>
          </div>
          <span className="channel-topic">#{caseType?.toLowerCase().replace(/\s/g, '-') || 'general'}</span>
        </div>

        <div className="chat-messages" ref={logsContainerRef} onScroll={handleScroll}>
          {logs.map((log, i) => {
            const isOrchestrator = log.source === 'Orchestrator';
            return (
              <div key={i} className={`chat-message animate-fade-in ${isOrchestrator ? 'system' : 'agent'}`}>
                <div className="avatar-container">
                  <div className="chat-avatar">{getAvatar(log.source)}</div>
                </div>
                <div className="message-content">
                  <div className="message-meta">
                    <span className="sender-name">{log.source}</span>
                    <span className="timestamp">{log.timestamp}</span>
                  </div>
                  <div className="message-bubble">
                    {log.message}
                  </div>
                </div>
              </div>
            );
          })}
          {logs.length === 0 && (
            <div className="empty-chat">
              <div className="empty-icon">💬</div>
              <p>Start de simulatie om de agents te zien overleggen...</p>
            </div>
          )}
        </div>
      </div>

      <style>{`
        .visualizer-container {
            display: grid;
            grid-template-columns: 35% 1fr; /* 35% Graph, 65% Chat */
            gap: 24px;
            height: 600px;
            font-family: var(--font-family);
        }

        /* Graph Styles */
        .visualizer-graph {
            position: relative;
            display: flex;
            flex-direction: column;
            padding: 16px;
        }

        .panel-title {
            margin: 0 0 16px 0;
            font-size: 0.9rem;
            color: var(--text-secondary);
            text-transform: uppercase;
            letter-spacing: 0.05em;
            text-align: center;
        }

        .graph-content {
            flex: 1;
            position: relative;
        }

        .connections-layer {
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            z-index: 0;
            pointer-events: none;
        }

        .connection-line {
            stroke: var(--border-color);
            stroke-width: 2;
            transition: all 0.5s ease;
        }

        .connection-line.active {
            stroke: var(--primary-color);
            stroke-width: 2;
            stroke-dasharray: 6;
            animation: flow 1s linear infinite;
        }

        @keyframes flow {
            to { stroke-dashoffset: -12; }
        }

        .node {
            position: absolute;
            transform: translate(-50%, -50%);
            display: flex;
            flex-direction: column;
            align-items: center;
            cursor: pointer;
            z-index: 10;
            transition: all 0.3s;
        }

        .node-icon {
            width: 48px; /* Smaller icons */
            height: 48px;
            background: white;
            border-radius: 16px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 24px;
            box-shadow: var(--shadow-md);
            border: 2px solid var(--border-color);
            transition: all 0.3s;
        }

        .node.active .node-icon {
            border-color: var(--primary-color);
            box-shadow: 0 0 0 4px var(--primary-soft);
            transform: scale(1.1);
        }

        .node.completed .node-icon {
            border-color: var(--accent-color);
            color: var(--accent-color);
        }

        .node-label {
            margin-top: 8px;
            background: rgba(255,255,255,0.9);
            padding: 4px 8px;
            border-radius: 12px;
            font-size: 11px;
            font-weight: 600;
            color: var(--text-secondary);
            box-shadow: var(--shadow-sm);
            white-space: nowrap;
        }

        .status-badge {
            position: absolute;
            top: -4px;
            right: -4px;
            width: 20px;
            height: 20px;
            background: white;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 10px;
            box-shadow: var(--shadow-sm);
            z-index: 12;
        }

        .status-badge.working { animation: spin 2s linear infinite; }

        /* Chat Panel Styles */
        .chat-panel {
            display: flex;
            flex-direction: column;
            overflow: hidden;
            background: white; /* Clean white background for chat */
        }

        .chat-header {
            padding: 16px 24px;
            border-bottom: 1px solid var(--border-color);
            display: flex;
            justify-content: space-between;
            align-items: center;
            background: rgba(248, 250, 252, 0.5);
        }

        .chat-title {
            display: flex;
            align-items: center;
            gap: 10px;
        }

        .chat-title h3 {
            margin: 0;
            font-size: 1rem;
            font-weight: 600;
            color: var(--text-primary);
        }

        .live-indicator {
            width: 8px;
            height: 8px;
            background: var(--accent-color);
            border-radius: 50%;
            box-shadow: 0 0 0 2px rgba(16, 185, 129, 0.2);
            animation: pulse-green 2s infinite;
        }

        .channel-topic {
            font-size: 0.85rem;
            color: var(--text-tertiary);
            font-family: monospace;
            background: var(--surface-hover);
            padding: 4px 8px;
            border-radius: 6px;
        }

        .chat-messages {
            flex: 1;
            overflow-y: auto;
            padding: 24px;
            display: flex;
            flex-direction: column;
            gap: 20px;
            background: #f8fafc;
        }

        .chat-message {
            display: flex;
            gap: 16px;
            max-width: 90%;
            animation: slideIn 0.3s ease-out;
        }

        .chat-message.system {
            align-self: center;
            max-width: 100%;
            width: 100%;
            border-bottom: 1px solid var(--border-color);
            padding-bottom: 20px;
            margin-bottom: 10px;
        }
        
        .chat-message.system .message-bubble {
            background: transparent;
            box-shadow: none;
            padding: 0;
            color: var(--text-secondary);
            font-style: italic;
            font-size: 0.9rem;
        }
        
        .chat-message.system .avatar-container {
            display: none;
        }

        .chat-message.system .message-content {
            align-items: center;
        }

        .avatar-container {
            flex-shrink: 0;
        }

        .chat-avatar {
            width: 40px;
            height: 40px;
            background: white;
            border-radius: 12px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 20px;
            box-shadow: var(--shadow-sm);
            border: 1px solid var(--border-color);
        }

        .message-content {
            display: flex;
            flex-direction: column;
            gap: 4px;
        }

        .message-meta {
            display: flex;
            align-items: baseline;
            gap: 8px;
        }

        .sender-name {
            font-weight: 600;
            font-size: 0.9rem;
            color: var(--text-primary);
        }

        .timestamp {
            font-size: 0.75rem;
            color: var(--text-tertiary);
        }

        .message-bubble {
            background: white;
            padding: 12px 16px;
            border-radius: 0 12px 12px 12px;
            box-shadow: var(--shadow-sm);
            color: var(--text-secondary);
            font-size: 0.95rem;
            line-height: 1.5;
            border: 1px solid var(--border-color);
        }

        .chat-message:hover .message-bubble {
            box-shadow: var(--shadow-md);
            border-color: var(--border-hover);
        }

        .empty-chat {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            height: 100%;
            color: var(--text-tertiary);
            opacity: 0.6;
        }

        .empty-icon {
            font-size: 48px;
            margin-bottom: 16px;
            filter: grayscale(1);
        }

        @keyframes spin { 100% { transform: rotate(360deg); } }
        @keyframes pulse-green { 0% { box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.4); } 70% { box-shadow: 0 0 0 6px rgba(16, 185, 129, 0); } 100% { box-shadow: 0 0 0 0 rgba(16, 185, 129, 0); } }
        @keyframes slideIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        .animate-pop-in { animation: slideIn 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275); }
        .animate-fade-in { animation: slideIn 0.2s ease-out; }
      `}</style>
    </div>
  );
};

export default OrchestratorVisualizer;
