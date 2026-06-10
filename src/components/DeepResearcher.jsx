import React, { useState, useEffect, useRef } from 'react';
import { BookOpen, Play, Square, Download, CheckCircle, Circle, RefreshCw } from 'lucide-react';
import { fetchAIResponse } from '../services/api';
import './researcher.css';

const DeepResearcher = ({ globalModel }) => {
  const [topic, setTopic] = useState('Sejarah dan Masa Depan Quantum Computing');
  const [outline, setOutline] = useState([]);
  const [currentChapterIndex, setCurrentChapterIndex] = useState(-1);
  const [bookContent, setBookContent] = useState('');
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [isOutlineGenerated, setIsOutlineGenerated] = useState(false);
  const [tokensBurned, setTokensBurned] = useState(0);

  const generatingRef = useRef(isGenerating);
  const contentRef = useRef(bookContent);
  const indexRef = useRef(currentChapterIndex);
  const outlineRef = useRef(outline);

  useEffect(() => { generatingRef.current = isGenerating; }, [isGenerating]);
  useEffect(() => { contentRef.current = bookContent; }, [bookContent]);
  useEffect(() => { indexRef.current = currentChapterIndex; }, [currentChapterIndex]);
  useEffect(() => { outlineRef.current = outline; }, [outline]);

  const generateOutline = async () => {
    if (!topic.trim()) return;
    setIsGenerating(true);
    setBookContent('');
    setTokensBurned(0);
    setCurrentChapterIndex(-1);
    
    try {
      const prompt = `You are an expert author. Generate an outline for a comprehensive book about "${topic}". The outline must be exactly 10 chapters. Reply ONLY with a JSON array of strings, where each string is a chapter title. Example: ["Chapter 1: Intro", "Chapter 2: Basics", ...]`;
      
      const response = await fetchAIResponse([{ role: 'user', content: prompt }], globalModel, 0.5, 500);
      
      // Calculate tokens (approx)
      const inputChars = prompt.length;
      const outputChars = response.length;
      setTokensBurned(prev => prev + Math.floor((inputChars + outputChars) / 4));

      // Parse JSON array robustly
      let jsonStr = response;
      const jsonMatch = response.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        jsonStr = jsonMatch[0];
      }
      
      try {
        const parsedOutline = JSON.parse(jsonStr);
        setOutline(parsedOutline);
        setIsOutlineGenerated(true);
      } catch (e) {
        // Fallback if AI didn't return proper JSON, just split by newlines
        const fallbackOutline = response.split('\n')
           .filter(line => line.trim().length > 5)
           .map(line => line.replace(/^[^a-zA-Z0-9]+/, '').trim());
        
        if (fallbackOutline.length > 0) {
           setOutline(fallbackOutline);
           setIsOutlineGenerated(true);
        } else {
           alert("Failed to parse outline from AI response. Please try again.");
        }
      }
    } catch (err) {
      console.error(err);
      alert("Error generating outline: " + err.message);
    } finally {
      setIsGenerating(false);
    }
  };

  const writeNextChapter = async () => {
    if (!generatingRef.current) return;
    
    const currIdx = indexRef.current;
    const currOutline = outlineRef.current;
    
    if (currIdx >= currOutline.length) {
      setIsGenerating(false);
      return; // Finished all chapters
    }

    const chapterTitle = currOutline[currIdx];
    const previousContent = contentRef.current;
    
    // The Token Burner Strategy: Pass the ENTIRE book written so far as context!
    // As the book grows, this will consume tens of thousands of tokens per request.
    const systemPrompt = `You are an expert book author. You are writing a book titled "${topic}". You must now write the contents for ${chapterTitle}. Write a highly detailed, professional, and long-form chapter (at least 1000 words). Use markdown formatting.`;
    
    const messages = [
      { role: 'system', content: systemPrompt },
    ];

    if (previousContent) {
       // We tell the AI what it has written so far so it maintains continuity
       messages.push({ role: 'user', content: `Here is the book you have written so far. Read it to ensure continuity, then continue by writing the next chapter: ${chapterTitle}.\n\n---BOOK SO FAR---\n${previousContent}\n---END BOOK SO FAR---` });
    } else {
       messages.push({ role: 'user', content: `Begin writing the book starting with: ${chapterTitle}. Make it engaging and comprehensive.` });
    }

    try {
      const response = await fetchAIResponse(messages, globalModel, 0.8, 3000);
      
      if (!generatingRef.current) return;

      const inputChars = messages.map(m => m.content).join('').length;
      const outputChars = response.length;
      setTokensBurned(prev => prev + Math.floor((inputChars + outputChars) / 4));

      const newContent = previousContent + `\n\n## ${chapterTitle}\n\n` + response;
      setBookContent(newContent);
      setCurrentChapterIndex(currIdx + 1);

      // Loop to next chapter
      setTimeout(() => {
        if (generatingRef.current) writeNextChapter();
      }, 2000);

    } catch (err) {
      console.error(err);
      setIsGenerating(false);
      alert("Error writing chapter: " + err.message);
    }
  };

  const startWriting = () => {
    if (!isOutlineGenerated || outline.length === 0) return;
    setIsGenerating(true);
    if (currentChapterIndex === -1) {
       setCurrentChapterIndex(0);
       // Wait for state to update
       setTimeout(() => writeNextChapter(), 100);
    } else {
       writeNextChapter();
    }
  };

  const stopWriting = () => {
    setIsGenerating(false);
  };

  const exportMarkdown = () => {
    const element = document.createElement("a");
    const file = new Blob([`# ${topic}\n\n${bookContent}`], {type: 'text/markdown'});
    element.href = URL.createObjectURL(file);
    element.download = `${topic.replace(/\s+/g, '_')}.md`;
    document.body.appendChild(element); // Required for this to work in FireFox
    element.click();
  };

  return (
    <div className="view-container">
      <div className="view-header" style={{ justifyContent: 'space-between' }}>
        <h2 className="gradient-text" style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '12px' }}>
          <BookOpen /> Autonomous Deep Researcher
        </h2>
        
        <div className="token-burner" style={{ background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.3)' }}>
          <RefreshCw color="#10b981" className={isGenerating ? 'spin-animate' : ''} />
          <span style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#10b981' }}>
            {tokensBurned.toLocaleString()} Tokens Burned
          </span>
        </div>
      </div>

      <div className="researcher-layout">
        <div className="researcher-sidebar glass-panel">
          <h3>Project Setup</h3>
          
          <div className="form-group" style={{ marginTop: '20px' }}>
            <label>Book / Report Topic</label>
            <textarea 
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              disabled={isGenerating || currentChapterIndex > -1}
              rows={3}
              placeholder="e.g. A comprehensive guide to modern Web Architecture in 2026"
            />
          </div>

          <div style={{ marginTop: '20px', display: 'flex', gap: '12px' }}>
            {!isOutlineGenerated ? (
              <button className="btn" style={{ width: '100%' }} onClick={generateOutline} disabled={isGenerating}>
                {isGenerating ? 'Generating Outline...' : 'Generate Outline'}
              </button>
            ) : (
              !isGenerating ? (
                <button className="btn" style={{ width: '100%', background: '#10b981' }} onClick={startWriting}>
                  <Play size={18} /> {currentChapterIndex > -1 ? 'Resume Writing' : 'Start Auto-Writing'}
                </button>
              ) : (
                <button className="btn btn-secondary" style={{ width: '100%', color: '#ef4444', borderColor: '#ef4444' }} onClick={stopWriting}>
                  <Square size={18} /> Pause Writing
                </button>
              )
            )}
          </div>

          {isOutlineGenerated && (
            <div className="outline-list" style={{ marginTop: '30px' }}>
              <h4 style={{ color: 'var(--text-muted)', marginBottom: '12px' }}>Book Outline (Chapters)</h4>
              <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {outline.map((chap, idx) => {
                  let statusColor = 'var(--text-muted)';
                  let Icon = Circle;
                  
                  if (idx < currentChapterIndex) {
                    statusColor = '#10b981';
                    Icon = CheckCircle;
                  } else if (idx === currentChapterIndex) {
                    statusColor = '#3b82f6';
                    Icon = RefreshCw;
                  }

                  return (
                    <li key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', color: statusColor, fontSize: '0.9rem' }}>
                      <div style={{ marginTop: '2px' }}>
                        <Icon size={16} className={idx === currentChapterIndex && isGenerating ? 'spin-animate' : ''} />
                      </div>
                      <span style={{ fontWeight: idx === currentChapterIndex ? 'bold' : 'normal' }}>{chap}</span>
                    </li>
                  )
                })}
              </ul>
            </div>
          )}
        </div>

        <div className="researcher-content">
          <div className="editor-toolbar" style={{ display: 'flex', justifyContent: 'flex-end', padding: '16px', borderBottom: '1px solid var(--glass-border)', background: 'rgba(0,0,0,0.2)' }}>
             <button className="btn btn-secondary" onClick={exportMarkdown} disabled={!bookContent}>
               <Download size={16} /> Export to Markdown
             </button>
          </div>
          <div className="markdown-viewer" style={{ padding: '32px', overflowY: 'auto', flexGrow: 1, whiteSpace: 'pre-wrap', lineHeight: 1.8, fontSize: '1.05rem' }}>
            {bookContent ? bookContent : (
              <div style={{ textAlign: 'center', marginTop: '100px', color: 'var(--text-muted)' }}>
                 <BookOpen size={64} opacity={0.2} style={{ marginBottom: '16px' }}/>
                 <h2>The page is blank.</h2>
                 <p>Generate an outline and start the auto-writer.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DeepResearcher;
