import React, { useState } from 'react';
import { Play } from 'lucide-react';
import { fetchAIResponse } from '../services/api';

const models = [
  'minimax-m3',
  'minimax-m2.7-highspeed',
  'minimax-m2.7',
  'minimax-m2.5-highspeed',
  'gpt-5.5'
];

const Playground = () => {
  const [prompt, setPrompt] = useState('Explain quantum computing like I am 5 years old.');
  const [model, setModel] = useState(models[0]);
  const [temperature, setTemperature] = useState(0.7);
  const [output, setOutput] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleRun = async () => {
    if (!prompt.trim()) return;
    setIsLoading(true);
    setOutput('');
    
    try {
      const messages = [{ role: 'user', content: prompt }];
      const result = await fetchAIResponse(messages, model, parseFloat(temperature));
      setOutput(result);
    } catch (error) {
      setOutput(`Error: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="view-container">
      <div className="view-header">
        <h2 className="gradient-text" style={{ margin: 0 }}>Developer Playground</h2>
      </div>

      <div className="split-view">
        <div className="split-left">
          <div className="form-group">
            <label>Model</label>
            <select value={model} onChange={(e) => setModel(e.target.value)}>
              {models.map(m => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>

          <div className="form-group">
            <label>Temperature: {temperature}</label>
            <input 
              type="range" 
              min="0" max="2" step="0.1" 
              value={temperature} 
              onChange={(e) => setTemperature(e.target.value)} 
            />
          </div>

          <div className="form-group" style={{ flexGrow: 1 }}>
            <label>Prompt</label>
            <textarea 
              style={{ flexGrow: 1, resize: 'none' }}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Enter your prompt here..."
            />
          </div>

          <button className="btn" onClick={handleRun} disabled={isLoading}>
            <Play size={18} />
            {isLoading ? 'Running...' : 'Run Completion'}
          </button>
        </div>

        <div className="split-right">
          <div style={{ fontWeight: 600, color: 'var(--text-muted)', marginBottom: '16px' }}>Output</div>
          {isLoading && (
            <div className="status-dot" style={{ width: '12px', height: '12px', margin: '20px auto' }}></div>
          )}
          {!isLoading && output && (
            <div style={{ whiteSpace: 'pre-wrap', lineHeight: 1.6 }}>
              {output}
            </div>
          )}
          {!isLoading && !output && (
            <div className="text-muted" style={{ textAlign: 'center', marginTop: '40px' }}>
              Run the model to see output here.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Playground;
