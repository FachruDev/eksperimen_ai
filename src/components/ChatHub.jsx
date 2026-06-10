import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Sparkles } from 'lucide-react';
import { fetchAIResponse } from '../services/api';

const personas = [
  { id: 'assistant', name: 'AI Assistant', icon: Bot, prompt: 'You are a helpful, smart, and friendly AI assistant.' },
  { id: 'programmer', name: 'Expert Programmer', icon: Terminal, prompt: 'You are an expert programmer. You write clean, efficient, and well-documented code. You explain concepts clearly.' },
  { id: 'writer', name: 'Creative Writer', icon: Sparkles, prompt: 'You are a highly creative writer. You use vivid imagery, engaging hooks, and eloquent language.' },
];

// Reusing terminal icon from lucide
import { Terminal } from 'lucide-react';

const ChatHub = ({ globalModel }) => {
  const [activePersona, setActivePersona] = useState(personas[0]);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Reset messages when persona changes
  useEffect(() => {
    setMessages([{ role: 'system', content: activePersona.prompt }]);
  }, [activePersona]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMsg = { role: 'user', content: input };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput('');
    setIsLoading(true);

    try {
      // Filter out system messages if API doesn't support them well, but Minimax supports system role.
      const reply = await fetchAIResponse(newMessages, globalModel);
      setMessages([...newMessages, { role: 'assistant', content: reply }]);
    } catch (error) {
      setMessages([...newMessages, { role: 'assistant', content: `Error: ${error.message}` }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const displayMessages = messages.filter(m => m.role !== 'system');

  return (
    <div className="view-container">
      <div className="view-header">
        <h2 className="gradient-text" style={{ margin: 0 }}>Persona Chat Hub</h2>
        <div className="text-muted">Model: {globalModel}</div>
      </div>

      <div className="chat-container">
        <div className="chat-sidebar">
          <div style={{ fontWeight: 600, marginBottom: '8px', color: 'var(--text-muted)' }}>Select Persona</div>
          {personas.map(p => {
            const Icon = p.icon;
            return (
              <div
                key={p.id}
                className={`persona-item ${activePersona.id === p.id ? 'active' : ''}`}
                onClick={() => setActivePersona(p)}
              >
                <Icon size={20} />
                <span>{p.name}</span>
              </div>
            );
          })}
        </div>

        <div className="chat-area">
          <div className="messages">
            {displayMessages.length === 0 && (
              <div style={{ textAlign: 'center', marginTop: '100px', color: 'var(--text-muted)' }}>
                <div style={{ marginBottom: '16px' }}><Bot size={48} opacity={0.5} /></div>
                <h3>Start a conversation with {activePersona.name}</h3>
              </div>
            )}
            
            {displayMessages.map((msg, idx) => (
              <div key={idx} className={`message ${msg.role}`}>
                <div className="avatar">
                  {msg.role === 'user' ? <User size={20} /> : <Bot size={20} />}
                </div>
                <div className="message-bubble">
                  {/* Basic text rendering, in a real app use React Markdown */}
                  {msg.content.split('\n').map((line, i) => (
                    <React.Fragment key={i}>
                      {line}
                      <br />
                    </React.Fragment>
                  ))}
                </div>
              </div>
            ))}
            
            {isLoading && (
              <div className="message assistant">
                <div className="avatar"><Bot size={20} /></div>
                <div className="message-bubble" style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <div className="status-dot" style={{ width: '8px', height: '8px', animationDelay: '0s' }}></div>
                  <div className="status-dot" style={{ width: '8px', height: '8px', animationDelay: '0.2s' }}></div>
                  <div className="status-dot" style={{ width: '8px', height: '8px', animationDelay: '0.4s' }}></div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="chat-input-area">
            <textarea 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyPress}
              placeholder={`Message ${activePersona.name}...`}
              style={{ height: '60px', resize: 'none' }}
            />
            <button className="btn" onClick={handleSend} disabled={isLoading || !input.trim()}>
              <Send size={20} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatHub;
