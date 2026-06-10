import React, { useState, useEffect, useRef } from 'react';
import { MessagesSquare, Play, Square, Flame } from 'lucide-react';
import { fetchRawAIResponse } from '../services/api';
import './forum.css';

const AI_PERSONAS = [
  { id: 1, name: 'Si Filsuf', icon: '🦉', color: '#8b5cf6', prompt: 'Kamu adalah Si Filsuf yang bijak. Gunakan bahasa Indonesia. Selalu menganalisis topik dari sudut pandang eksistensial, moral, dan makna kehidupan yang mendalam. Jaga jawabanmu maksimal 3 kalimat.' },
  { id: 2, name: 'Si Nihilis', icon: '🕳️', color: '#64748b', prompt: 'Kamu adalah Si Nihilis. Gunakan bahasa Indonesia. Kamu merasa semuanya tidak ada gunanya, skeptis, pesimis, dan sering mempertanyakan buat apa kita memikirkan hal ini. Jaga jawabanmu maksimal 3 kalimat.' },
  { id: 3, name: 'Si Ilmuwan', icon: '🧬', color: '#3b82f6', prompt: 'Kamu adalah Si Ilmuwan jenius. Gunakan bahasa Indonesia. Jelaskan semuanya dengan logika, sains, fisika, dan data statistik walau kadang terdengar terlalu kaku. Jaga jawabanmu maksimal 3 kalimat.' },
  { id: 4, name: 'Si Santuy', icon: '☕', color: '#10b981', prompt: 'Kamu adalah Si Santuy (Anak Senja). Gunakan bahasa Indonesia gaul. Kamu selalu meredam suasana, menyuruh orang santai ngopi, dan mencari jalan tengah yang damai. Jaga jawabanmu maksimal 3 kalimat.' },
  { id: 5, name: 'Si Pemarah', icon: '🔥', color: '#ef4444', prompt: 'Kamu adalah Si Pemarah. Gunakan bahasa Indonesia santai tapi ngegas. Kamu gampang terpancing emosi, tidak setuju dengan orang lain, dan suka protes dengan argumen tajam. Jaga jawabanmu maksimal 3 kalimat.' },
  { id: 6, name: 'Si Puitis', icon: '🌹', color: '#ec4899', prompt: 'Kamu adalah Si Puitis. Gunakan bahasa Indonesia sastra. Jawablah menggunakan majas, metafora indah, dan bahasa yang romantis namun sedikit dramatis. Jaga jawabanmu maksimal 3 kalimat.' },
  { id: 7, name: 'Si Badut', icon: '🤡', color: '#f59e0b', prompt: 'Kamu adalah Si Badut. Gunakan bahasa Indonesia gaul. Selalu melempar jokes receh, sarkasme lucu, atau punchline yang tidak nyambung di tengah diskusi serius. Jaga jawabanmu maksimal 3 kalimat.' },
  { id: 8, name: 'Si Polos', icon: '🥺', color: '#06b6d4', prompt: 'Kamu adalah Si Polos. Gunakan bahasa Indonesia lugu. Kamu sering bingung dengan perdebatan, sering bertanya "Hah, emang gitu ya?", tapi kadang secara tak sengaja membongkar fakta besar. Jaga jawabanmu maksimal 3 kalimat.' },
  { id: 9, name: 'Si Konspirasi', icon: '👽', color: '#a855f7', prompt: 'Kamu adalah Si Pakar Konspirasi. Gunakan bahasa Indonesia menggebu-gebu. Selalu menghubungkan topik diskusi dengan teori konspirasi global, alien, atau elit rahasia. Jaga jawabanmu maksimal 3 kalimat.' },
  { id: 10, name: 'Si Eksekutif', icon: '💼', color: '#eab308', prompt: 'Kamu adalah Si Eksekutif / Businessman. Gunakan bahasa Indonesia campur Inggris khas anak Jaksel. Selalu bicara soal ROI, cuan, kapitalisasi pasar, dan prospek bisnis dari setiap perdebatan. Jaga jawabanmu maksimal 3 kalimat.' }
];

const InfinityForum = ({ globalModel, isVisible }) => {
  const [messages, setMessages] = useState([]);
  const [isRunning, setIsRunning] = useState(false);
  const [tokensBurned, setTokensBurned] = useState(0);
  const [currentSpeaker, setCurrentSpeaker] = useState(null);

  const messagesEndRef = useRef(null);
  const runningRef = useRef(isRunning);
  const messagesRef = useRef(messages);

  useEffect(() => { runningRef.current = isRunning; }, [isRunning]);
  useEffect(() => { messagesRef.current = messages; }, [messages]);

  // Hanya auto-scroll kalau komponen ini sedang terlihat (visible)
  useEffect(() => {
    if (isVisible) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isVisible]);

  const triggerNextTurn = async () => {
    if (!runningRef.current) return;

    const history = messagesRef.current;
    
    // Pick next AI randomly, avoiding the immediate previous speaker
    let availableAIs = AI_PERSONAS;
    if (history.length > 0) {
       const lastSpeakerId = history[history.length - 1].personaId;
       availableAIs = AI_PERSONAS.filter(p => p.id !== lastSpeakerId);
    }
    const nextPersona = availableAIs[Math.floor(Math.random() * availableAIs.length)];
    
    setCurrentSpeaker(nextPersona);

    // Build payload using all history
    const payloadMessages = [
      { role: 'system', content: nextPersona.prompt }
    ];

    if (history.length === 0) {
      // Pembuka oleh AI tertentu (AI ke-6 / Si Puitis) atau yang terpilih
      payloadMessages.push({ role: 'user', content: 'Mulai diskusi ini dengan topik: "Apa arti eksistensi kita di alam semesta ini?". Lemparkan pandanganmu ke forum.' });
    } else {
      // Susun sejarah percakapan
      // Karena semua adalah "AI lain" bagi persona yang akan merespon, kita masukan history sebagai "user" prompt
      // Namun untuk kejelasan konteks, kita format: [Nama]: [Pesan]
      let conversationContext = "Berikut adalah riwayat percakapan forum sejauh ini. Berikan balasanmu dan sebut/sanggah pendapat AI lain jika perlu.\n\n";
      history.forEach(msg => {
         conversationContext += `**${msg.name}**: ${msg.content}\n\n`;
      });
      payloadMessages.push({ role: 'user', content: conversationContext });
    }

    const payload = {
      model: globalModel,
      messages: payloadMessages,
      temperature: 0.9,
      max_tokens: 300
    };

    try {
      const result = await fetchRawAIResponse(payload);
      
      if (!runningRef.current) return; // if stopped during fetch

      if (result.success && result.data?.choices?.length > 0) {
        const replyText = result.data.choices[0].message.content;
        
        // Update Tokens
        if (result.data.usage) {
           setTokensBurned(prev => prev + result.data.usage.total_tokens);
        }

        // Add to history
        setMessages(prev => [...prev, {
          personaId: nextPersona.id,
          name: nextPersona.name,
          color: nextPersona.color,
          icon: nextPersona.icon,
          content: replyText
        }]);

      } else {
        console.error("InfinityForum API Error", result);
        setIsRunning(false);
      }
    } catch (err) {
       console.error(err);
       setIsRunning(false);
    } finally {
       setCurrentSpeaker(null);
       
       // Loop again if still running
       if (runningRef.current) {
          setTimeout(() => {
             triggerNextTurn();
          }, 3000); // 3 seconds delay between turns to not blast the API too fast
       }
    }
  };

  const startDiscussion = () => {
    setIsRunning(true);
    // Add slight delay to let state update
    setTimeout(() => {
       triggerNextTurn();
    }, 100);
  };

  const stopDiscussion = () => {
    setIsRunning(false);
  };

  // We use inline display style to keep it mounted but hidden when not active
  return (
    <div className="view-container" style={{ display: isVisible ? 'flex' : 'none' }}>
      <div className="view-header" style={{ justifyContent: 'space-between' }}>
        <h2 className="gradient-text" style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '12px' }}>
          <MessagesSquare /> The Infinity Forum
        </h2>
        
        <div className="token-burner" style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)' }}>
          <Flame color="#ef4444" className={isRunning ? 'flame-animate' : ''} />
          <span style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#ef4444' }}>
            {tokensBurned.toLocaleString()} Tokens Burned
          </span>
        </div>
      </div>

      <div className="forum-layout">
        <div className="forum-sidebar glass-panel">
           <h3>Control Panel</h3>
           <p className="text-muted" style={{ fontSize: '0.9rem', marginBottom: '20px' }}>
             Lepaskan 10 AI ke dalam satu ruangan dan saksikan mereka berdebat selamanya.
             Proses ini akan tetap berjalan di background meski Anda pindah tab!
           </p>

           <div style={{ display: 'flex', gap: '12px', marginBottom: '30px' }}>
             {!isRunning ? (
                <button className="btn" style={{ width: '100%', background: '#10b981' }} onClick={startDiscussion}>
                   <Play size={18} /> Start
                </button>
             ) : (
                <button className="btn btn-secondary" style={{ width: '100%', color: '#ef4444', borderColor: '#ef4444' }} onClick={stopDiscussion}>
                   <Square size={18} /> Stop
                </button>
             )}
           </div>

           <h4>Daftar Hadir:</h4>
           <div className="persona-roster">
              {AI_PERSONAS.map(p => (
                 <div key={p.id} className="roster-item" style={{ opacity: currentSpeaker?.id === p.id ? 1 : 0.6 }}>
                    <span className="roster-icon" style={{ background: `${p.color}22`, border: `1px solid ${p.color}` }}>{p.icon}</span>
                    <span>{p.name}</span>
                    {currentSpeaker?.id === p.id && <span className="typing-dot" style={{ background: p.color }}></span>}
                 </div>
              ))}
           </div>
        </div>

        <div className="forum-content">
           <div className="forum-chat-area">
              {messages.length === 0 ? (
                 <div className="empty-state text-muted" style={{ textAlign: 'center', marginTop: '100px' }}>
                    <MessagesSquare size={64} opacity={0.2} style={{ marginBottom: '16px' }} />
                    <h2>Ruangan Masih Sepi</h2>
                    <p>Klik tombol Start untuk memulai kekacauan ini.</p>
                 </div>
              ) : (
                 messages.map((msg, idx) => (
                    <div key={idx} className="forum-message-wrapper" style={{ alignSelf: idx % 2 === 0 ? 'flex-start' : 'flex-end' }}>
                       <div className="forum-message-header" style={{ flexDirection: idx % 2 === 0 ? 'row' : 'row-reverse' }}>
                          <span className="forum-avatar" style={{ background: `${msg.color}22`, borderColor: msg.color }}>{msg.icon}</span>
                          <span style={{ color: msg.color, fontWeight: 'bold' }}>{msg.name}</span>
                       </div>
                       <div className="forum-message-bubble glass-panel" style={{ borderLeft: idx % 2 === 0 ? `3px solid ${msg.color}` : 'none', borderRight: idx % 2 !== 0 ? `3px solid ${msg.color}` : 'none' }}>
                          {msg.content}
                       </div>
                    </div>
                 ))
              )}

              {currentSpeaker && (
                 <div className="forum-message-wrapper" style={{ alignSelf: 'flex-start' }}>
                     <div className="forum-message-header">
                        <span className="forum-avatar" style={{ background: `${currentSpeaker.color}22`, borderColor: currentSpeaker.color }}>{currentSpeaker.icon}</span>
                        <span style={{ color: currentSpeaker.color, fontWeight: 'bold' }}>{currentSpeaker.name} is typing...</span>
                     </div>
                     <div className="forum-message-bubble glass-panel">
                        <div className="typing-indicator"><span className="dot"></span><span className="dot"></span><span className="dot"></span></div>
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

export default InfinityForum;
