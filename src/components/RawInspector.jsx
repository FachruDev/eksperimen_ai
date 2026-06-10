import React, { useState, useRef, useEffect } from 'react';
import { Send, Terminal, Clock, Activity, Settings2, Code2 } from 'lucide-react';
import { fetchRawAIResponse } from '../services/api';
import './raw.css';

const RawInspector = ({ globalModel }) => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [temperature, setTemperature] = useState(0.7);
  
  const [latestRequest, setLatestRequest] = useState(null);
  const [latestResponse, setLatestResponse] = useState(null);
  const [metrics, setMetrics] = useState(null);

  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg = { role: 'user', content: input };
    const newMessages = [...messages, userMsg];
    
    setMessages(newMessages);
    setInput('');
    setIsLoading(true);
    setLatestRequest(null);
    setLatestResponse(null);
    setMetrics(null);

    const payload = {
      model: globalModel,
      messages: newMessages,
      temperature: temperature,
      max_tokens: 1000
    };

    setLatestRequest(payload);

    const result = await fetchRawAIResponse(payload);
    
    setLatestResponse(result.data);
    setMetrics({
       latency: result.latency,
       status: result.status,
       success: result.success
    });

    if (result.success && result.data?.choices?.length > 0) {
       const assistantReply = result.data.choices[0].message;
       setMessages(prev => [...prev, assistantReply]);
    } else {
       setMessages(prev => [...prev, { role: 'assistant', content: '⚠️ API Error (See Raw Response Panel)' }]);
    }

    setIsLoading(false);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="view-container raw-container">
      <div className="view-header" style={{ justifyContent: 'space-between', padding: '16px 24px' }}>
        <h2 className="gradient-text" style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Code2 /> Raw API Inspector
        </h2>
        
        {metrics && (
          <div style={{ display: 'flex', gap: '16px' }}>
            <div className="metric-badge">
               <Clock size={16} /> {metrics.latency} ms
            </div>
            <div className={`metric-badge ${metrics.success ? 'success' : 'error'}`}>
               <Activity size={16} /> Status: {metrics.status}
            </div>
            {latestResponse?.usage && (
              <div className="metric-badge tokens">
                 <Terminal size={16} /> {latestResponse.usage.total_tokens} Tokens
              </div>
            )}
          </div>
        )}
      </div>

      <div className="raw-split-layout">
        {/* Left Side: Normal Chat UI */}
        <div className="raw-chat-side glass-panel">
           <div className="raw-chat-header">
              <span className="text-muted" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                 <Settings2 size={16}/> Temp: {temperature}
              </span>
              <input 
                type="range" 
                min="0" max="2" step="0.1" 
                value={temperature} 
                onChange={(e) => setTemperature(parseFloat(e.target.value))}
                style={{ width: '100px' }}
              />
           </div>
           
           <div className="raw-messages-container">
             {messages.length === 0 && (
               <div className="empty-state text-muted">
                  Send a message to see the raw API magic happen.
               </div>
             )}
             {messages.map((msg, idx) => (
               <div key={idx} className={`message ${msg.role}`}>
                 <div className="message-content" style={{ whiteSpace: 'pre-wrap' }}>{msg.content}</div>
               </div>
             ))}
             {isLoading && (
               <div className="message assistant">
                 <div className="typing-indicator"><span className="dot"></span><span className="dot"></span><span className="dot"></span></div>
               </div>
             )}
             <div ref={messagesEndRef} />
           </div>

           <div className="chat-input-wrapper">
             <textarea 
               value={input}
               onChange={(e) => setInput(e.target.value)}
               onKeyDown={handleKeyPress}
               placeholder="Type a message..."
               rows={1}
               disabled={isLoading}
             />
             <button className="btn" onClick={handleSend} disabled={isLoading || !input.trim()} style={{ padding: '12px' }}>
               <Send size={20} />
             </button>
           </div>
        </div>

        {/* Right Side: Raw JSON Logs */}
        <div className="raw-log-side">
           <div className="log-panel request-panel glass-panel">
              <div className="log-panel-header">
                 <span>🚀 Outgoing Payload (Request)</span>
              </div>
              <pre className="json-viewer">
                 {latestRequest ? JSON.stringify(latestRequest, null, 2) : '// Waiting for request...'}
              </pre>
           </div>
           
           <div className="log-panel response-panel glass-panel">
              <div className="log-panel-header">
                 <span>📥 Incoming Payload (Response)</span>
              </div>
              <pre className="json-viewer">
                 {latestResponse ? JSON.stringify(latestResponse, null, 2) : '// Waiting for response...'}
              </pre>
           </div>
        </div>
      </div>
    </div>
  );
};

export default RawInspector;
