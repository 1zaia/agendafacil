import { useEffect, useState } from 'react';
import { api } from '../api.js';

const EMPTY = { name: '', specialty: '' };

export default function Professionals() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');

  async function load() {
    setItems(await api.get('/professionals?all=true'));
  }

  useEffect(() => {
    load();
  }, []);

  function set(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  function reset() {
    setForm(EMPTY);
    setEditingId(null);
  }

  async function submit(e) {
    e.preventDefault();
    setError('');
    try {
      if (editingId) await api.put(`/professionals/${editingId}`, form);
      else await api.post('/professionals', form);
      reset();
      load();
    } catch (e) {
      setError(e.message);
    }
  }

  function edit(p) {
    setEditingId(p.id);
    setForm({ name: p.name, specialty: p.specialty || '' });
  }

  async function toggle(p) {
    await api.put(`/professionals/${p.id}`, { active: !p.active });
    load();
  }

  return (
    <section>
      <div className="page-head">
        <h1>Profissionais</h1>
      </div>

      <div className="card">
        <h2>{editingId ? 'Editar profissional' : 'Novo profissional'}</h2>
        {error && <div className="alert error">{error}</div>}
        <form className="form-grid" onSubmit={submit}>
          <label>
            Nome *
            <input value={form.name} onChange={(e) => set('name', e.target.value)} required />
          </label>
          <label>
            Especialidade
            <input value={form.specialty} onChange={(e) => set('specialty', e.target.value)} />
          </label>
          <div className="form-actions">
            <button className="btn primary" type="submit">{editingId ? 'Salvar' : 'Adicionar'}</button>
            {editingId && <button type="button" className="btn ghost" onClick={reset}>Cancelar</button>}
          </div>
        </form>
      </div>

      <div className="card">
        <h2>Lista de profissionais</h2>
        <table className="table">
          <thead>
            <tr>
              <th>Nome</th>
              <th>Especialidade</th>
              <th>Situação</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {items.map((p) => (
              <tr key={p.id} className={p.active ? '' : 'inactive'}>
                <td>{p.name}</td>
                <td>{p.specialty || '—'}</td>
                <td>
                  <span className={`badge ${p.active ? 'confirmado' : 'cancelado'}`}>
                    {p.active ? 'Ativo' : 'Inativo'}
                  </span>
                </td>
                <td className="actions">
                  <button className="btn sm" onClick={() => edit(p)}>Editar</button>
                  <button className="btn ghost sm" onClick={() => toggle(p)}>
                    {p.active ? 'Desativar' : 'Reativar'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
