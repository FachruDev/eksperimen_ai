import React from 'react';
import { MessageSquare, Terminal, Lightbulb } from 'lucide-react';
import './components.css'; // We will create this

const Dashboard = ({ setActiveView }) => {
  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <h1 className="gradient-text">Welcome back, Creator.</h1>
        <p className="text-muted">What would you like to build today with Minimax AI?</p>
      </header>

      <div className="dashboard-grid">
        <div className="card glass-panel" onClick={() => setActiveView('chat')}>
          <div className="card-icon" style={{ background: 'rgba(139, 92, 246, 0.2)', color: '#8b5cf6' }}>
            <MessageSquare size={32} />
          </div>
          <h3>Persona Chat Hub</h3>
          <p className="text-muted">Interact with highly customized AI personas powered by Minimax roleplay models.</p>
        </div>

        <div className="card glass-panel" onClick={() => setActiveView('playground')}>
          <div className="card-icon" style={{ background: 'rgba(236, 72, 153, 0.2)', color: '#ec4899' }}>
            <Terminal size={32} />
          </div>
          <h3>Developer Playground</h3>
          <p className="text-muted">Test prompts, tweak parameters, and explore raw model outputs.</p>
        </div>

        <div className="card glass-panel" onClick={() => setActiveView('studio')}>
          <div className="card-icon" style={{ background: 'rgba(16, 185, 129, 0.2)', color: '#10b981' }}>
            <Lightbulb size={32} />
          </div>
          <h3>Creative Studio</h3>
          <p className="text-muted">One-click AI tools for coding, writing, and brainstorming.</p>
        </div>
      </div>

      <div className="system-status glass-panel">
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div className="status-dot"></div>
          <span style={{ fontWeight: 600 }}>API Proxy Status: Online</span>
        </div>
        <div className="text-muted" style={{ fontSize: '0.9rem', marginTop: '8px' }}>
          Connected to joinbareng.com AI Proxy (Models: minimax-m3, minimax-m2.7-highspeed)
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
