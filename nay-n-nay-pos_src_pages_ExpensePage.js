import React, { useState, useMemo } from 'react';
import { useApp } from '../contexts/AppContext';
import { FiDollarSign, FiPlus, FiEdit2, FiTrash2 } from 'react-icons/fi';
import { format } from 'date-fns';

export default function ExpensePage() {
  const { t, expenses, addExpense, updateExpense, deleteExpense } = useApp();
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [confirmDel, setConfirmDel] = useState(null);
  const [form, setForm] = useState({ name:'', amount:'', deductProfit: true, date: format(new Date(),'yyyy-MM-dd') });

  const totalExpenses = useMemo(() => expenses.filter(e => e.deductProfit).reduce((s, e) => s + parseFloat(e.amount||0), 0), [expenses]);
  const totalAll = useMemo(() => expenses.reduce((s, e) => s + parseFloat(e.amount||0), 0), [expenses]);

  const openAdd = () => {
    setEditing(null);
    setForm({ name:'', amount:'', deductProfit: true, date: format(new Date(),'yyyy-MM-dd') });
    setShowModal(true);
  };

  const openEdit = (e) => {
    setEditing(e);
    setForm({ name: e.name, amount: e.amount, deductProfit: e.deductProfit, date: e.date || format(new Date(),'yyyy-MM-dd') });
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!form.name || !form.amount) return;
    if (editing) await updateExpense(editing.id, form);
    else await addExpense(form);
    setShowModal(false);
  };

  const handleDelete = async () => {
    await deleteExpense(confirmDel);
    setConfirmDel(null);
  };

  return (
    <div>
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'24px', flexWrap:'wrap', gap:'12px' }}>
        <div className="section-title"><FiDollarSign /> {t.expense}</div>
        <button className="btn-3d" onClick={openAdd} style={{ display:'flex', alignItems:'center', gap:'8px' }}>
          <FiPlus /> {t.addExpense}
        </button>
      </div>

      {/* Summary Cards */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(180px, 1fr))', gap:'14px', marginBottom:'24px' }}>
        <div className="glass-card" style={{ padding:'20px', textAlign:'center' }}>
          <div style={{ fontSize:'0.8rem', color:'rgba(255,255,255,0.6)', marginBottom:'6px' }}>Total All Expenses</div>
          <div style={{ fontFamily:'Cinzel,serif', fontSize:'1.4rem', fontWeight:'700', color:'#fca5a5' }}>
            {totalAll.toLocaleString()}
          </div>
        </div>
        <div className="glass-card" style={{ padding:'20px', textAlign:'center' }}>
          <div style={{ fontSize:'0.8rem', color:'rgba(255,255,255,0.6)', marginBottom:'6px' }}>Deducted from Profit</div>
          <div style={{ fontFamily:'Cinzel,serif', fontSize:'1.4rem', fontWeight:'700', color:'#fde68a' }}>
            {totalExpenses.toLocaleString()}
          </div>
        </div>
      </div>

      {/* Expense List */}
      <div className="glass-card" style={{ padding:'20px', overflowX:'auto' }}>
        {expenses.length === 0 ? (
          <div style={{ textAlign:'center', padding:'40px', color:'rgba(255,255,255,0.5)' }}>{t.noData}</div>
        ) : (
          <table className="table-3d">
            <thead>
              <tr>
                <th>{t.expenseName}</th>
                <th>{t.amount}</th>
                <th>{t.date}</th>
                <th>{t.deductProfit}</th>
                <th>{t.actions}</th>
              </tr>
            </thead>
            <tbody>
              {[...expenses].sort((a,b) => b.createdAt - a.createdAt).map(e => (
                <tr key={e.id}>
                  <td data-label={t.expenseName} style={{ fontWeight:'700' }}>{e.name}</td>
                  <td data-label={t.amount} style={{ color:'#fca5a5', fontWeight:'700' }}>{parseFloat(e.amount||0).toLocaleString()}</td>
                  <td data-label={t.date} style={{ color:'rgba(255,255,255,0.6)', fontSize:'0.85rem' }}>
                    {e.date ? format(new Date(e.date),'dd/MM/yyyy') : '-'}
                  </td>
                  <td data-label={t.deductProfit}>
                    <span style={{
                      padding:'3px 10px', borderRadius:'20px', fontSize:'0.8rem', fontWeight:'700',
                      background: e.deductProfit ? 'rgba(220,38,38,0.25)' : 'rgba(255,255,255,0.1)',
                      border: `1px solid ${e.deductProfit ? 'rgba(220,38,38,0.5)' : 'rgba(255,255,255,0.2)'}`,
                      color: e.deductProfit ? '#fca5a5' : 'rgba(255,255,255,0.6)'
                    }}>
                      {e.deductProfit ? `✓ ${t.yes}` : `✗ ${t.no}`}
                    </span>
                  </td>
                  <td data-label={t.actions}>
                    <div style={{ display:'flex', gap:'8px' }}>
                      <button className="btn-3d secondary" onClick={() => openEdit(e)} style={{ padding:'6px 12px' }}><FiEdit2 /></button>
                      <button className="btn-3d danger" onClick={() => setConfirmDel(e.id)} style={{ padding:'6px 12px' }}><FiTrash2 /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <h2 style={{ fontFamily:'Cinzel,serif', color:'#fde68a', marginBottom:'20px' }}>
              {editing ? `✏️ Edit Expense` : `➕ ${t.addExpense}`}
            </h2>
            <div className="form-group">
              <label>{t.expenseName}</label>
              <input className="input-3d" placeholder="Expense name..." value={form.name} onChange={e => setForm(f=>({...f, name:e.target.value}))} />
            </div>
            <div className="form-group">
              <label>{t.amount}</label>
              <input className="input-3d" type="number" value={form.amount} onChange={e => setForm(f=>({...f, amount:e.target.value}))} />
            </div>
            <div className="form-group">
              <label>{t.date}</label>
              <input className="input-3d" type="date" value={form.date} onChange={e => setForm(f=>({...f, date:e.target.value}))} />
            </div>
            <div className="form-group">
              <label>{t.deductProfit}</label>
              <div style={{ display:'flex', gap:'10px', marginTop:'8px' }}>
                {[true, false].map(val => (
                  <button key={String(val)} onClick={() => setForm(f=>({...f, deductProfit:val}))}
                    style={{
                      flex:1, padding:'10px', border:'none', borderRadius:'10px', cursor:'pointer',
                      fontFamily:'Nunito,sans-serif', fontWeight:'700',
                      background: form.deductProfit === val ? 'linear-gradient(145deg,#f43f5e,#be123c)' : 'rgba(255,255,255,0.1)',
                      color: 'white', boxShadow: form.deductProfit === val ? '0 4px 12px rgba(159,18,57,0.4)' : 'none',
                      transition:'all 0.3s'
                    }}>
                    {val ? `✓ ${t.yes}` : `✗ ${t.no}`}
                  </button>
                ))}
              </div>
            </div>
            <div style={{ display:'flex', gap:'10px', marginTop:'20px' }}>
              <button className="btn-3d" onClick={handleSave} style={{ flex:1 }}>{t.save}</button>
              <button className="btn-3d secondary" onClick={() => setShowModal(false)} style={{ flex:1 }}>{t.cancel}</button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirm */}
      {confirmDel && (
        <div className="modal-overlay" onClick={() => setConfirmDel(null)}>
          <div className="modal-box" style={{ maxWidth:'360px', textAlign:'center' }} onClick={e => e.stopPropagation()}>
            <div style={{ fontSize:'48px', marginBottom:'16px' }}>🗑️</div>
            <h3 style={{ color:'#fde68a', marginBottom:'16px' }}>{t.confirmDelete}</h3>
            <div style={{ display:'flex', gap:'10px' }}>
              <button className="btn-3d danger" onClick={handleDelete} style={{ flex:1 }}>{t.delete}</button>
              <button className="btn-3d secondary" onClick={() => setConfirmDel(null)} style={{ flex:1 }}>{t.cancel}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
