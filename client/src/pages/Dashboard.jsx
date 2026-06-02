import { useEffect, useState } from 'react';
import { api, formatDateTime } from '../api.js';

const STATUS_LABEL = {
  agendado: 'Agendado',
  confirmado: 'Confirmado',
  concluido: 'Concluído',
  cancelado: 'Cancelado',
};

export default function Dashboard({ onNavigate }) {
  const [summary, setSummary] = useState(null);
  const [today, setToday] = useState([]);
  const [error, setError] = useState('');

  async function load() {
    setError('');
    try {
      const s = await api.get('/appointments/summary');
      setSummary(s);
      const todayStr = new Date().toISOString().slice(0, 10);
      setToday(await api.get(`/appointments?date=${todayStr}`));
    } catch (e) {
      setError(e.message);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const cards = [
    { label: 'Agendamentos hoje', value: summary?.hoje, color: 'blue' },
    { label: 'Agendados', value: summary?.agendados, color: 'amber' },
    { label: 'Confirmados', value: summary?.confirmados, color: 'green' },
    { label: 'Concluídos', value: summary?.concluidos, color: 'slate' },
    { label: 'Cancelados', value: summary?.cancelados, color: 'red' },
    { label: 'Total', value: summary?.total, color: 'violet' },
  ];

  return (
    <section>
      <div className="page-head">
        <h1>Painel</h1>
        <button className="btn primary" onClick={() => onNavigate('appointments')}>
          + Novo agendamento
        </button>
      </div>

      {error && <div className="alert error">{error}</div>}

      <div className="cards">
        {cards.map((c) => (
          <div key={c.label} className={`card stat ${c.color}`}>
            <div className="stat-value">{c.value ?? '—'}</div>
            <div className="stat-label">{c.label}</div>
          </div>
        ))}
      </div>

      <div className="card">
        <h2>Agenda de hoje</h2>
        {today.length === 0 ? (
          <p className="muted">Nenhum agendamento para hoje.</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Horário</th>
                <th>Cliente</th>
                <th>Serviço</th>
                <th>Profissional</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {today.map((a) => (
                <tr key={a.id}>
                  <td>{formatDateTime(a.starts_at)}</td>
                  <td>{a.client_name}</td>
                  <td>{a.service_name}</td>
                  <td>{a.professional_name}</td>
                  <td>
                    <span className={`badge ${a.status}`}>{STATUS_LABEL[a.status]}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}
