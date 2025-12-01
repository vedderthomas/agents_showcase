import React from 'react';
import '../styles/ModernTheme.css';

const ClientPortal = ({ activeCase, agentStates, simulationStatus }) => {
    if (!activeCase) {
        return (
            <div className="portal-container empty">
                <div className="login-box glass-panel">
                    <h2>Mijn UWV</h2>
                    <p>Log in met DigiD om uw zaken te bekijken.</p>
                    <button className="btn-digid">Inloggen met DigiD</button>
                </div>
            </div>
        );
    }

    const communicatorData = agentStates?.Communicator?.data;
    const isFinished = simulationStatus === 'APPROVED' || simulationStatus === 'REVIEW';

    return (
        <div className="portal-container animate-fade-in">
            <div className="portal-header">
                <div className="logo-area">
                    <div className="uwv-logo-placeholder">UWV</div>
                    <span className="portal-title">Mijn UWV</span>
                </div>
                <div className="user-profile">
                    <span className="user-name">{activeCase.recipient}</span>
                    <div className="avatar">👤</div>
                </div>
            </div>

            <div className="portal-content">
                <div className="welcome-banner">
                    <h1>Welkom, {activeCase.recipient.split(' ')[1]}</h1>
                    <p>Hier vindt u een overzicht van uw lopende zaken en berichten.</p>
                </div>

                <div className="status-card glass-panel">
                    <div className="card-header">
                        <h3>Status: {activeCase.type}</h3>
                        <span className="case-id">Zaaknummer: {activeCase.id}</span>
                    </div>

                    <div className="progress-tracker">
                        <div className={`step completed`}>
                            <div className="step-dot">✓</div>
                            <div className="step-label">Ontvangen</div>
                        </div>
                        <div className={`step ${simulationStatus !== 'IDLE' ? 'completed' : ''}`}>
                            <div className="step-dot">{simulationStatus !== 'IDLE' ? '✓' : '2'}</div>
                            <div className="step-label">In Behandeling</div>
                        </div>
                        <div className={`step ${isFinished ? 'completed' : ''}`}>
                            <div className="step-dot">{isFinished ? '✓' : '3'}</div>
                            <div className="step-label">Besluit</div>
                        </div>
                        <div className="progress-line">
                            <div className="progress-fill" style={{
                                width: isFinished ? '100%' : simulationStatus !== 'IDLE' ? '50%' : '0%'
                            }}></div>
                        </div>
                    </div>
                </div>

                {communicatorData && (
                    <div className="message-card glass-panel animate-fade-in">
                        <div className="message-header">
                            <h3>📬 Nieuw bericht ontvangen</h3>
                            <span className="message-date">Zojuist</span>
                        </div>
                        <div className="message-body">
                            <p>{communicatorData.message}</p>
                        </div>
                        <div className="message-actions">
                            <button className="btn-primary">Bekijk details</button>
                            <button className="btn-secondary">Download Besluit (PDF)</button>
                        </div>
                    </div>
                )}

                {!communicatorData && simulationStatus !== 'IDLE' && (
                    <div className="info-card">
                        <p>ℹ️ Wij zijn momenteel bezig met de beoordeling van uw aanvraag. U ontvangt bericht zodra er meer bekend is.</p>
                    </div>
                )}
            </div>

            <style>{`
                .portal-container {
                    background: #f3f6fa;
                    height: 100%;
                    display: flex;
                    flex-direction: column;
                    font-family: 'Segoe UI', sans-serif; /* Standard Windows/Office font for realism */
                }

                .portal-container.empty {
                    align-items: center;
                    justify-content: center;
                }

                .login-box {
                    padding: 40px;
                    text-align: center;
                    width: 400px;
                    background: white;
                }

                .btn-digid {
                    background: #ff6b00;
                    color: white;
                    border: none;
                    padding: 12px 24px;
                    font-weight: bold;
                    border-radius: 4px;
                    cursor: pointer;
                    margin-top: 20px;
                    width: 100%;
                }

                .portal-header {
                    background: white;
                    padding: 16px 32px;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    border-bottom: 1px solid #ddd;
                    box-shadow: 0 2px 4px rgba(0,0,0,0.05);
                }

                .logo-area {
                    display: flex;
                    align-items: center;
                    gap: 16px;
                }

                .uwv-logo-placeholder {
                    background: #0077FF;
                    color: white;
                    font-weight: 900;
                    padding: 8px 12px;
                    border-radius: 4px;
                }

                .portal-title {
                    font-size: 1.2rem;
                    color: #333;
                }

                .user-profile {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                }

                .avatar {
                    width: 32px;
                    height: 32px;
                    background: #e0e0e0;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }

                .portal-content {
                    max-width: 800px;
                    margin: 0 auto;
                    width: 100%;
                    padding: 40px 20px;
                    display: flex;
                    flex-direction: column;
                    gap: 24px;
                }

                .welcome-banner h1 {
                    color: #0077FF;
                    margin-bottom: 8px;
                }

                .status-card {
                    background: white;
                    padding: 24px;
                    border-radius: 4px; /* Sharper corners for corporate feel */
                    border: 1px solid #e0e0e0;
                }

                .card-header {
                    display: flex;
                    justify-content: space-between;
                    margin-bottom: 32px;
                }

                .progress-tracker {
                    position: relative;
                    display: flex;
                    justify-content: space-between;
                    margin: 0 40px;
                }

                .progress-line {
                    position: absolute;
                    top: 15px;
                    left: 0;
                    right: 0;
                    height: 2px;
                    background: #e0e0e0;
                    z-index: 0;
                }

                .progress-fill {
                    height: 100%;
                    background: #28a745;
                    transition: width 1s ease;
                }

                .step {
                    position: relative;
                    z-index: 1;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    gap: 8px;
                    background: white; /* Hide line behind */
                    padding: 0 10px;
                }

                .step-dot {
                    width: 32px;
                    height: 32px;
                    border-radius: 50%;
                    background: white;
                    border: 2px solid #e0e0e0;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-weight: bold;
                    color: #999;
                }

                .step.completed .step-dot {
                    background: #28a745;
                    border-color: #28a745;
                    color: white;
                }

                .step-label {
                    font-size: 0.85rem;
                    color: #666;
                }

                .message-card {
                    background: #e6f2ff;
                    border: 1px solid #b3d7ff;
                    padding: 24px;
                    border-radius: 4px;
                }

                .message-header {
                    display: flex;
                    justify-content: space-between;
                    margin-bottom: 16px;
                    color: #0056b3;
                }

                .message-body {
                    background: white;
                    padding: 16px;
                    border-radius: 4px;
                    margin-bottom: 16px;
                    line-height: 1.6;
                }

                .message-actions {
                    display: flex;
                    gap: 12px;
                }

                .btn-primary {
                    background: #0077FF;
                    color: white;
                    border: none;
                    padding: 8px 16px;
                    border-radius: 4px;
                    cursor: pointer;
                }

                .btn-secondary {
                    background: white;
                    color: #0077FF;
                    border: 1px solid #0077FF;
                    padding: 8px 16px;
                    border-radius: 4px;
                    cursor: pointer;
                }

                .info-card {
                    background: #fff3cd;
                    border: 1px solid #ffeeba;
                    color: #856404;
                    padding: 16px;
                    border-radius: 4px;
                }
            `}</style>
        </div>
    );
};

export default ClientPortal;
