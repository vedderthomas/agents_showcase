import React from 'react';

const CaseList = ({ cases, onSelect, selectedId }) => {
    return (
        <div className="case-list">
            <div className="list-header">
                <h3>Werkvoorraad</h3>
                <span className="badge">{cases.length}</span>
            </div>
            <div className="list-content">
                {cases.map(c => (
                    <div
                        key={c.id}
                        className={`case-item ${selectedId === c.id ? 'active' : ''}`}
                        onClick={() => onSelect(c)}
                    >
                        <div className="case-header">
                            <span className="case-id">{c.id}</span>
                            <span className={`status-badge ${c.status.toLowerCase()}`}>{c.status}</span>
                        </div>
                        <div className="case-details">
                            <h4>{c.type}</h4>
                            <p>{c.applicant.name}</p>
                            <span className="date">{c.dateReceived}</span>
                        </div>
                    </div>
                ))}
            </div>
            <style>{`
        .case-list {
          background: white;
          border-radius: var(--radius-lg);
          border: 1px solid var(--border-color);
          overflow: hidden;
          display: flex;
          flex-direction: column;
          height: 100%;
        }
        .list-header {
          padding: var(--spacing-md);
          border-bottom: 1px solid var(--border-color);
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        .badge {
          background: var(--uwv-blue);
          color: white;
          padding: 2px 8px;
          border-radius: var(--radius-full);
          font-size: 0.8rem;
        }
        .list-content {
          flex: 1;
          overflow-y: auto;
        }
        .case-item {
          padding: var(--spacing-md);
          border-bottom: 1px solid var(--border-color);
          cursor: pointer;
          transition: background 0.2s;
        }
        .case-item:hover {
          background: var(--bg-app);
        }
        .case-item.active {
          background: var(--uwv-blue-light);
          border-left: 4px solid var(--uwv-blue);
        }
        .case-header {
          display: flex;
          justify-content: space-between;
          margin-bottom: var(--spacing-xs);
        }
        .case-id {
          font-size: 0.8rem;
          color: var(--text-secondary);
        }
        .status-badge {
          font-size: 0.7rem;
          padding: 2px 6px;
          border-radius: var(--radius-sm);
          font-weight: 600;
        }
        .status-badge.new { background: var(--uwv-blue-light); color: var(--uwv-blue); }
        .status-badge.approved { background: #d4edda; color: var(--status-success); }
        
        .case-details h4 {
          margin: 0;
          font-size: 1rem;
        }
        .case-details p {
          margin: 0;
          font-size: 0.9rem;
          color: var(--text-secondary);
        }
        .date {
          font-size: 0.8rem;
          color: var(--text-secondary);
          display: block;
          margin-top: var(--spacing-xs);
        }
      `}</style>
        </div>
    );
};

export default CaseList;
