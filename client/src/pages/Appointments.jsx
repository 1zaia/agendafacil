import { useEffect, useState } from 'react';
import { api, formatDateTime, formatMoney } from '../api.js';

const STATUS = ['agendado', 'confirmado', 'concluido', 'cancelado'];
const STATUS_LABEL = {
  agendado: 'Agendado',
  confirmado: 'Confirmado',
  concluido: 'Concluído',
  cancelado: 'Cancelado',
};

const EMPTY = {
  client_name: '',
  client_phone: '',
  professional_id: '',
  service_id: '',
  starts_at: '',
  notes: '',
};

export default function Appointments() {
  const [items, setItems] = useState([]);
  const [professionals, setProfessionals] = useState([]);
  const [services, setServices] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [filterDate, setFilterDate] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [error, setError] = useState('');
  const [ok, setOk] = useState('');

  async function loadLists() {
    setProfessionals(await api.get('/professionals'));
    setServices(await api.get('/services'));
  }

  async function loadAppointments() {
    const params = new URLSearchParams();
    if (filterDate) params.set('date', filterDate);
    if (filterStatus) params.set('status', filterStatus);
    const qs = params.toString();
    setItems(await api.get(`/appointments${qs ? `?${qs}` : ''}`));
  }

  useEffect(() => {
    loadLists();
  }, []);

  useEffect(() => {
    loadAppointments();
  }, [filterDate, filterStatus]);

  function set(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function submit(e) {
    e.preventDefault();
    setError('');
    setOk('');
    try {
      await api.post('/appointments', {
        ...form,
        professional_id: Number(form.professional_id),
        service_id: Number(form.service_id),
      });
      setForm(EMPTY);
      setOk('Agendamento criado com sucesso!');
      loadAppointments();
    } catch (e) {
      setError(e.message);
    }
  }

  async function changeStatus(id, status) {
    try {
      await api.patch(`/appointments/${id}/status`, { status });
      loadAppointments();
    } catch (e) {
      setError(e.message);
    }
  }

  async function remove(id) {
    if (!confirm('Excluir este agendamento?')) return;
    await api.del(`/appointments/${id}`);
    loadAppointments();
  }

  return (
    <section>
      <div className="page-head">
        <h1>Agendamentos</h1>
      </div>

      <div className="card">
        <h2>Novo agendamento</h2>
        {error && <div className="alert error">{error}</div>}
        {ok && <div className="alert success">{ok}</div>}
        <form className="form-grid" onSubmit={submit}>
          <label>
            Cliente *
            <input value={form.client_name} onChange={(e) => set('client_name', e.target.value)} required />
          </label>
          <label>
            Telefone
            <input value={form.client_phone} onChange={(e) => set('client_phone', e.target.value)} />
          </label>
          <label>
            Profissional *
            <select value={form.professional_id} onChange={(e) => set('professional_id', e.target.value)} required>
              <option value="">Selecione...</option>
              {professionals.map((p) => (
                <option key={p.id} value={p.id}>{p.name}{p.specialty ? ` — ${p.specialty}` : ''}</option>
              ))}
            </select>
          </label>
          <label>
            Serviço *
            <select value={form.service_id} onChange={(e) => set('service_id', e.target.value)} required>
              <option value="">Selecione...</option>
              {services.map((s) => (
                <option key={s.id} value={s.id}>{s.name} ({s.duration_min} min · {formatMoney(s.price)})</option>
              ))}
            </select>
          </label>
          <label>
            Data e hora *
            <input type="datetime-local" value={form.starts_at} onChange={(e) => set('starts_at', e.target.value)} required />
          </label>
          <label className="full">
            Observações
            <input value={form.notes} onChange={(e) => set('notes', e.target.value)} />
          </label>
          <div className="form-actions">
            <button className="btn primary" type="submit">Agendar</button>
          </div>
        </form>
      </div>

      <div className="card">
        <div className="filters">
          <label>
            Data
            <input type="date" value={filterDate} onChange={(e) => setFilterDate(e.target.value)} />
          </label>
          <label>
            Status
            <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
              <option value="">Todos</option>
              {STATUS.map((s) => (
                <option key={s} value={s}>{STATUS_LABEL[s]}</option>
              ))}
            </select>
          </label>
          {(filterDate || filterStatus) && (
            <button className="btn ghost" onClick={() => { setFilterDate(''); setFilterStatus(''); }}>
              Limpar filtros
            </button>
          )}
        </div>

        {items.length === 0 ? (
          <p className="muted">Nenhum agendamento encontrado.</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Data/Hora</th>
                <th>Cliente</th>
                <th>Serviço</th>
                <th>Profissional</th>
                <th>Valor</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {items.map((a) => (
                <tr key={a.id}>
                  <td>{formatDateTime(a.starts_at)}</td>
                  <td>
                    {a.client_name}
                    {a.client_phone && <div className="muted small">{a.client_phone}</div>}
                  </td>
                  <td>{a.service_name}</td>
                  <td>{a.professional_name}</td>
                  <td>{formatMoney(a.service_price)}</td>
                  <td>
                    <select
                      className={`status-select ${a.status}`}
                      value={a.status}
                      onChange={(e) => changeStatus(a.id, e.target.value)}
                    >
                      {STATUS.map((s) => (
                        <option key={s} value={s}>{STATUS_LABEL[s]}</option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <button className="btn danger sm" onClick={() => remove(a.id)}>Excluir</button>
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
