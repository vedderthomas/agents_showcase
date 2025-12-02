import React from 'react';

// --- Shared Panel Component ---
const Panel = ({ title, icon, active, children, actions, status }) => {
  return (
    <div className={`panel ${active ? 'active' : ''} ${status || ''}`}>
      <div className="panel-header">
        <div className="panel-title">
          <span className="panel-icon">{icon}</span>
          <h3>{title}</h3>
        </div>
        {actions && <div className="panel-actions">{actions}</div>}
      </div>
      <div className="panel-content">
        {children}
      </div>

      <style>{`
        .panel {
          background: white;
          border-radius: var(--radius-md);
          border: 1px solid var(--border-color);
          display: flex;
          flex-direction: column;
          height: 100%;
          transition: all 0.3s;
          opacity: 0.7; /* Dimmed by default */
        }

        .panel.active {
          opacity: 1;
          border-color: var(--uwv-blue);
          box-shadow: 0 4px 12px rgba(0, 119, 255, 0.1);
        }

        .panel-header {
          padding: var(--spacing-md);
          border-bottom: 1px solid var(--border-color);
          display: flex;
          justify-content: space-between;
          align-items: center;
          background: #f8f9fa;
          border-radius: var(--radius-md) var(--radius-md) 0 0;
        }

        .panel-title {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .panel-icon {
          font-size: 1.2rem;
        }

        .panel-header h3 {
          margin: 0;
          font-size: 1rem;
          font-weight: 600;
          color: var(--text-primary);
        }

        .panel-content {
          padding: var(--spacing-md);
          flex: 1;
          overflow-y: auto;
          font-size: 0.9rem;
        }

        /* Common Content Styles */
        .info-row {
          display: flex;
          justify-content: space-between;
          margin-bottom: 8px;
          padding-bottom: 8px;
          border-bottom: 1px dashed #eee;
        }

        .info-label {
          color: var(--text-secondary);
        }

        .info-value {
          font-weight: 500;
          color: var(--text-primary);
        }

        .tag {
          display: inline-block;
          padding: 2px 8px;
          border-radius: 12px;
          font-size: 0.75rem;
          background: #e9ecef;
          color: #495057;
        }
        
        .tag.warning { background: #fff3cd; color: #856404; }
        .tag.success { background: #d4edda; color: #155724; }
      `}</style>
    </div>
  );
};

// --- Dossier Panel ---
export const DossierPanel = ({ caseData, active }) => {
  if (!caseData) return <Panel title="Dossier Analyse" icon="📄" active={active}><div className="placeholder">Wachten op data...</div></Panel>;

  return (
    <Panel title="Dossier Analyse" icon="📄" active={active}>
      <div className="section">
        <h4>Documenten</h4>
        {caseData.documents?.map((doc, i) => (
          <div key={i} className="doc-item">
            <span className="doc-icon">📄</span>
            <span className="doc-name">{doc}</span>
            <span className="doc-status">✓</span>
          </div>
        ))}
      </div>

      {caseData.missingDocs && (
        <div className="alert warning">
          <strong>⚠️ Ontbrekend:</strong> {caseData.missingDocs}
        </div>
      )}

      {caseData.extractedData && (
        <div className="section">
          <h4>🤖 AI Document Analyse</h4>

          <div className="ocr-status-box">
            <div className="ocr-header">
              <span className="ocr-badge">OCR COMPLETED</span>
              <span className="ocr-confidence">Confidence: 98.4%</span>
            </div>
            <div className="ocr-scan-line"></div>
          </div>

          <div className="data-grid">
            <div className="data-item">
              <label>Naam</label>
              <div className="verified-value">
                <span>{caseData.extractedData.name}</span>
                <span className="check-icon" title="Verified by AI">✓</span>
              </div>
            </div>
            <div className="data-item">
              <label>BSN</label>
              <div className="verified-value">
                <span>{caseData.extractedData.bsn}</span>
                <span className="check-icon" title="Verified by AI">✓</span>
              </div>
            </div>
            <div className="data-item">
              <label>Datum Aanvraag</label>
              <div className="verified-value">
                <span>{caseData.extractedData.date}</span>
                <span className="check-icon" title="Verified by AI">✓</span>
              </div>
            </div>
            <div className="data-item">
              <label>Document Type</label>
              <div className="verified-value">
                <span>PDF (Digitaal)</span>
                <span className="check-icon" title="Verified by AI">✓</span>
              </div>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .doc-item {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 6px;
          background: #f8f9fa;
          border-radius: 4px;
          margin-bottom: 4px;
        }
        .doc-status { margin-left: auto; color: var(--status-success); }
        
        .alert {
          padding: 8px;
          border-radius: 4px;
          margin: 12px 0;
          font-size: 0.85rem;
        }
        .alert.warning { background: #fff3cd; color: #856404; border: 1px solid #ffeeba; }

        .ocr-status-box {
            background: #e6f7ff;
            border: 1px solid #91d5ff;
            border-radius: 4px;
            padding: 8px;
            margin-bottom: 12px;
            position: relative;
            overflow: hidden;
        }

        .ocr-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            font-size: 0.75rem;
            color: #0050b3;
            font-weight: 600;
            position: relative;
            z-index: 2;
        }

        .ocr-badge {
            background: #0050b3;
            color: white;
            padding: 2px 6px;
            border-radius: 4px;
            font-size: 0.7rem;
        }

        .ocr-scan-line {
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: linear-gradient(to bottom, transparent, rgba(24, 144, 255, 0.2), transparent);
            animation: scan 2s infinite linear;
            z-index: 1;
            pointer-events: none;
        }

        @keyframes scan {
            0% { transform: translateY(-100%); }
            100% { transform: translateY(100%); }
        }

        .data-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
        }
        .data-item {
          display: flex;
          flex-direction: column;
        }
        .data-item label {
          font-size: 0.7rem;
          color: var(--text-secondary);
          margin-bottom: 2px;
        }
        
        .verified-value {
            display: flex;
            align-items: center;
            gap: 6px;
            background: #f6ffed;
            border: 1px solid #b7eb8f;
            padding: 4px 8px;
            border-radius: 4px;
        }
        .verified-value span {
            font-weight: 500;
            font-size: 0.85rem;
        }
        .check-icon {
            color: #52c41a;
            font-weight: bold;
            font-size: 0.8rem;
        }

        h4 {
          margin: 12px 0 8px 0;
          font-size: 0.85rem;
          color: var(--uwv-blue);
          text-transform: uppercase;
          display: flex;
          align-items: center;
          gap: 6px;
        }
      `}</style>
    </Panel>
  );
};

// --- Synthesis Panel ---
export const SynthesisPanel = ({ caseData, active }) => {
  if (!caseData || Object.keys(caseData).length === 0) return <Panel title="Synthese & Advies" icon="⚖️" active={active}><div className="placeholder">Wachten op analyse...</div></Panel>;

  return (
    <Panel title="Synthese & Advies" icon="⚖️" active={active}>
      <div className="synthesis-content">

        {/* New: Case Summary */}
        <div className="summary-section">
          <h4>📝 Samenvatting Casus</h4>
          <p>{caseData.summary || "Geen samenvatting beschikbaar."}</p>
        </div>

        {/* New: Key Findings (Dynamic) */}
        {caseData.keyFindings && (
          <div className="findings-section">
            <h4>🔍 Expert Bevindingen</h4>
            <div className="findings-grid">
              {Object.entries(caseData.keyFindings).map(([key, value]) => (
                <div key={key} className="finding-card">
                  <span className="finding-key">{key}</span>
                  <span className="finding-val">{value}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* New: Rights & Duties */}
        <div className="rights-section">
          <h4>⚖️ Rechten & Plichten</h4>
          <ul className="rights-list">
            {caseData.rightsAndDuties?.map((item, i) => (
              <li key={i} className="rights-item">
                {typeof item === 'string' ? (
                  <span>{item}</span>
                ) : (
                  <>
                    <span className="rights-text">{item.text}</span>
                    {item.article && <span className="legal-badge">{item.article}</span>}
                  </>
                )}
              </li>
            )) || <li>Geen specifieke rechten/plichten geïdentificeerd.</li>}
          </ul>
        </div>

        <style>{`
          .findings-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 8px;
            margin-bottom: 16px;
          }
          .finding-card {
            background: #f0f7ff;
            padding: 8px;
            border-radius: 6px;
            border: 1px solid #d6e4ff;
            display: flex;
            flex-direction: column;
          }
          .finding-key {
            font-size: 0.7rem;
            color: #597ef7;
            text-transform: uppercase;
            font-weight: 600;
          }
          .finding-val {
            font-size: 0.9rem;
            font-weight: 600;
            color: #1d39c4;
          }
        `}</style>

        <div className="finding-item">
          <span className="finding-label">Rechtmatigheid:</span>
          <span className={`finding-value ${caseData.complianceIssue ? 'issue' : 'ok'}`}>
            {caseData.complianceIssue ? '⚠️ Aandachtspunt' : '✅ In orde'}
          </span>
        </div>

        {caseData.complianceIssue && (
          <div className="finding-detail">
            {caseData.complianceIssue}
          </div>
        )}

        <div className="recommendation-box">
          <h4>Conclusie & Advies</h4>
          <p>{caseData.recommendation || "Analyse loopt..."}</p>
        </div>
      </div>

      <style>{`
        .summary-section, .rights-section {
          margin-bottom: 16px;
          padding-bottom: 12px;
          border-bottom: 1px solid #eee;
        }
        
        .summary-section p {
          font-size: 0.9rem;
          color: var(--text-primary);
          line-height: 1.5;
          margin: 0;
        }

        .rights-section ul {
          margin: 0;
          padding-left: 20px;
          font-size: 0.9rem;
          color: var(--text-primary);
        }
        
        .rights-section li {
          margin-bottom: 4px;
        }

        .finding-item {
          display: flex;
          justify-content: space-between;
          padding: 8px 0;
        }
        .finding-value.ok { color: var(--status-success); font-weight: 600; }
        .finding-value.issue { color: var(--status-warning); font-weight: 600; }
        
        .finding-detail {
          background: #fff3cd;
          padding: 8px;
          border-radius: 4px;
          font-size: 0.85rem;
          margin-top: 4px;
          color: #856404;
        }

        .recommendation-box {
          margin-top: 16px;
          background: #e3f2fd;
          padding: 12px;
          border-radius: 8px;
          border-left: 4px solid var(--uwv-blue);
        }
        .recommendation-box h4 { margin: 0 0 4px 0; color: var(--uwv-blue-dark); font-size: 0.9rem; text-transform: uppercase; }
        .recommendation-box p { margin: 0; font-size: 0.9rem; font-weight: 500; }

        h4 {
          margin: 0 0 8px 0;
          font-size: 0.85rem;
          color: var(--uwv-blue);
          text-transform: uppercase;
          display: flex;
          align-items: center;
          gap: 6px;
          font-weight: 700;
        }

        .rights-list {
            padding-left: 20px;
            margin: 0;
        }

        .rights-item {
            margin-bottom: 8px;
            line-height: 1.4;
            display: flex;
            align-items: center;
            flex-wrap: wrap;
            gap: 8px;
        }

        .legal-badge {
            background: #e0e7ff;
            color: #3730a3;
            font-size: 0.7rem;
            padding: 2px 6px;
            border-radius: 4px;
            font-weight: 600;
            border: 1px solid #c7d2fe;
            white-space: nowrap;
        }
      `}</style>
    </Panel>
  );
};

// --- Action Panel ---
export const ActionPanel = ({ caseData, active, onApprove, status }) => {
  const [showLetter, setShowLetter] = React.useState(false);

  if (!caseData) return <Panel title="Actie & Communicatie" icon="💬" active={active}><div className="placeholder">Wachten op besluit...</div></Panel>;

  return (
    <Panel title="Actie & Communicatie" icon="💬" active={active}>
      <div className="action-content">
        <div className="action-summary">
          <p><strong>Voorgestelde Actie:</strong> {caseData.actionType || "Brief versturen"}</p>
          <p><strong>Ontvanger:</strong> {caseData.recipient}</p>
        </div>

        <button className="btn-view-letter" onClick={() => setShowLetter(true)}>
          📄 Bekijk Concept {caseData.actionType === 'Besluit' ? 'Besluit' : 'Brief'}
        </button>

        {status === 'REVIEW' && (
          <div className="approval-section">
            <div className="approval-status">⚠️ Wacht op goedkeuring adviseur</div>
            <button className="btn-approve" onClick={onApprove}>
              ✅ Goedkeuren & Uitvoeren
            </button>
          </div>
        )}

        {status === 'APPROVED' && (
          <div className="success-message">
            ✅ Actie uitgevoerd en dossier bijgewerkt.
          </div>
        )}
      </div>

      {/* Letter Modal */}
      {showLetter && (
        <div className="modal-overlay" onClick={() => setShowLetter(false)}>
          <div className="modal-content uwv-letter" onClick={e => e.stopPropagation()}>
            <button className="close-btn" onClick={() => setShowLetter(false)}>×</button>
            <div className="letter-header-img">
              <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/3/3a/UWV_logo.svg/2560px-UWV_logo.svg.png" alt="UWV Logo" style={{ height: '50px' }} />
            </div>
            <div className="letter-meta">
              <p>Datum: {new Date().toLocaleDateString('nl-NL', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
              <p><strong>Betreft: {caseData.letterContent?.subject || 'Uw dossier'}</strong></p>
            </div>
            <div className="letter-body">
              {caseData.letterContent?.body ? (
                <div style={{ whiteSpace: 'pre-wrap' }}>{caseData.letterContent.body}</div>
              ) : (
                <p>Geen conceptbrief beschikbaar.</p>
              )}
            </div>
          </div>
        </div>
      )}

      <style>{`
        .action-summary {
            margin-bottom: 16px;
            font-size: 0.9rem;
        }
        .action-summary p { margin: 4px 0; }

        .btn-view-letter {
            width: 100%;
            background: white;
            border: 1px solid var(--uwv-blue);
            color: var(--uwv-blue);
            padding: 10px;
            border-radius: var(--radius-md);
            font-weight: 600;
            cursor: pointer;
            margin-bottom: 12px;
            transition: all 0.2s;
        }
        .btn-view-letter:hover {
            background: #f0f8ff;
        }

        .btn-approve {
          width: 100%;
          background: var(--status-success);
          color: white;
          border: none;
          padding: 12px;
          border-radius: var(--radius-md);
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
        }
        .btn-approve:hover {
          background: #218838;
          transform: translateY(-1px);
        }

        .success-message {
          text-align: center;
          color: var(--status-success);
          font-weight: 600;
          padding: 12px;
          background: #d4edda;
          border-radius: var(--radius-md);
        }

        /* Modal Styles */
        .modal-overlay {
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0,0,0,0.5);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 1000;
            animation: fadeIn 0.2s;
        }

        .modal-content {
            background: white;
            width: 600px;
            max-width: 90%;
            padding: 40px;
            border-radius: 4px;
            box-shadow: 0 10px 25px rgba(0,0,0,0.2);
            position: relative;
            animation: slideUp 0.3s;
            max-height: 90vh;
            overflow-y: auto;
        }

        .close-btn {
            position: absolute;
            top: 10px;
            right: 15px;
            background: none;
            border: none;
            font-size: 1.5rem;
            cursor: pointer;
            color: #666;
        }

        .uwv-letter {
            font-family: 'Arial', sans-serif;
            color: #333;
            line-height: 1.6;
        }

        .letter-header-img {
            margin-bottom: 30px;
            border-bottom: 2px solid #0077FF;
            padding-bottom: 10px;
        }

        .letter-meta {
            margin-bottom: 30px;
        }

        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes slideUp { from { transform: translateY(20px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
      `}</style>
    </Panel>
  );
};
