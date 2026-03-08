import React, { useState, useMemo } from 'react';
import { useApp } from '../contexts/AppContext';
import { FiPlus, FiEdit2, FiTrash2, FiSearch, FiPackage } from 'react-icons/fi';
import { format, addMonths, isAfter, isBefore } from 'date-fns';

export default function PurchasePage() {
  const { t, products, addProduct, updateProduct, deleteProduct } = useApp();
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [confirmDel, setConfirmDel] = useState(null);
  const [form, setForm] = useState({ product:'', cost:'', sellPrice:'', quantity:'', expiredDate:'' });

  const threeMonthsFromNow = addMonths(new Date(), 3);

  const filtered = useMemo(() => {
    return [...products]
      .filter(p => p.product?.toLowerCase().includes(search.toLowerCase()))
      .sort((a, b) => (a.product || '').localeCompare(b.product || ''));
  }, [products, search]);

  const getBarType = (p) => {
    const expireSoon = p.expiredDate && isBefore(new Date(p.expiredDate), threeMonthsFromNow) && isAfter(new Date(p.expiredDate), new Date());
    const lowStock = parseInt(p.quantity) < 10;
    if (expireSoon && lowStock) return 'gradient';
    if (expireSoon) return 'yellow';
    if (lowStock) return 'red';
    return null;
  };

  const openAdd = () => {
    setEditing(null);
    setForm({ product:'', cost:'', sellPrice:'', quantity:'', expiredDate:'' });
    setShowModal(true);
  };

  const openEdit = (p) => {
    setEditing(p);
    setForm({ product:p.product, cost:p.cost, sellPrice:p.sellPrice, quantity:p.quantity, expiredDate:p.expiredDate });
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!form.product) return;
    if (editing) await updateProduct(editing.id, form);
    else await addProduct(form);
    setShowModal(false);
  };

  const handleDelete = async () => {
    await deleteProduct(confirmDel);
    setConfirmDel(null);
  };

  return (
    <div>
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'24px', flexWrap:'wrap', gap:'12px' }}>
        <div className="section-title">
          <FiPackage /> {t.purchase}
        </div>
        <button className="btn-3d" onClick={openAdd} style={{ display:'flex', alignItems:'center', gap:'8px' }}>
          <FiPlus /> {t.addProduct}
        </button>
      </div>

      {/* Search */}
      <div style={{ position:'relative', marginBottom:'20px' }}>
        <FiSearch style={{ position:'absolute', left:'14px', top:'50%', transform:'translateY(-50%)', color:'rgba(255,255,255,0.5)', fontSize:'16px' }} />
        <input className="input-3d" placeholder={t.search} value={search} onChange={e => setSearch(e.target.value)}
          style={{ paddingLeft:'42px' }} />
      </div>

      {/* Table */}
      <div className="glass-card" style={{ padding:'20px', overflowX:'auto' }}>
        {filtered.length === 0 ? (
          <div style={{ textAlign:'center', padding:'40px', color:'rgba(255,255,255,0.5)' }}>
            <FiPackage style={{ fontSize:'48px', marginBottom:'12px', display:'block', margin:'0 auto 12px' }} />
            {t.noData}
          </div>
        ) : (
          <table className="table-3d">
            <thead>
              <tr>
                <th>{t.product}</th>
                <th>{t.cost}</th>
                <th>{t.sellPrice}</th>
                <th>{t.quantity}</th>
                <th>{t.expiredDate}</th>
                <th>{t.actions}</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(p => {
                const bar = getBarType(p);
                return (
                  <tr key={p.id}>
                    <td data-label={t.product}>
                      <div>
                        <span style={{ fontWeight:'700' }}>{p.product}</span>
                        {bar && <div className={`status-bar ${bar}`} />}
                      </div>
                    </td>
                    <td data-label={t.cost} style={{ color:'#fda4af' }}>
                      {parseFloat(p.cost || 0).toLocaleString()}
                    </td>
                    <td data-label={t.sellPrice} style={{ color:'#86efac' }}>
                      {parseFloat(p.sellPrice || 0).toLocaleString()}
                    </td>
                    <td data-label={t.quantity}>
                      <span style={{ 
                        fontWeight:'700', 
                        color: parseInt(p.quantity) < 10 ? '#fca5a5' : 'white'
                      }}>
                        {p.quantity}
                      </span>
                    </td>
                    <td data-label={t.expiredDate} style={{ color: getBarType(p) ? '#fde68a' : 'rgba(255,255,255,0.8)' }}>
                      {p.expiredDate ? format(new Date(p.expiredDate), 'dd/MM/yyyy') : '-'}
                    </td>
                    <td data-label={t.actions}>
                      <div style={{ display:'flex', gap:'8px' }}>
                        <button className="btn-3d secondary" onClick={() => openEdit(p)} style={{ padding:'6px 12px', fontSize:'0.8rem' }}>
                          <FiEdit2 />
                        </button>
                        <button className="btn-3d danger" onClick={() => setConfirmDel(p.id)} style={{ padding:'6px 12px', fontSize:'0.8rem' }}>
                          <FiTrash2 />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Legend */}
      <div style={{ display:'flex', gap:'16px', marginTop:'14px', flexWrap:'wrap' }}>
        {[
          { color:'yellow', label: language => 'Expire < 3 months' },
          { color:'red', label: () => 'Stock < 10' },
          { color:'gradient', label: () => 'Both conditions' },
        ].map(({ color, label }) => (
          <div key={color} style={{ display:'flex', alignItems:'center', gap:'8px' }}>
            <div className={`status-bar ${color}`} style={{ width:'30px', height:'6px' }} />
            <span style={{ fontSize:'0.78rem', color:'rgba(255,255,255,0.6)' }}>{label()}</span>
          </div>
        ))}
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <h2 style={{ fontFamily:'Cinzel,serif', color:'#fde68a', marginBottom:'20px', fontSize:'1.1rem' }}>
              {editing ? t.editProduct : t.addProduct}
            </h2>
            {[
              { label: t.product, key:'product', type:'text' },
              { label: t.cost, key:'cost', type:'number' },
              { label: t.sellPrice, key:'sellPrice', type:'number' },
              { label: t.quantity, key:'quantity', type:'number' },
              { label: t.expiredDate, key:'expiredDate', type:'date' },
            ].map(({ label, key, type }) => (
              <div className="form-group" key={key}>
                <label>{label}</label>
                <input className="input-3d" type={type} value={form[key]} onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))} />
              </div>
            ))}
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
