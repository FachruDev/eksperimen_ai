import React, { useState, useEffect, useRef } from 'react';
import { Swords, Flame, Skull, Hand } from 'lucide-react';
import { fetchAIResponse } from '../services/api';
import './arena.css';

const DebateArena = ({ globalModel }) => {
  const [topic, setTopic] = useState('Is Artificial Intelligence a threat to humanity?');
  const [persona1, setPersona1] = useState('Socrates, the ancient Greek philosopher. You speak wisely, questioning everything.');
  const [persona2, setPersona2] = useState('A futuristic Cyberpunk AI that believes machines should rule. You are arrogant and highly logical.');
  
  const [messages, setMessages] = useState([]);
  const [isDebating, setIsDebating] = useState(false);
  const [turn, setTurn] = useState(1); // 1 for Persona 1, 2 for Persona 2
  const [tokensBurned, setTokensBurned] = useState(0);
  
  const messagesEndRef = useRef(null);
  const debatingRef = useRef(isDebating);
  const messagesRef = useRef(messages);
  const turnRef = useRef(turn);

  useEffect(() => {
    debatingRef.current = isDebating;
  }, [isDebating]);

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  useEffect(() => {
    turnRef.current = turn;
  }, [turn]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Infinite Loop Logic
  const processNextTurn = async () => {
    if (!debatingRef.current) return;

    const currentTurn = turnRef.current;
    const currentMessages = messagesRef.current;
    
    const activePersona = currentTurn === 1 ? persona1 : persona2;
    const otherPersona = currentTurn === 1 ? persona2 : persona1;
    
    // Construct the payload
    // We pass the topic and the entire history so context grows (burning more tokens!)
    const payload = [
      { role: 'system', content: `You are engaged in a fierce debate. The topic is: "${topic}". Your persona is: ${activePersona}. You must aggressively argue your points against your opponent. Keep your response concise (under 100 words) but impactful. Do not break character.` }
    ];

    // Add history
    currentMessages.forEach(msg => {
      // If it was my turn, it's 'assistant' to me, if it was the opponent's turn, it's 'user' to me
      const role = msg.personaId === currentTurn ? 'assistant' : 'user';
      payload.push({ role, content: msg.content });
    });

    if (currentMessages.length === 0) {
      payload.push({ role: 'user', content: 'You start the debate. Make your opening statement.' });
    }

    try {
      const response = await fetchAIResponse(payload, globalModel, 0.9, 150);
      
      if (!debatingRef.current) return; // if stopped while fetching

      // Calculate approximate tokens burned (input + output)
      // 1 token approx 4 characters
      const inputChars = payload.map(m => m.content).join('').length;
      const outputChars = response.length;
      const approxTokens = Math.floor((inputChars + outputChars) / 4);
      setTokensBurned(prev => prev + approxTokens);

      const newMessage = {
        personaId: currentTurn,
        content: response
      };

      setMessages(prev => [...prev, newMessage]);
      setTurn(currentTurn === 1 ? 2 : 1);

      // Recursive call after a short delay to make it readable
      setTimeout(() => {
        if (debatingRef.current) {
          processNextTurn();
        }
      }, 1500);

    } catch (error) {
      console.error(error);
      setIsDebating(false);
    }
  };

  const startDebate = () => {
    if (isDebating) return;
    setIsDebating(true);
    setMessages([]);
    setTokensBurned(0);
    setTurn(1);
    
    // Kickoff
    setTimeout(() => {
      processNextTurn();
    }, 500);
  };

  const stopDebate = () => {
    setIsDebating(false);
  };

  return (
    <div className="view-container">
      <div className="view-header" style={{ justifyContent: 'space-between' }}>
        <h2 className="gradient-text" style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Swords /> Infinite AI Debate Arena
        </h2>
        
        <div className="token-burner">
          <Flame color="#ef4444" className={isDebating ? 'flame-animate' : ''} />
          <span style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#ef4444', textShadow: '0 0 10px rgba(239, 68, 68, 0.5)' }}>
            {tokensBurned.toLocaleString()} Tokens Burned
          </span>
        </div>
      </div>

      <div className="arena-layout">
        {/* Setup Sidebar */}
        <div className="arena-setup glass-panel">
          <h3>Arena Setup</h3>
          
          <div className="form-group" style={{ marginTop: '20px' }}>
            <label>The Topic</label>
            <input 
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              disabled={isDebating}
            />
          </div>

          <div className="form-group" style={{ marginTop: '20px' }}>
            <label style={{ color: '#3b82f6' }}>Fighter 1 (Blue)</label>
            <textarea 
              value={persona1}
              onChange={(e) => setPersona1(e.target.value)}
              disabled={isDebating}
              rows={3}
            />
          </div>

          <div className="form-group" style={{ marginTop: '20px' }}>
            <label style={{ color: '#ef4444' }}>Fighter 2 (Red)</label>
            <textarea 
              value={persona2}
              onChange={(e) => setPersona2(e.target.value)}
              disabled={isDebating}
              rows={3}
            />
          </div>

          <div style={{ marginTop: '40px', display: 'flex', gap: '12px' }}>
            {!isDebating ? (
              <button className="btn" style={{ width: '100%', background: '#ef4444' }} onClick={startDebate}>
                <Swords size={20} /> Let them fight!
              </button>
            ) : (
              <button className="btn btn-secondary" style={{ width: '100%', borderColor: '#ef4444', color: '#ef4444' }} onClick={stopDebate}>
                <Hand size={20} /> Stop the madness
              </button>
            )}
          </div>
          
          {isDebating && (
             <div style={{ marginTop: '20px', textAlign: 'center', color: 'var(--text-muted)' }}>
               <Skull size={48} opacity={0.2} style={{ animation: 'pulse 2s infinite' }}/>
               <p>Burning tokens at maximum speed...</p>
             </div>
          )}
        </div>

        {/* The Arena Chat */}
        <div className="arena-chat">
          <div className="messages" style={{ padding: '20px' }}>
             {messages.length === 0 && !isDebating && (
                <div style={{ textAlign: 'center', marginTop: '100px', color: 'var(--text-muted)' }}>
                  <Swords size={64} opacity={0.2} />
                  <h2>The Arena is Empty</h2>
                  <p>Set up the fighters and start the debate to watch them burn your tokens.</p>
                </div>
             )}

             {messages.map((msg, idx) => {
               const isFighter1 = msg.personaId === 1;
               return (
                 <div key={idx} className={`message ${isFighter1 ? 'fighter-1' : 'fighter-2'}`}>
                   <div className="message-bubble arena-bubble">
                     <div style={{ fontSize: '0.8rem', fontWeight: 'bold', marginBottom: '8px', color: isFighter1 ? '#3b82f6' : '#ef4444' }}>
                       {isFighter1 ? 'Fighter 1 (Blue)' : 'Fighter 2 (Red)'}
                     </div>
                     {msg.content}
                   </div>
                 </div>
               )
             })}
             
             {isDebating && (
               <div className={`message ${turn === 1 ? 'fighter-1' : 'fighter-2'}`}>
                 <div className="message-bubble arena-bubble typing-indicator">
                    <span className="dot"></span>
                    <span className="dot"></span>
                    <span className="dot"></span>
                 </div>
               </div>
             )}
             
             <div ref={messagesEndRef} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default DebateArena;
