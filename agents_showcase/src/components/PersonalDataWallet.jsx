import React, { useState } from 'react';

const PersonalDataWallet = ({ onShare }) => {
  const [cards, setCards] = useState([
    {
      id: 'identity',
      title: 'Persoonlijke Identiteit',
      issuer: 'Rijksoverheid',
      icon: '🇳🇱',
      verified: true,
      data: {
        naam: 'S. de Vries',
        bsn: '987654321',
        geboren: '12-05-1980'
      },
      shared: false
    },
    {
      id: 'work',
      title: 'Arbeidsverleden',
      issuer: 'Belastingdienst',
      icon: '💼',
      verified: true,
      data: {
        functie: 'Bouwmedewerker',
        jaren: '15 jaar',
        werkgever: 'Bouwbedrijf Jansen'
      },
      shared: false
    },
    {
      id: 'education',
      title: 'Diploma Register',
      issuer: 'DUO',
      icon: '🎓',
      verified: true,
      data: {
        niveau: 'MBO 3',
        richting: 'Bouwtechniek',
        jaar: '2000'
      },
      shared: false
    }
  ]);

  const handleShare = (id) => {
    const updatedCards = cards.map(c =>
      c.id === id ? { ...c, shared: true } : c
    );
    setCards(updatedCards);
    onShare(id, cards.find(c => c.id === id).data);
  };

  const handleShareAll = () => {
    const updatedCards = cards.map(c => ({ ...c, shared: true }));
    setCards(updatedCards);

    // Collect all data
    const allData = cards.reduce((acc, card) => {
      acc[card.id] = card.data;
      return acc;
    }, {});

    onShare('all', allData);
  };

  return (
    <div className="wallet-container">
      <div className="wallet-header">
        <div>
          <h2>Mijn Gegevenskluis</h2>
          <span className="secure-badge">🔒 Beveiligd met DigiD</span>
        </div>
        <button className="btn-share-all" onClick={handleShareAll}>
          🚀 Alles Delen
        </button>
      </div>

      <div className="cards-stack">
        {cards.map((card) => (
          <div key={card.id} className={`data-card ${card.shared ? 'shared' : ''}`}>
            <div className="card-top">
              <div className="card-icon">{card.icon}</div>
              <div className="card-issuer">
                <span className="issuer-name">{card.issuer}</span>
                {card.verified && <span className="verified-badge">✓ Geverifieerd</span>}
              </div>
            </div>

            <div className="card-content">
              <h3>{card.title}</h3>
              <div className="data-preview">
                {Object.entries(card.data).map(([k, v]) => (
                  <div key={k} className="data-row">
                    <span className="data-label">{k}:</span>
                    <span className="data-value">{v}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="card-actions">
              {card.shared ? (
                <button className="btn-shared" disabled>
                  ✅ Gedeeld met UWV
                </button>
              ) : (
                <button className="btn-share" onClick={() => handleShare(card.id)}>
                  📤 Delen met Agent
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      <style>{`
        .wallet-container {
          background: #1a1a1a;
          color: white;
          padding: 24px;
          height: 100%;
          display: flex;
          flex-direction: column;
          font-family: 'Inter', sans-serif;
        }

        .wallet-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 32px;
        }

        .wallet-header h2 {
          margin: 0;
          font-size: 1.2rem;
          font-weight: 600;
        }

        .secure-badge {
          background: rgba(255,255,255,0.1);
          padding: 6px 12px;
          border-radius: 20px;
          font-size: 0.8rem;
          color: #4ade80;
          border: 1px solid rgba(74, 222, 128, 0.3);
        }

        .cards-stack {
          display: flex;
          flex-direction: column;
          gap: 16px;
          overflow-y: auto;
        }

        .data-card {
          background: linear-gradient(145deg, #2a2a2a, #333);
          border-radius: 16px;
          padding: 20px;
          border: 1px solid #444;
          transition: all 0.3s ease;
          position: relative;
          overflow: hidden;
        }

        .data-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 24px rgba(0,0,0,0.3);
          border-color: #555;
        }

        .data-card.shared {
          border-color: #4ade80;
          background: linear-gradient(145deg, #1a2e1a, #223322);
        }

        .card-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 16px;
        }

        .card-icon {
          font-size: 2rem;
          background: rgba(255,255,255,0.05);
          width: 48px;
          height: 48px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .card-issuer {
          text-align: right;
        }

        .issuer-name {
          display: block;
          font-size: 0.75rem;
          color: #999;
          text-transform: uppercase;
          letter-spacing: 1px;
        }

        .verified-badge {
          font-size: 0.7rem;
          color: #4ade80;
          font-weight: 600;
        }

        .card-content h3 {
          margin: 0 0 12px 0;
          font-size: 1.1rem;
        }

        .data-preview {
          background: rgba(0,0,0,0.2);
          padding: 12px;
          border-radius: 8px;
          font-size: 0.9rem;
        }

        .data-row {
          display: flex;
          justify-content: space-between;
          margin-bottom: 4px;
        }

        .data-row:last-child { margin-bottom: 0; }

        .data-label { color: #888; text-transform: capitalize; }
        .data-value { font-weight: 500; }

        .card-actions {
          margin-top: 20px;
        }

        .btn-share {
          width: 100%;
          background: #3b82f6;
          color: white;
          border: none;
          padding: 12px;
          border-radius: 8px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
        }

        .btn-share:hover {
          background: #2563eb;
        }

        .btn-shared {
          width: 100%;
          background: transparent;
          color: #4ade80;
          border: 1px solid #4ade80;
          padding: 12px;
          border-radius: 8px;
          font-weight: 600;
          cursor: default;
        }

        .btn-share-all {
            background: linear-gradient(135deg, #3b82f6, #8b5cf6);
            color: white;
            border: none;
            padding: 8px 16px;
            border-radius: 20px;
            font-weight: 600;
            cursor: pointer;
            box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
            transition: all 0.2s;
            font-size: 0.9rem;
        }
        .btn-share-all:hover {
            transform: scale(1.05);
            box-shadow: 0 6px 16px rgba(59, 130, 246, 0.4);
        }
      `}</style>
    </div>
  );
};

export default PersonalDataWallet;
