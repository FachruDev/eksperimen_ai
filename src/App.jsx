import React, { useState } from 'react';
import { LayoutDashboard, MessageSquare, Terminal, Lightbulb, Sparkles, Users, Activity, MessagesSquare, Scale } from 'lucide-react';
import './App.css';

// Placeholder Components
import Dashboard from './components/Dashboard';
import ChatHub from './components/ChatHub';
import Playground from './components/Playground';
import CreativeStudio from './components/CreativeStudio';
import DeepResearcher from './components/DeepResearcher';
import FocusGroup from './components/FocusGroup';
import PromptRefinery from './components/PromptRefinery';
import RawInspector from './components/RawInspector';
import InfinityForum from './components/InfinityForum';
import Courtroom from './components/Courtroom';

const AVAILABLE_MODELS = [
  'minimax-m3',
  'minimax-m2.7-highspeed',
  'minimax-m2.7',
  'minimax-m2.5-highspeed',
  'gpt-5.5',
  'gpt-5.4'
];

function App() {
  const [activeView, setActiveView] = useState('dashboard');
  const [globalModel, setGlobalModel] = useState(AVAILABLE_MODELS[0]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false); // Mobile sidebar state

  const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);

  const navigation = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'court', label: 'The AI Courtroom 🏛️', icon: Scale },
    { id: 'infinity', label: 'The Infinity Forum 🌌', icon: MessagesSquare },
    { id: 'raw', label: 'Raw Inspector 🕵️', icon: Terminal },
    { id: 'chat', label: 'Persona Chat', icon: MessageSquare },
    { id: 'playground', label: 'Playground', icon: Terminal },
    { id: 'studio', label: 'Creative Studio', icon: Lightbulb },
    { id: 'researcher', label: 'Deep Researcher 📚', icon: Terminal },
    { id: 'focusgroup', label: 'Virtual Focus Group 👥', icon: Users },
    { id: 'refinery', label: 'Prompt Refinery 🧬', icon: Activity },
  ];

  return (
    <div className="app-container">
      {/* Mobile Header (Hamburger) */}
      <div className="mobile-header">
         <div className="brand" style={{ padding: 0 }}>
            <Sparkles className="gradient-text" size={24} color="#8b5cf6" />
            <h1 className="gradient-text" style={{ fontSize: '1.2rem', margin: 0 }}>Nexus AI</h1>
         </div>
         <button className="hamburger-btn" onClick={toggleSidebar}>
            ☰
         </button>
      </div>

      {/* Sidebar Overlay for Mobile */}
      {isSidebarOpen && <div className="sidebar-overlay" onClick={toggleSidebar}></div>}

      {/* Sidebar */}
      <aside className={`sidebar glass-panel ${isSidebarOpen ? 'open' : ''}`}>
        <div className="brand hide-on-mobile">
          <Sparkles className="gradient-text" size={32} color="#8b5cf6" />
          <h1 className="gradient-text">Nexus AI</h1>
        </div>

        <nav className="nav-links">
          {navigation.map((nav) => {
            const Icon = nav.icon;
            return (
              <div
                key={nav.id}
                className={`nav-item ${activeView === nav.id ? 'active' : ''}`}
                onClick={() => { setActiveView(nav.id); setIsSidebarOpen(false); }}
              >
                <Icon size={20} />
                <span>{nav.label}</span>
              </div>
            );
          })}
        </nav>

        <div className="user-profile" style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '8px' }}>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Global AI Model:</div>
          <select 
            value={globalModel} 
            onChange={(e) => setGlobalModel(e.target.value)}
            style={{ padding: '8px', fontSize: '0.9rem', width: '100%', background: 'rgba(0,0,0,0.4)', color: 'white', border: '1px solid var(--glass-border)' }}
          >
            {AVAILABLE_MODELS.map(m => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>
        </div>
      </aside>

      {/* Main Content Area */}
      {/* We keep InfinityForum outside the key-based remounting so it stays alive in the background */}
      <InfinityForum globalModel={globalModel} isVisible={activeView === 'infinity'} />
      
      {/* Other views unmount when not active */}
      {activeView !== 'infinity' && (
        <main className="main-content glass-panel animate-fade-in" key={activeView}>
          {activeView === 'dashboard' && <Dashboard setActiveView={setActiveView} globalModel={globalModel} />}
          {activeView === 'court' && <Courtroom globalModel={globalModel} />}
          {activeView === 'raw' && <RawInspector globalModel={globalModel} />}
          {activeView === 'chat' && <ChatHub globalModel={globalModel} />}
          {activeView === 'playground' && <Playground globalModel={globalModel} />}
          {activeView === 'studio' && <CreativeStudio globalModel={globalModel} />}
          {activeView === 'researcher' && <DeepResearcher globalModel={globalModel} />}
          {activeView === 'focusgroup' && <FocusGroup globalModel={globalModel} />}
          {activeView === 'refinery' && <PromptRefinery globalModel={globalModel} />}
        </main>
      )}
    </div>
  );
}

export default App;
