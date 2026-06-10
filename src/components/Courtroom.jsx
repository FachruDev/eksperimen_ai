import React, { useState, useRef, useEffect } from 'react';
import { Scale, Play, Flame, Gavel } from 'lucide-react';
import { fetchRawAIResponse } from '../services/api';
import './court.css';

const JURY_PERSONAS = [
  { id: 1, name: 'Si Dokter', role: 'Medical Expert', icon: '🩺' },
  { id: 2, name: 'Si Buruh', role: 'Working Class', icon: '👷' },
  { id: 3, name: 'Si Aktivis', role: 'Human Rights', icon: '✊' },
  { id: 4, name: 'Si Boomer', role: 'Conservative', icon: '👴' },
  { id: 5, name: 'Si Gen-Z', role: 'TikToker', icon: '📱' },
  { id: 6, name: 'Si Chef', role: 'Culinary Expert', icon: '👨‍🍳' },
  { id: 7, name: 'Si Gamer', role: 'Esports Player', icon: '🎮' },
  { id: 8, name: 'Si Guru', role: 'Educator', icon: '👩‍🏫' },
  { id: 9, name: 'Si Polisi', role: 'Law Enforcement', icon: '👮' },
  { id: 10, name: 'Si Preman', role: 'Street Tough', icon: '🚬' },
  { id: 11, name: 'Si Pemuka Agama', role: 'Cleric', icon: '📿' },
  { id: 12, name: 'Si Investor', role: 'Capitalist', icon: '💼' },
];

const Courtroom = ({ globalModel }) => {
  const [accusation, setAccusation] = useState('Nasi Padang bersalah karena membuat pekerja ngantuk di siang hari.');
  const [trialLog, setTrialLog] = useState([]);
  const [juryState, setJuryState] = useState({}); // { id: { status, vote: 'GUILTY'|'NOT GUILTY'|null, reason } }
  
  const [isTrialActive, setIsTrialActive] = useState(false);
  const [trialPhase, setTrialPhase] = useState('IDLE'); // IDLE -> ARGUMENTS -> JURY -> VERDICT
  const [tokensBurned, setTokensBurned] = useState(0);

  const trialLogEndRef = useRef(null);

  useEffect(() => {
    trialLogEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [trialLog]);

  const addLog = (speaker, role, content, color, icon) => {
    setTrialLog(prev => [...prev, { speaker, role, content, color, icon }]);
  };

  const startTrial = async () => {
    if (!accusation.trim()) return;
    setIsTrialActive(true);
    setTrialLog([]);
    setJuryState({});
    setTokensBurned(0);
    setTrialPhase('ARGUMENTS');

    let totalTokens = 0;
    const currentLogs = [];

    const callAI = async (role, promptText) => {
       const payload = {
         model: globalModel,
         messages: [
           { role: 'system', content: `Kamu berada di sidang pengadilan. ${promptText}. Jawab dengan bahasa Indonesia yang dramatis.` },
           { role: 'user', content: `Tuduhan: "${accusation}"` }
         ],
         temperature: 0.8,
         max_tokens: 300
       };
       // If there's history, append it
       if (currentLogs.length > 0) {
          let historyContext = "Sejarah Sidang:\n";
          currentLogs.forEach(l => historyContext += `${l.speaker}: ${l.content}\n`);
          payload.messages.push({ role: 'user', content: historyContext });
       }

       const res = await fetchRawAIResponse(payload);
       if (res.success && res.data.usage) {
          totalTokens += res.data.usage.total_tokens;
          setTokensBurned(totalTokens);
       }
       return res.success ? res.data.choices[0].message.content : "Error fetching argument.";
    };

    // 1. Prosecutor Argument
    addLog('System', 'system', 'Sidang dimulai. Jaksa Penuntut bersiap memberikan dakwaan...', '#94a3b8', '⚖️');
    const prosecutorArg = await callAI('Prosecutor', 'Kamu adalah Jaksa Penuntut yang agresif. Berikan argumen pembuka yang sangat kuat dan tajam untuk MEMBUKTIKAN bahwa Terdakwa BERSALAH atas tuduhan tersebut. Maksimal 3 kalimat.');
    currentLogs.push({ speaker: 'Jaksa Penuntut', content: prosecutorArg });
    addLog('Jaksa Penuntut', 'prosecutor', prosecutorArg, '#ef4444', '💼');

    // 2. Defense Argument
    addLog('System', 'system', 'Pengacara Pembela bersiap memberikan sanggahan...', '#94a3b8', '⚖️');
    const defenseArg = await callAI('Defense', 'Kamu adalah Pengacara Pembela yang cerdas dan dramatis. Berikan pembelaan yang meyakinkan untuk membantah Jaksa dan MEMBUKTIKAN Terdakwa TIDAK BERSALAH. Maksimal 3 kalimat.');
    currentLogs.push({ speaker: 'Pengacara Pembela', content: defenseArg });
    addLog('Pengacara Pembela', 'defense', defenseArg, '#3b82f6', '🛡️');

    // 3. Judge Summary
    addLog('System', 'system', 'Yang Mulia Hakim merangkum dan menyerahkan ke Juri...', '#94a3b8', '⚖️');
    const judgeArg = await callAI('Judge', 'Kamu adalah Hakim Ketua yang bijaksana dan berwibawa. Rangkum argumen Jaksa dan Pembela dalam 2 kalimat, lalu perintahkan ke-12 Juri untuk berunding dan mengambil keputusan.');
    currentLogs.push({ speaker: 'Hakim', content: judgeArg });
    addLog('Hakim', 'judge', judgeArg, '#eab308', '🔨');

    // Proceed to Jury Phase
    setTrialPhase('JURY');
    await runJuryDeliberation(currentLogs, totalTokens);
  };

  const runJuryDeliberation = async (historyLogs, currentTokens) => {
     let localTokens = currentTokens;
     
     // Initialize Jury State
     const initialJury = {};
     JURY_PERSONAS.forEach(p => initialJury[p.id] = { status: 'loading', vote: null, reason: '' });
     setJuryState(initialJury);

     let historyContext = "Sejarah Sidang:\n";
     historyLogs.forEach(l => historyContext += `${l.speaker}: ${l.content}\n`);

     // Concurrent calls for 12 Juries!
     const juryPromises = JURY_PERSONAS.map(async (persona) => {
        const payload = {
          model: globalModel, // Highspeed is best for 12 concurrent calls
          messages: [
            { role: 'system', content: `Kamu adalah anggota Juri di pengadilan. Peranmu: ${persona.role}. Kamu harus memutuskan apakah Terdakwa BERSALAH (GUILTY) atau TIDAK BERSALAH (NOT GUILTY) berdasarkan argumen sidang. Balasanmu HARUS berformat persis seperti ini:
VOTE: [GUILTY atau NOT GUILTY]
ALASAN: [Berikan alasan 1 kalimat sesuai peranmu menggunakan bahasa Indonesia gaul/kasual].` },
            { role: 'user', content: `Tuduhan: "${accusation}"\n\n${historyContext}\n\nBerikan keputusanmu sekarang.` }
          ],
          temperature: 0.8,
          max_tokens: 150
        };

        try {
           const res = await fetchRawAIResponse(payload);
           if (res.success) {
              const text = res.data.choices[0].message.content;
              const voteMatch = text.match(/VOTE:\s*(GUILTY|NOT GUILTY)/i);
              const reasonMatch = text.match(/ALASAN:\s*(.*)/i);
              
              const vote = voteMatch ? voteMatch[1].toUpperCase() : 'GUILTY'; // default fallback
              const reason = reasonMatch ? reasonMatch[1] : text;

              setJuryState(prev => ({
                ...prev,
                [persona.id]: { status: 'done', vote, reason }
              }));

              return { id: persona.id, vote, tokens: res.data.usage?.total_tokens || 0 };
           } else {
              setJuryState(prev => ({
                ...prev,
                [persona.id]: { status: 'error', vote: 'ERROR', reason: 'Failed to deliberate.' }
              }));
              return { id: persona.id, vote: 'NOT GUILTY', tokens: 0 }; // fallback
           }
        } catch (e) {
           return { id: persona.id, vote: 'NOT GUILTY', tokens: 0 };
        }
     });

     const results = await Promise.all(juryPromises);
     
     // Tally Tokens
     results.forEach(r => localTokens += r.tokens);
     setTokensBurned(localTokens);

     // Tally Votes
     let guiltyVotes = 0;
     let notGuiltyVotes = 0;
     results.forEach(r => {
        if (r.vote === 'GUILTY') guiltyVotes++;
        else notGuiltyVotes++;
     });

     setTrialPhase('VERDICT');
     await announceVerdict(guiltyVotes, notGuiltyVotes);
  };

  const announceVerdict = async (guilty, notGuilty) => {
     const finalVerdict = guilty > notGuilty ? 'BERSALAH (GUILTY)' : 'TIDAK BERSALAH (NOT GUILTY)';
     
     const judgeSpeech = `Berdasarkan pemungutan suara dari 12 juri, dengan ${guilty} suara BERSALAH dan ${notGuilty} suara TIDAK BERSALAH, maka pengadilan memutuskan bahwa Terdakwa dinyatakan secara sah dan meyakinkan **${finalVerdict}**! Sidang ditutup. *TUK TUK TUK*`;
     
     addLog('Hakim', 'judge', judgeSpeech, '#eab308', '🔨');
     setIsTrialActive(false);
  };

  return (
    <div className="view-container court-container">
      <div className="view-header" style={{ justifyContent: 'space-between', padding: '16px 24px', borderBottom: '1px solid var(--glass-border)' }}>
        <h2 className="gradient-text" style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Scale /> The AI Courtroom
        </h2>
        
        <div className="token-burner" style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)' }}>
          <Flame color="#ef4444" className={isTrialActive ? 'flame-animate' : ''} />
          <span style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#ef4444' }}>
            {tokensBurned.toLocaleString()} Tokens Burned
          </span>
        </div>
      </div>

      <div className="court-split-layout">
        {/* Left Side: Trial Log */}
        <div className="court-log-side">
           <div className="court-controls glass-panel">
              <label className="text-muted" style={{ display: 'block', marginBottom: '8px' }}>Terdakwa / Tuduhan:</label>
              <textarea 
                value={accusation}
                onChange={(e) => setAccusation(e.target.value)}
                disabled={isTrialActive}
                rows={2}
                className="court-textarea"
              />
              <button 
                className="btn court-run-btn" 
                onClick={startTrial} 
                disabled={isTrialActive || !accusation.trim()}
              >
                <Gavel size={20} />
                {isTrialActive ? 'Sidang Sedang Berlangsung...' : 'Buka Sidang (15x API Calls)'}
              </button>
           </div>
           
           <div className="court-transcript glass-panel">
              <h3 style={{ marginTop: 0, borderBottom: '1px solid var(--glass-border)', paddingBottom: '12px' }}>Transkrip Persidangan</h3>
              <div className="transcript-scroll">
                {trialLog.length === 0 && !isTrialActive && (
                  <div className="text-muted" style={{ textAlign: 'center', marginTop: '40px' }}>
                     Menunggu sidang dibuka.
                  </div>
                )}
                {trialLog.map((log, idx) => (
                  <div key={idx} className={`court-msg ${log.role}`}>
                    <div className="court-msg-header" style={{ color: log.color }}>
                       <span style={{ filter: 'grayscale(0)' }}>{log.icon}</span> 
                       <strong>{log.speaker}</strong>
                    </div>
                    <div className="court-msg-body">{log.content}</div>
                  </div>
                ))}
                {isTrialActive && trialPhase === 'ARGUMENTS' && (
                  <div className="court-msg">
                     <div className="typing-indicator"><span className="dot"></span><span className="dot"></span><span className="dot"></span></div>
                  </div>
                )}
                <div ref={trialLogEndRef} />
              </div>
           </div>
        </div>

        {/* Right Side: The Jury Box */}
        <div className="court-jury-side">
           <div className="jury-header">
              <h3>Jury Box (12 Members)</h3>
              {trialPhase === 'JURY' && <span className="pulsing-text text-accent">Deliberating... (12 Concurrent API Calls)</span>}
              {trialPhase === 'VERDICT' && <span className="text-success">Voting Complete</span>}
           </div>
           
           <div className="jury-grid">
              {JURY_PERSONAS.map(persona => {
                 const state = juryState[persona.id];
                 let cardClass = 'jury-card glass-panel';
                 if (state?.vote === 'GUILTY') cardClass += ' guilty';
                 if (state?.vote === 'NOT GUILTY') cardClass += ' not-guilty';

                 return (
                   <div key={persona.id} className={cardClass}>
                      <div className="jury-card-header">
                         <div className="jury-avatar">{persona.icon}</div>
                         <div className="jury-info">
                            <strong>{persona.name}</strong>
                            <span className="jury-role">{persona.role}</span>
                         </div>
                      </div>
                      
                      <div className="jury-card-body">
                         {!state && <div className="text-muted" style={{ fontSize: '0.8rem' }}>Awaiting trial...</div>}
                         {state?.status === 'loading' && (
                           <div className="typing-indicator"><span className="dot"></span><span className="dot"></span><span className="dot"></span></div>
                         )}
                         {state?.status === 'done' && (
                           <>
                             <div className={`jury-vote ${state.vote === 'GUILTY' ? 'text-danger' : 'text-success'}`}>
                               {state.vote}
                             </div>
                             <div className="jury-reason">"{state.reason}"</div>
                           </>
                         )}
                         {state?.status === 'error' && <div className="text-danger">Error</div>}
                      </div>
                   </div>
                 )
              })}
           </div>
        </div>
      </div>
    </div>
  );
};

export default Courtroom;
