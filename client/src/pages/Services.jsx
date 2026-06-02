import { useEffect, useState } from 'react';
import { api, formatMoney } from '../api.js';

const EMPTY = { name: '', duration_min: 30, price: 0 };

export default function Services() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');

  async function load() {
    setItems(await api.get('/services?all=true'));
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
      const payload = {
        name: form.name,
        duration_min: Number(form.duration_min),
        price: Number(form.price),
      };
      if (editingId) await api.put(`/services/${editingId}`, payload);
      else await api.post('/services', payload);
      reset();
      load();
    } catch (e) {
      setError(e.message);
    }
  }

  function edit(s) {
    setEditingId(s.id);
    setForm({ name: s.name, duration_min: s.duration_min, price: Number(s.price) });
  }

  async function toggle(s) {
    await api.put(`/services/${s.id}`, { active: !s.active });
    load();
  }

  return (
    <section>
      <div className="page-head">
        <h1>Serviços</h1>
      </div>

      <div className="card">
        <h2>{editingId ? 'Editar serviço' : 'Novo serviço'}</h2>
        {error && <div className="alert error">{error}</div>}
        <form className="form-grid" onSubmit={submit}>
          <label className="full">
            Nome *
            <input value={form.name} onChange={(e) => set('name', e.target.value)} required />
          </label>
          <label>
            Duração (min) *
            <input type="number" min="1" value={form.duration_min} onChange={(e) => set('duration_min', e.target.value)} required />
          </label>
          <label>
            Preço (R$) *
            <input type="number" min="0" step="0.01" value={form.price} onChange={(e) => set('price', e.target.value)} required />
          </label>
          <div className="form-actions">
            <button className="btn primary" type="submit">{editingId ? 'Salvar' : 'Adicionar'}</button>
            {editingId && <button type="button" className="btn ghost" onClick={reset}>Cancelar</button>}
          </div>
        </form>
      </div>

      <div className="card">
        <h2>Lista de serviços</h2>
        <table className="table">
          <thead>
            <tr>
              <th>Nome</th>
              <th>Duração</th>
              <th>Preço</th>
              <th>Situação</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {items.map((s) => (
              <tr key={s.id} className={s.active ? '' : 'inactive'}>
                <td>{s.name}</td>
                <td>{s.duration_min} min</td>
                <td>{formatMoney(s.price)}</td>
                <td>
                  <span className={`badge ${s.active ? 'confirmado' : 'cancelado'}`}>
                    {s.active ? 'Ativo' : 'Inativo'}
                  </span>
                </td>
                <td className="actions">
                  <button className="btn sm" onClick={() => edit(s)}>Editar</button>
                  <button className="btn ghost sm" onClick={() => toggle(s)}>
                    {s.active ? 'Desativar' : 'Reativar'}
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
