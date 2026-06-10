import React, { useState } from 'react';
import { Users, Lightbulb, TrendingUp, Zap } from 'lucide-react';
import { fetchAIResponse } from '../services/api';
import './focusgroup.css';

const personas = [
  { id: 'investor', name: 'Shark Investor', role: 'Venture Capitalist', icon: '🦈', color: '#3b82f6', prompt: 'You are a ruthless but smart Venture Capitalist. Evaluate the idea purely on scalability, market size, and ROI. Be highly critical but fair. Limit response to 3 sentences.' },
  { id: 'genz', name: 'Gen-Z Critic', role: 'Trend Setter', icon: '📱', color: '#ec4899', prompt: 'You are a savage Gen-Z teenager who lives on TikTok. React to this idea. Is it cringe, mid, or actually lit? Use gen-z slang. Limit response to 3 sentences.' },
  { id: 'marketer', name: 'Marketing Guru', role: 'CMO', icon: '📣', color: '#f59e0b', prompt: 'You are a senior Marketing Guru. Focus on how to sell this idea, the target audience, and the branding hook. Find the marketing flaw. Limit response to 3 sentences.' },
  { id: 'dev', name: 'Tech Bro', role: 'Senior Engineer', icon: '💻', color: '#10b981', prompt: 'You are a cynical Senior Software Engineer. You hate complex architectures and buzzwords. Point out the technical hurdles or execution risks. Limit response to 3 sentences.' },
  { id: 'optimist', name: 'The Optimist', role: 'Early Adopter', icon: '🌟', color: '#8b5cf6', prompt: 'You are an overly enthusiastic Early Adopter. Find the best possible use case for this idea and praise it, but suggest one cool feature to add. Limit response to 3 sentences.' }
];

const FocusGroup = ({ globalModel }) => {
  const [idea, setIdea] = useState('An AI-powered dating app for introvert programmers that uses GitHub commit history to match them.');
  const [reactions, setReactions] = useState({});
  const [isSimulating, setIsSimulating] = useState(false);
  const [tokensBurned, setTokensBurned] = useState(0);

  const runSimulation = async () => {
    if (!idea.trim()) return;
    setIsSimulating(true);
    setReactions({});
    setTokensBurned(0);

    // Initialize all as loading
    const initialReactions = {};
    personas.forEach(p => initialReactions[p.id] = { status: 'loading', text: '' });
    setReactions(initialReactions);

    // Run concurrently to burn tokens massively and get fast results
    const promises = personas.map(async (persona) => {
      try {
        const payload = [
          { role: 'system', content: persona.prompt },
          { role: 'user', content: `The Idea: "${idea}"\n\nGive me your reaction.` }
        ];

        const response = await fetchAIResponse(payload, globalModel, 0.8, 150);
        
        // Approx tokens
        const inputChars = payload.map(m => m.content).join('').length;
        const outputChars = response.length;
        const approxTokens = Math.floor((inputChars + outputChars) / 4);
        
        setTokensBurned(prev => prev + approxTokens);

        setReactions(prev => ({
          ...prev,
          [persona.id]: { status: 'done', text: response }
        }));
      } catch (error) {
        setReactions(prev => ({
          ...prev,
          [persona.id]: { status: 'error', text: 'Error fetching reaction.' }
        }));
      }
    });

    await Promise.all(promises);
    setIsSimulating(false);
  };

  return (
    <div className="view-container">
      <div className="view-header" style={{ justifyContent: 'space-between' }}>
        <h2 className="gradient-text" style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Users /> Virtual Focus Group
        </h2>
        
        <div className="token-burner" style={{ background: 'rgba(245, 158, 11, 0.1)', border: '1px solid rgba(245, 158, 11, 0.3)' }}>
          <Zap color="#f59e0b" className={isSimulating ? 'flame-animate' : ''} />
          <span style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#f59e0b' }}>
            {tokensBurned.toLocaleString()} Tokens Burned
          </span>
        </div>
      </div>

      <div className="fg-layout">
        <div className="fg-sidebar glass-panel">
          <h3>The Pitch Room</h3>
          <p className="text-muted" style={{ fontSize: '0.9rem', marginBottom: '20px' }}>
            Present your idea to 5 distinct AI personas simultaneously. 
            They will dissect it from every angle in real-time.
          </p>
          
          <div className="form-group" style={{ marginTop: '20px' }}>
            <label>Your Idea / Concept</label>
            <textarea 
              value={idea}
              onChange={(e) => setIdea(e.target.value)}
              disabled={isSimulating}
              rows={5}
              placeholder="Pitch your wildest idea here..."
            />
          </div>

          <button 
            className="btn fg-run-btn" 
            onClick={runSimulation} 
            disabled={isSimulating || !idea.trim()}
            style={{ width: '100%', marginTop: '20px', padding: '16px' }}
          >
            <Lightbulb size={20} />
            {isSimulating ? 'Gathering Feedback...' : 'Simulate Reactions (5x API Calls)'}
          </button>
        </div>

        <div className="fg-content">
          {Object.keys(reactions).length === 0 ? (
            <div className="fg-empty-state">
              <TrendingUp size={64} opacity={0.2} />
              <h2>Ready to Validate?</h2>
              <p>Type your idea and hit simulate. Watch your tokens burn as 5 AI models react concurrently!</p>
            </div>
          ) : (
            <div className="fg-grid">
              {personas.map(persona => {
                const reaction = reactions[persona.id];
                return (
                  <div key={persona.id} className="fg-card glass-panel" style={{ borderTop: `4px solid ${persona.color}` }}>
                    <div className="fg-card-header">
                      <div className="fg-avatar" style={{ background: `${persona.color}22`, border: `1px solid ${persona.color}55` }}>
                        {persona.icon}
                      </div>
                      <div>
                        <h4 style={{ margin: 0, color: persona.color }}>{persona.name}</h4>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{persona.role}</div>
                      </div>
                    </div>
                    
                    <div className="fg-card-body">
                      {reaction?.status === 'loading' && (
                        <div className="typing-indicator" style={{ padding: '20px 0' }}>
                          <span className="dot"></span>
                          <span className="dot"></span>
                          <span className="dot"></span>
                        </div>
                      )}
                      {reaction?.status === 'done' && (
                        <p style={{ margin: 0, lineHeight: 1.6, fontSize: '0.95rem' }}>"{reaction.text}"</p>
                      )}
                      {reaction?.status === 'error' && (
                        <p style={{ margin: 0, color: '#ef4444' }}>{reaction.text}</p>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default FocusGroup;
