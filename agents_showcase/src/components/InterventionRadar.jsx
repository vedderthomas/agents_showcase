import React, { useEffect, useRef, useState } from 'react';
import '../styles/ModernTheme.css';

const InterventionRadar = ({ activeCase }) => {
    const canvasRef = useRef(null);
    const [riskScore, setRiskScore] = useState(0);
    const [dialogue, setDialogue] = useState([]);
    const [interventionReady, setInterventionReady] = useState(false);

    // Mock Dialogue Sequence
    const script = [
        { agent: 'Data Agent', text: 'Nieuw signaal: Langdurig verzuim (26 weken). Beroep: Stratenmaker.', delay: 1000 },
        { agent: 'Medical Agent', text: 'Analyseer medisch risico... Fysieke belasting is hoog. Herstelprognose onzeker.', delay: 3000 },
        { agent: 'Legal Agent', text: 'Poortwachter check: Re-integratie verslag ontbreekt nog.', delay: 5000 },
        { agent: 'Intervention Agent', text: 'Risico op WIA instroom berekend op 85%.', delay: 7000 },
        { agent: 'Intervention Agent', text: 'Advies: Proactief omscholingstraject "Lichter Werk" aanbieden.', delay: 9000, action: true }
    ];

    useEffect(() => {
        setDialogue([]);
        setRiskScore(0);
        setInterventionReady(false);

        let timeouts = [];

        script.forEach((line, index) => {
            const timeout = setTimeout(() => {
                setDialogue(prev => [...prev, line]);
                if (line.agent === 'Intervention Agent' && line.text.includes('85%')) {
                    setRiskScore(85);
                }
                if (line.action) {
                    setInterventionReady(true);
                }
            }, line.delay);
            timeouts.push(timeout);
        });

        return () => timeouts.forEach(clearTimeout);
    }, [activeCase]);

    // Animation Loop for Radar
    useEffect(() => {
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        let animationFrameId;
        let rotation = 0;

        const render = () => {
            const width = canvas.width;
            const height = canvas.height;
            const centerX = width / 2;
            const centerY = height / 2;

            ctx.clearRect(0, 0, width, height);

            // Draw Radar Circles
            ctx.strokeStyle = '#e0e0e0';
            ctx.lineWidth = 1;
            [50, 100, 150, 200].forEach(r => {
                ctx.beginPath();
                ctx.arc(centerX, centerY, r, 0, 2 * Math.PI);
                ctx.stroke();
            });

            // Draw Scanning Line
            rotation += 0.02;
            ctx.save();
            ctx.translate(centerX, centerY);
            ctx.rotate(rotation);

            const gradient = ctx.createLinearGradient(0, 0, 200, 0);
            gradient.addColorStop(0, 'rgba(0, 119, 255, 0)');
            gradient.addColorStop(1, 'rgba(0, 119, 255, 0.2)');

            ctx.fillStyle = gradient;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.arc(0, 0, 200, 0, 0.5);
            ctx.fill();
            ctx.restore();

            // Draw Center (Client)
            ctx.beginPath();
            ctx.arc(centerX, centerY, 30, 0, 2 * Math.PI);
            ctx.fillStyle = riskScore > 70 ? '#ff4d4f' : '#0077FF';
            ctx.fill();
            ctx.fillStyle = 'white';
            ctx.font = '20px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('👤', centerX, centerY + 7);

            // Draw Satellites (Agents)
            const agents = [
                { name: 'Data', angle: 0, color: '#1890ff' },
                { name: 'Medical', angle: (2 * Math.PI) / 3, color: '#52c41a' },
                { name: 'Legal', angle: (4 * Math.PI) / 3, color: '#722ed1' }
            ];

            agents.forEach((agent, i) => {
                const angle = agent.angle + (rotation * 0.5); // Orbit slower
                const x = centerX + Math.cos(angle) * 150;
                const y = centerY + Math.sin(angle) * 150;

                // Connection Line
                ctx.beginPath();
                ctx.moveTo(centerX, centerY);
                ctx.lineTo(x, y);
                ctx.strokeStyle = 'rgba(0,0,0,0.1)';
                ctx.stroke();

                // Node
                ctx.beginPath();
                ctx.arc(x, y, 20, 0, 2 * Math.PI);
                ctx.fillStyle = agent.color;
                ctx.shadowBlur = 10;
                ctx.shadowColor = agent.color;
                ctx.fill();
                ctx.shadowBlur = 0;

                // Label
                ctx.fillStyle = '#333';
                ctx.font = '12px Inter';
                ctx.fillText(agent.name, x, y + 35);
            });

            animationFrameId = requestAnimationFrame(render);
        };

        render();
        return () => cancelAnimationFrame(animationFrameId);
    }, [riskScore]);

    return (
        <div className="intervention-radar-container animate-fade-in">
            <div className="radar-section">
                <canvas ref={canvasRef} width={600} height={500} />
                <div className="risk-gauge">
                    <span className="label">WIA Risico</span>
                    <div className="score" style={{ color: riskScore > 70 ? '#ff4d4f' : '#52c41a' }}>
                        {riskScore}%
                    </div>
                </div>
            </div>

            <div className="dialogue-section">
                <h3>Live Agent Swarm</h3>
                <div className="dialogue-stream">
                    {dialogue.map((line, i) => (
                        <div key={i} className="dialogue-item animate-slide-in">
                            <span className="agent-name">{line.agent}:</span>
                            <span className="message">{line.text}</span>
                        </div>
                    ))}
                    {interventionReady && (
                        <div className="intervention-action animate-pulse">
                            <h4>⚠️ Interventie Voorstel</h4>
                            <p>De Swarm adviseert een proactief omscholingstraject.</p>
                            <div className="btn-group">
                                <button className="btn-approve">✅ Start Traject</button>
                                <button className="btn-reject">❌ Negeer</button>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            <style>{`
                .intervention-radar-container {
                    display: flex;
                    height: 100%;
                    background: white;
                    border-radius: 20px;
                    overflow: hidden;
                    box-shadow: var(--shadow-sm);
                    border: 1px solid var(--border-color);
                }

                .radar-section {
                    flex: 1;
                    position: relative;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    background: #fafafa;
                }

                .risk-gauge {
                    position: absolute;
                    top: 20px;
                    left: 20px;
                    background: white;
                    padding: 16px;
                    border-radius: 12px;
                    box-shadow: var(--shadow-sm);
                    text-align: center;
                }

                .risk-gauge .label {
                    display: block;
                    font-size: 0.9rem;
                    color: var(--text-secondary);
                    margin-bottom: 4px;
                }

                .risk-gauge .score {
                    font-size: 2rem;
                    font-weight: 800;
                }

                .dialogue-section {
                    width: 400px;
                    padding: 24px;
                    border-left: 1px solid var(--border-color);
                    background: white;
                    display: flex;
                    flex-direction: column;
                }

                .dialogue-stream {
                    flex: 1;
                    overflow-y: auto;
                    display: flex;
                    flex-direction: column;
                    gap: 12px;
                    margin-top: 16px;
                }

                .dialogue-item {
                    background: #f8f9fa;
                    padding: 12px;
                    border-radius: 8px;
                    border-left: 3px solid var(--uwv-blue);
                }

                .agent-name {
                    display: block;
                    font-weight: 700;
                    font-size: 0.8rem;
                    color: var(--uwv-blue);
                    margin-bottom: 4px;
                }

                .message {
                    font-size: 0.9rem;
                    color: #333;
                }

                .intervention-action {
                    margin-top: 24px;
                    background: #fff1f0;
                    border: 1px solid #ffccc7;
                    padding: 16px;
                    border-radius: 8px;
                }

                .intervention-action h4 {
                    margin: 0 0 8px 0;
                    color: #cf1322;
                }

                .btn-group {
                    display: flex;
                    gap: 12px;
                    margin-top: 12px;
                }

                .btn-approve {
                    flex: 1;
                    background: #28a745;
                    color: white;
                    border: none;
                    padding: 8px;
                    border-radius: 4px;
                    cursor: pointer;
                    font-weight: 600;
                }

                .btn-reject {
                    flex: 1;
                    background: white;
                    border: 1px solid #d9d9d9;
                    color: #666;
                    padding: 8px;
                    border-radius: 4px;
                    cursor: pointer;
                }
            `}</style>
        </div>
    );
};

export default InterventionRadar;
