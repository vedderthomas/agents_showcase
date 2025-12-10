import React from 'react';

const AnalyticsView = () => {
    return (
        <div className="analytics-view">
            <h2>AI Performance Analytics</h2>

            <div className="stats-grid">
                <div className="stat-card">
                    <h3>Total Cases Processed</h3>
                    <div className="value">1,248</div>
                    <div className="trend positive">+12% this week</div>
                </div>
                <div className="stat-card">
                    <h3>Avg. Handling Time</h3>
                    <div className="value">4.2m</div>
                    <div className="trend positive">-35% vs human only</div>
                </div>
                <div className="stat-card">
                    <h3>Auto-Preparation Rate</h3>
                    <div className="value">88%</div>
                    <div className="trend neutral">Stable</div>
                </div>
                <div className="stat-card">
                    <h3>Customer Satisfaction</h3>
                    <div className="value">4.6/5</div>
                    <div className="trend positive">+0.4 points</div>
                </div>
            </div>

            <div className="charts-container">
                <div className="chart-card">
                    <h3>Case Volume by Type</h3>
                    <div className="chart-placeholder">
                        <div className="bar" style={{ height: '60%' }}><span className="label">WW</span></div>
                        <div className="bar" style={{ height: '40%' }}><span className="label">WIA</span></div>
                        <div className="bar" style={{ height: '30%' }}><span className="label">Bezwaar</span></div>
                    </div>
                </div>
                <div className="chart-card">
                    <h3>Agent Efficiency</h3>
                    <div className="chart-placeholder line-chart">
                        {/* Simplified CSS chart */}
                        <svg viewBox="0 0 100 50" className="line-svg">
                            <polyline points="0,40 20,35 40,20 60,25 80,10 100,5" fill="none" stroke="var(--uwv-blue)" strokeWidth="2" />
                        </svg>
                    </div>
                </div>
            </div>

            <style>{`
        .analytics-view {
          padding: var(--spacing-md);
        }
        .stats-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: var(--spacing-lg);
          margin-bottom: var(--spacing-xl);
        }
        .stat-card {
          background: white;
          padding: var(--spacing-lg);
          border-radius: var(--radius-lg);
          border: 1px solid var(--border-color);
          box-shadow: var(--shadow-sm);
        }
        .stat-card h3 {
          font-size: 0.9rem;
          color: var(--text-secondary);
          margin-bottom: var(--spacing-sm);
        }
        .stat-card .value {
          font-size: 2rem;
          font-weight: 700;
          color: var(--uwv-blue-dark);
        }
        .trend {
          font-size: 0.8rem;
          margin-top: var(--spacing-xs);
        }
        .trend.positive { color: var(--status-success); }
        .trend.neutral { color: var(--text-secondary); }
        
        .charts-container {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: var(--spacing-lg);
        }
        .chart-card {
          background: white;
          padding: var(--spacing-lg);
          border-radius: var(--radius-lg);
          border: 1px solid var(--border-color);
          height: 300px;
        }
        .chart-placeholder {
          height: 200px;
          display: flex;
          align-items: flex-end;
          justify-content: space-around;
          margin-top: var(--spacing-md);
          border-bottom: 1px solid var(--border-color);
        }
        .bar {
          width: 40px;
          background: var(--uwv-blue-light);
          border-radius: var(--radius-sm) var(--radius-sm) 0 0;
          position: relative;
          transition: height 1s;
        }
        .bar:hover { background: var(--uwv-blue); }
        .bar .label {
          position: absolute;
          bottom: -25px;
          left: 50%;
          transform: translateX(-50%);
          font-size: 0.8rem;
          color: var(--text-secondary);
        }
        .line-svg {
          width: 100%;
          height: 100%;
        }
      `}</style>
        </div>
    );
};

export default AnalyticsView;
