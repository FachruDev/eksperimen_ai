import React, { useState, useRef, useEffect } from 'react';
import { Activity, Beaker, Check, Zap, ArrowRight, Play } from 'lucide-react';
import { fetchAIResponse } from '../services/api';
import './refinery.css';

const MAX_ITERATIONS = 3;

const PromptRefinery = ({ globalModel }) => {
  const [basePrompt, setBasePrompt] = useState('write a horror story about AI');
  const [refinedPrompt, setRefinedPrompt] = useState('');
  const [logs, setLogs] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [tokensBurned, setTokensBurned] = useState(0);
  
  const addLog = (msg, type = 'info') => {
    setLogs(prev => [...prev, { text: msg, type }]);
  };

  const runRefinery = async () => {
    if (!basePrompt.trim() || isProcessing) return;
    
    setIsProcessing(true);
    setLogs([]);
    setRefinedPrompt('');
    setTokensBurned(0);
    
    addLog('Initializing Genetic Prompt Algorithm...', 'system');
    
    let currentBestPrompt = basePrompt;
    let totalTokens = 0;

    for (let i = 1; i <= MAX_ITERATIONS; i++) {
      if (!isProcessing) break;
      addLog(`[Iteration ${i}/${MAX_ITERATIONS}] Starting mutation phase...`, 'system');
      
      // Step 1: Generate 3 variations (Concurrent calls = high token burn)
      addLog('Spinning up 3 AI Agents to generate variations concurrently...', 'process');
      const variationsPromises = Array(3).fill(0).map((_, idx) => {
        const payload = [
          { role: 'system', content: 'You are a Master Prompt Engineer. Take the user\'s prompt and improve it by adding context, persona, structure, and constraints. Output ONLY the new prompt.' },
          { role: 'user', content: `Base prompt: "${currentBestPrompt}". Create variation #${idx + 1}. Make it unique.` }
        ];
        return fetchAIResponse(payload, globalModel, 0.9, 300);
      });

      let variations = [];
      try {
        variations = await Promise.all(variationsPromises);
        addLog('Successfully generated 3 prompt variations.', 'success');
        
        // Calculate tokens roughly
        const approxTokens = 3 * (Math.floor(currentBestPrompt.length / 4) + 200);
        totalTokens += approxTokens;
        setTokensBurned(totalTokens);
      } catch (err) {
        addLog('Error during mutation: ' + err.message, 'error');
        break;
      }

      // Step 2: Critic Agent evaluates them
      addLog('Summoning The Critic AI to evaluate variations...', 'process');
      const criticPayload = [
        { role: 'system', content: 'You are a strict Prompt Evaluation AI. Review the following 3 prompts. Choose the absolute best one that will yield the most detailed and high-quality response from an LLM. Return ONLY the text of the winning prompt without any extra commentary.' },
        { role: 'user', content: `Prompt 1: ${variations[0]}\n\nPrompt 2: ${variations[1]}\n\nPrompt 3: ${variations[2]}` }
      ];

      try {
        const winner = await fetchAIResponse(criticPayload, globalModel, 0.4, 400);
        currentBestPrompt = winner;
        addLog(`Critic has selected the best candidate.`, 'success');
        
        const approxTokens = Math.floor(criticPayload[1].content.length / 4) + 200;
        totalTokens += approxTokens;
        setTokensBurned(totalTokens);
      } catch (err) {
        addLog('Error during critique: ' + err.message, 'error');
        break;
      }
    }

    // Step 3: Final Polish
    if (isProcessing) {
      addLog('Running final polish on the God-Tier Prompt...', 'process');
      const finalPayload = [
        { role: 'system', content: 'You are the Ultimate Prompt Refiner. Format the provided prompt beautifully with Markdown, bolding key constraints and sections (like Persona, Context, Task, Constraints). Do not change the core instruction.' },
        { role: 'user', content: currentBestPrompt }
      ];

      try {
        const finalPrompt = await fetchAIResponse(finalPayload, globalModel, 0.3, 500);
        setRefinedPrompt(finalPrompt);
        addLog('Process Complete! Your God-Tier Prompt is ready.', 'success');
        
        totalTokens += Math.floor(currentBestPrompt.length / 4) + 200;
        setTokensBurned(totalTokens);
      } catch (err) {
         addLog('Error during final polish: ' + err.message, 'error');
      }
    }

    setIsProcessing(false);
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(refinedPrompt);
    addLog('Prompt copied to clipboard!', 'success');
  };

  return (
    <div className="view-container">
      <div className="view-header" style={{ justifyContent: 'space-between' }}>
        <h2 className="gradient-text" style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Activity /> God-Tier Prompt Refinery
        </h2>
        
        <div className="token-burner" style={{ background: 'rgba(139, 92, 246, 0.1)', border: '1px solid rgba(139, 92, 246, 0.3)' }}>
          <Beaker color="#8b5cf6" className={isProcessing ? 'spin-animate' : ''} />
          <span style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#8b5cf6' }}>
            {tokensBurned.toLocaleString()} Tokens Mutated
          </span>
        </div>
      </div>

      <div className="refinery-layout">
        <div className="refinery-input-area glass-panel">
          <h3>Raw Input</h3>
          <p className="text-muted" style={{ fontSize: '0.9rem', marginBottom: '20px' }}>
            Enter a basic, terrible prompt. Our genetic AI loop will mutate, critique, and evolve it into a masterpiece.
          </p>
          
          <textarea 
            className="base-prompt-input"
            value={basePrompt}
            onChange={(e) => setBasePrompt(e.target.value)}
            disabled={isProcessing}
            rows={5}
            placeholder="Type your basic prompt here..."
          />

          <button 
            className="btn refinery-run-btn" 
            onClick={runRefinery} 
            disabled={isProcessing || !basePrompt.trim()}
          >
            <Play size={20} />
            {isProcessing ? 'Mutating Prompt...' : 'Evolve Prompt (Massive API Burn)'}
          </button>

          <div className="refinery-logs">
            <h4 style={{ color: 'var(--text-muted)', marginBottom: '12px' }}>Reactor Logs</h4>
            <div className="log-container">
              {logs.map((log, idx) => (
                <div key={idx} className={`log-entry ${log.type}`}>
                  <ArrowRight size={14} />
                  <span>{log.text}</span>
                </div>
              ))}
              {isProcessing && (
                <div className="log-entry process">
                  <ArrowRight size={14} />
                  <span className="typing-indicator"><span className="dot"></span><span className="dot"></span><span className="dot"></span></span>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="refinery-output-area">
          <div className="output-header">
             <h3 className="gradient-text" style={{ margin: 0 }}>The God-Tier Prompt</h3>
             {refinedPrompt && (
               <button className="btn btn-secondary" onClick={copyToClipboard}>
                 <Check size={16} /> Copy
               </button>
             )}
          </div>
          
          <div className="refined-prompt-display glass-panel">
            {!refinedPrompt && !isProcessing && (
              <div style={{ textAlign: 'center', marginTop: '100px', color: 'var(--text-muted)' }}>
                 <Zap size={64} opacity={0.2} style={{ marginBottom: '16px' }}/>
                 <h2>Awaiting Input</h2>
                 <p>Start the mutation process to forge your ultimate prompt.</p>
              </div>
            )}
            
            {refinedPrompt && (
              <div className="markdown-viewer" style={{ whiteSpace: 'pre-wrap' }}>
                {refinedPrompt}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PromptRefinery;
