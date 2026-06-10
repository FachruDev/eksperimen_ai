import React, { useState } from 'react';
import { PenTool, Code, Sparkles, Layout } from 'lucide-react';
import { fetchAIResponse } from '../services/api';

const tools = [
  { id: 'explain_code', name: 'Code Explainer', icon: Code, color: '#3b82f6', prompt: 'Explain the following code snippet clearly step by step:\n\n' },
  { id: 'copywrite', name: 'Copywriter', icon: PenTool, color: '#ec4899', prompt: 'Write a catchy, highly engaging copywriting ad for the following product:\n\n' },
  { id: 'brainstorm', name: 'Brainstorm Board', icon: Sparkles, color: '#f59e0b', prompt: 'Give me 10 crazy, out-of-the-box ideas for the following topic:\n\n' },
];

const CreativeStudio = ({ globalModel }) => {
  const [activeTool, setActiveTool] = useState(tools[0]);
  const [input, setInput] = useState('');
  const [result, setResult] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleGenerate = async () => {
    if (!input.trim()) return;
    setIsLoading(true);
    setResult('');
    
    try {
      const messages = [
        { role: 'system', content: 'You are an expert creative assistant.' },
        { role: 'user', content: activeTool.prompt + input }
      ];
      const res = await fetchAIResponse(messages, globalModel);
      setResult(res);
    } catch (error) {
      setResult(`Error: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="view-container">
      <div className="view-header">
        <h2 className="gradient-text" style={{ margin: 0 }}>Creative Studio</h2>
      </div>

      <div style={{ display: 'flex', gap: '24px', padding: '32px', borderBottom: '1px solid var(--glass-border)' }}>
        {tools.map(tool => {
          const Icon = tool.icon;
          const isActive = activeTool.id === tool.id;
          return (
            <div 
              key={tool.id} 
              className="glass-panel"
              style={{ 
                padding: '16px 24px', 
                cursor: 'pointer', 
                display: 'flex', 
                alignItems: 'center', 
                gap: '12px',
                border: isActive ? `1px solid ${tool.color}` : '1px solid var(--glass-border)',
                background: isActive ? `${tool.color}22` : 'var(--glass-bg)'
              }}
              onClick={() => {
                setActiveTool(tool);
                setResult('');
              }}
            >
              <Icon color={tool.color} />
              <span style={{ fontWeight: 600 }}>{tool.name}</span>
            </div>
          );
        })}
      </div>

      <div className="split-view">
        <div className="split-left">
          <div className="form-group" style={{ flexGrow: 1 }}>
            <label>Input for {activeTool.name}</label>
            <textarea 
              style={{ flexGrow: 1, resize: 'none' }}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Paste your code, product name, or topic here..."
            />
          </div>

          <button className="btn" onClick={handleGenerate} disabled={isLoading || !input.trim()}>
            <Layout size={18} />
            {isLoading ? 'Generating...' : 'Generate Magic'}
          </button>
        </div>

        <div className="split-right">
          <div style={{ fontWeight: 600, color: 'var(--text-muted)', marginBottom: '16px' }}>Result</div>
          {isLoading && (
            <div className="status-dot" style={{ width: '12px', height: '12px', margin: '20px auto' }}></div>
          )}
          {!isLoading && result && (
            <div className="glass-panel" style={{ padding: '24px', whiteSpace: 'pre-wrap', lineHeight: 1.6 }}>
              {result}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CreativeStudio;
