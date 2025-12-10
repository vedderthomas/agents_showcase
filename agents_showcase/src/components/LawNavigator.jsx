import React, { useEffect, useRef, useState } from 'react';
import { mockLaws, getRelevantLaws } from '../data/mockLaws';
import '../styles/ModernTheme.css';

const LawNavigator = ({ activeCase }) => {
    const canvasRef = useRef(null);
    const [selectedNode, setSelectedNode] = useState(null);
    const [highlightedNodes, setHighlightedNodes] = useState([]);

    useEffect(() => {
        if (activeCase) {
            const relevant = getRelevantLaws(activeCase.type);
            setHighlightedNodes(relevant);

            // Auto-select the most specific law (last one)
            if (relevant.length > 0) {
                const lastId = relevant[relevant.length - 1];
                const node = mockLaws.nodes.find(n => n.id === lastId);
                setSelectedNode(node);
            }
        }
    }, [activeCase]);

    useEffect(() => {
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        let animationFrameId;

        const render = () => {
            const width = canvas.width;
            const height = canvas.height;
            ctx.clearRect(0, 0, width, height);

            // Simple Force-Directed Layout Simulation (Static positions for now for stability)
            const nodePositions = {
                'WW': { x: width * 0.2, y: height * 0.5 },
                'WIA': { x: width * 0.5, y: height * 0.2 },
                'WAZO': { x: width * 0.8, y: height * 0.5 },
                'BW': { x: width * 0.5, y: height * 0.8 },

                'WW_H1': { x: width * 0.1, y: height * 0.4 },
                'WW_H2': { x: width * 0.3, y: height * 0.4 },
                'WW_Art16': { x: width * 0.25, y: height * 0.3 },
                'WW_Art17': { x: width * 0.35, y: height * 0.3 },
                'WW_Art24': { x: width * 0.3, y: height * 0.25 },

                'WIA_H2': { x: width * 0.6, y: height * 0.25 },
                'WIA_Art4': { x: width * 0.65, y: height * 0.15 },
                'WIA_Art5': { x: width * 0.75, y: height * 0.2 },

                'WAZO_H3': { x: width * 0.7, y: height * 0.6 },
                'WAZO_Art3_1': { x: width * 0.65, y: height * 0.7 },
                'WAZO_Art3_2': { x: width * 0.75, y: height * 0.7 }
            };

            // Draw Links
            mockLaws.links.forEach(link => {
                const start = nodePositions[link.source];
                const end = nodePositions[link.target];

                if (start && end) {
                    ctx.beginPath();
                    ctx.moveTo(start.x, start.y);
                    ctx.lineTo(end.x, end.y);
                    ctx.strokeStyle = '#e0e0e0';
                    ctx.lineWidth = 1;

                    // Highlight link if both nodes are highlighted
                    if (highlightedNodes.includes(link.source) && highlightedNodes.includes(link.target)) {
                        ctx.strokeStyle = '#0077FF';
                        ctx.lineWidth = 2;
                    }

                    ctx.stroke();
                }
            });

            // Draw Nodes
            mockLaws.nodes.forEach(node => {
                const pos = nodePositions[node.id];
                if (pos) {
                    const isHighlighted = highlightedNodes.includes(node.id);
                    const isSelected = selectedNode?.id === node.id;

                    ctx.beginPath();
                    ctx.arc(pos.x, pos.y, node.type === 'law' ? 20 : 10, 0, 2 * Math.PI);

                    if (isSelected) {
                        ctx.fillStyle = '#0077FF';
                        ctx.shadowBlur = 15;
                        ctx.shadowColor = 'rgba(0, 119, 255, 0.5)';
                    } else if (isHighlighted) {
                        ctx.fillStyle = '#4dabf7'; // Lighter blue
                        ctx.shadowBlur = 0;
                    } else {
                        ctx.fillStyle = '#e0e0e0';
                        ctx.shadowBlur = 0;
                    }

                    ctx.fill();

                    // Label
                    if (node.type === 'law' || isHighlighted) {
                        ctx.fillStyle = '#333';
                        ctx.font = isSelected ? 'bold 14px Inter' : '12px Inter';
                        ctx.textAlign = 'center';
                        ctx.fillText(node.label, pos.x, pos.y + 35);
                    }
                }
            });

            animationFrameId = requestAnimationFrame(render);
        };

        render();

        return () => cancelAnimationFrame(animationFrameId);
    }, [highlightedNodes, selectedNode]);

    return (
        <div className="law-navigator-container animate-fade-in">
            <div className="navigator-sidebar">
                <h3>Wetten Navigator</h3>
                <p className="subtitle">AI Compliance & Reasoning</p>

                {selectedNode ? (
                    <div className="node-details animate-slide-in">
                        <div className="detail-header">
                            <span className="badge">{selectedNode.type}</span>
                            <h4>{selectedNode.label}</h4>
                        </div>
                        <div className="detail-content">
                            <p><strong>Status:</strong> <span className="status-valid">Toepasbaar</span></p>
                            <p>Deze wet is automatisch geselecteerd door de Legal Agent op basis van de casus data.</p>
                            <div className="reasoning-box">
                                <h5>AI Redenering:</h5>
                                <p>"De aanvrager voldoet aan de voorwaarden gesteld in {selectedNode.label} gezien de arbeidsduur van 36 weken."</p>
                            </div>
                        </div>
                    </div>
                ) : (
                    <p className="placeholder-text">Selecteer een wet of start de simulatie om de AI te zien navigeren.</p>
                )}
            </div>

            <div className="navigator-canvas-wrapper">
                <canvas
                    ref={canvasRef}
                    width={800}
                    height={600}
                    className="navigator-canvas"
                />
                <div className="overlay-stats">
                    <div className="stat-item">
                        <span className="label">Wetten Geïndexeerd</span>
                        <span className="value">12.405</span>
                    </div>
                    <div className="stat-item">
                        <span className="label">Zoeksnelheid</span>
                        <span className="value">45ms</span>
                    </div>
                </div>
            </div>

            <style>{`
                .law-navigator-container {
                    display: flex;
                    height: 100%;
                    background: white;
                    border-radius: 20px;
                    overflow: hidden;
                    box-shadow: var(--shadow-sm);
                    border: 1px solid var(--border-color);
                }

                .navigator-sidebar {
                    width: 300px;
                    padding: 24px;
                    border-right: 1px solid var(--border-color);
                    background: #f8f9fa;
                    display: flex;
                    flex-direction: column;
                }

                .navigator-sidebar h3 {
                    margin: 0 0 4px 0;
                    color: var(--text-primary);
                }

                .subtitle {
                    color: var(--text-secondary);
                    font-size: 0.9rem;
                    margin-bottom: 24px;
                }

                .node-details {
                    background: white;
                    padding: 20px;
                    border-radius: 12px;
                    box-shadow: var(--shadow-sm);
                    border: 1px solid var(--border-color);
                }

                .detail-header {
                    margin-bottom: 16px;
                }

                .badge {
                    background: var(--uwv-blue);
                    color: white;
                    padding: 4px 8px;
                    border-radius: 4px;
                    font-size: 0.7rem;
                    text-transform: uppercase;
                    font-weight: 600;
                }

                .detail-header h4 {
                    margin: 8px 0 0 0;
                    font-size: 1.1rem;
                }

                .detail-content p {
                    font-size: 0.9rem;
                    color: var(--text-secondary);
                    line-height: 1.5;
                    margin-bottom: 12px;
                }

                .status-valid {
                    color: #28a745;
                    font-weight: 600;
                }

                .reasoning-box {
                    background: #e3f2fd;
                    padding: 12px;
                    border-radius: 8px;
                    margin-top: 16px;
                    border-left: 3px solid var(--uwv-blue);
                }

                .reasoning-box h5 {
                    margin: 0 0 8px 0;
                    color: var(--uwv-blue);
                    font-size: 0.85rem;
                }

                .reasoning-box p {
                    margin: 0;
                    font-size: 0.85rem;
                    color: #333;
                    font-style: italic;
                }

                .navigator-canvas-wrapper {
                    flex: 1;
                    position: relative;
                    background: #fafafa;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    overflow: hidden;
                }

                .navigator-canvas {
                    width: 100%;
                    height: 100%;
                }

                .overlay-stats {
                    position: absolute;
                    bottom: 20px;
                    right: 20px;
                    display: flex;
                    gap: 16px;
                }

                .stat-item {
                    background: rgba(255, 255, 255, 0.9);
                    padding: 8px 16px;
                    border-radius: 8px;
                    backdrop-filter: blur(4px);
                    border: 1px solid var(--border-color);
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                }

                .stat-item .label {
                    font-size: 0.7rem;
                    color: var(--text-secondary);
                    text-transform: uppercase;
                }

                .stat-item .value {
                    font-size: 1.1rem;
                    font-weight: 700;
                    color: var(--text-primary);
                }
            `}</style>
        </div>
    );
};

export default LawNavigator;
