import { useState } from 'react';
import Dashboard from './pages/Dashboard.jsx';
import Appointments from './pages/Appointments.jsx';
import Services from './pages/Services.jsx';
import Professionals from './pages/Professionals.jsx';

const TABS = [
  { id: 'dashboard', label: 'Painel', icon: '📊' },
  { id: 'appointments', label: 'Agendamentos', icon: '📅' },
  { id: 'services', label: 'Serviços', icon: '✂️' },
  { id: 'professionals', label: 'Profissionais', icon: '👥' },
];

export default function App() {
  const [tab, setTab] = useState('dashboard');

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">🗓️ AgendaFácil</div>
        <nav className="nav">
          {TABS.map((t) => (
            <button
              key={t.id}
              className={`nav-btn ${tab === t.id ? 'active' : ''}`}
              onClick={() => setTab(t.id)}
            >
              <span className="nav-icon">{t.icon}</span>
              {t.label}
            </button>
          ))}
        </nav>
      </header>

      <main className="content">
        {tab === 'dashboard' && <Dashboard onNavigate={setTab} />}
        {tab === 'appointments' && <Appointments />}
        {tab === 'services' && <Services />}
        {tab === 'professionals' && <Professionals />}
      </main>

      <footer className="footer">
        AgendaFácil · Projeto acadêmico · React + Express + PostgreSQL · Docker + Render
      </footer>
    </div>
  );
}
