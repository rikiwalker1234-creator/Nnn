import React, { useState, useMemo } from 'react';
import { useApp } from '../contexts/AppContext';
import { FiUsers, FiSearch, FiCheck } from 'react-icons/fi';
import { format } from 'date-fns';

export default function CustomerPage() {
  const { t, customers, markCustomerPaid } = useApp();
  const [search, setSearch] = useState('');
  const [sortMode, setSortMode] = useState('alpha'); // 'alpha' | 'balance'
  const [expandedId, setExpandedId] = useState(null);

  const filtered = useMemo(() => {
    let list = customers.filter(c => c.name?.toLowerCase().includes(search.toLowerCase()));
    if (sortMode === 'alpha') list = list.sort((a,b) => (a.name||'').localeCompare(b.name||''));
    else list = list.sort((a,b) => (b.totalBalance||0) - (a.totalBalance||0));
    return list;
  }, [customers, search, sortMode]);

  return (
    <div>
      <div className="section-title" style={{ marginBottom:'24px' }}>
        <FiUsers /> {t.customer}
      </div>

      {/* Controls */}
      <div style={{ display:'flex', gap:'12px', marginBottom:'20px', flexWrap:'wrap' }}>
        <div style={{ position:'relative', flex:1, minWidth:'200px' }}>
          <FiSearch style={{ position:'absolute', left:'14px', top:'50%', transform:'translateY(-50%)', color:'rgba(255,255,255,0.5)' }} />
          <input className="input-3d" placeholder={t.search} value={search} onChange={e => setSearch(e.target.value)} style={{ paddingLeft:'42px' }} />
        </div>
        <div style={{ display:'flex', background:'rgba(0,0,0,0.2)', borderRadius:'10px', padding:'4px', gap:'4px' }}>
          <button onClick={() => setSortMode('alpha')}
            style={{ padding:'8px 14px', border:'none', borderRadius:'8px', cursor:'pointer', fontFamily:'Nunito,sans-serif', fontWeight:'700', fontSize:'0.85rem',
              background: sortMode === 'alpha' ? 'linear-gradient(145deg,#f43f5e,#be123c)' : 'transparent',
              color: sortMode === 'alpha' ? 'white' : 'rgba(255,255,255,0.6)', transition:'all 0.3s' }}>
            {t.sortAlpha}
          </button>
          <button onClick={() => setSortMode('balance')}
            style={{ padding:'8px 14px', border:'none', borderRadius:'8px', cursor:'pointer', fontFamily:'Nunito,sans-serif', fontWeight:'700', fontSize:'0.85rem',
              background: sortMode === 'balance' ? 'linear-gradient(145deg,#f43f5e,#be123c)' : 'transparent',
              color: sortMode === 'balance' ? 'white' : 'rgba(255,255,255,0.6)', transition:'all 0.3s' }}>
            {t.sortBalance}
          </button>
        </div>
      </div>

      {/* Customer Cards */}
      {filtered.length === 0 ? (
        <div className="glass-card" style={{ padding:'40px', textAlign:'center', color:'rgba(255,255,255,0.5)' }}>
          <FiUsers style={{ fontSize:'48px', marginBottom:'12px', display:'block', margin:'0 auto 12px' }} />
          {t.noData}
        </div>
      ) : (
        <div style={{ display:'flex', flexDirection:'column', gap:'12px' }}>
          {filtered.map(c => (
            <div key={c.id} className="glass-card" style={{ padding:'0', overflow:'hidden' }}>
              {/* Customer Header */}
              <div onClick={() => setExpandedId(expandedId === c.id ? null : c.id)}
                style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'16px 20px', cursor:'pointer' }}>
                <div style={{ display:'flex', alignItems:'center', gap:'14px' }}>
                  <div style={{ width:'44px', height:'44px', borderRadius:'50%',
                    background:'linear-gradient(145deg, #f43f5e, #9f1239)',
                    display:'flex', alignItems:'center', justifyContent:'center',
                    fontFamily:'Cinzel,serif', fontWeight:'700', fontSize:'1.1rem',
                    boxShadow:'0 4px 15px rgba(159,18,57,0.4)' }}>
                    {(c.name||'?')[0].toUpperCase()}
                  </div>
                  <div>
                    <div style={{ fontWeight:'700', fontSize:'1rem' }}>{c.name}</div>
                    <div style={{ fontSize:'0.8rem', color:'rgba(255,255,255,0.6)' }}>
                      {(c.sales||[]).length} transactions
                    </div>
                  </div>
                </div>
                <div style={{ textAlign:'right' }}>
                  <div style={{ fontSize:'0.75rem', color:'rgba(255,255,255,0.5)', marginBottom:'2px' }}>{t.balance}</div>
                  <div style={{ fontWeight:'800', fontSize:'1.1rem', color: (c.totalBalance||0) > 0 ? '#fca5a5' : '#86efac' }}>
                    {(c.totalBalance||0).toLocaleString()}
                  </div>
                </div>
              </div>

              {/* Expanded Sales */}
              {expandedId === c.id && (
                <div style={{ borderTop:'1px solid rgba(255,255,255,0.1)', padding:'16px 20px', background:'rgba(0,0,0,0.15)' }}>
                  <table className="table-3d" style={{ marginBottom:'0' }}>
                    <thead>
                      <tr>
                        <th>Products</th>
                        <th>{t.date}</th>
                        <th>Sale Total</th>
                        <th>{t.balance}</th>
                        <th>Status</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(c.sales||[]).map((s, idx) => (
                        <tr key={idx}>
                          <td data-label="Products" style={{ fontSize:'0.82rem' }}>
                            {(s.items||[]).map(i => `${i.productName} x${i.quantity}`).join(', ')}
                          </td>
                          <td data-label={t.date} style={{ fontSize:'0.8rem', color:'rgba(255,255,255,0.6)' }}>
                            {s.date ? format(new Date(s.date), 'dd/MM/yy') : '-'}
                          </td>
                          <td data-label="Sale Total" style={{ color:'#86efac' }}>
                            {(s.totalWithFee||0).toLocaleString()}
                          </td>
                          <td data-label={t.balance} style={{ color:(s.balance||0)>0?'#fca5a5':'#86efac', fontWeight:'700' }}>
                            {(s.balance||0).toLocaleString()}
                          </td>
                          <td data-label="Status">
                            <span className={`badge ${s.isPaid ? 'paid' : 'unpaid'}`}>
                              {s.isPaid ? '✓ ' + t.paid : '⚠ ' + t.unpaid}
                            </span>
                          </td>
                          <td data-label="Action">
                            {!s.isPaid && (
                              <button className="btn-3d success" onClick={() => markCustomerPaid(c.id, idx)}
                                style={{ padding:'5px 10px', fontSize:'0.78rem', display:'flex', alignItems:'center', gap:'4px' }}>
                                <FiCheck /> {t.markPaid}
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
