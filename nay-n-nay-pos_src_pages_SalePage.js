import React, { useState, useMemo } from 'react';
import { useApp } from '../contexts/AppContext';
import { FiPlus, FiTrash2, FiEdit2, FiShoppingCart, FiCheck, FiMinus } from 'react-icons/fi';
import { format } from 'date-fns';

export default function SalePage() {
  const { t, products, sales, addSale, deleteSale, updateSale } = useApp();
  const [showCart, setShowCart] = useState(false);
  const [cart, setCart] = useState([]);
  const [cartForm, setCartForm] = useState({ customerName:'', serviceFee:'0', payAmount:'', date: format(new Date(), 'yyyy-MM-dd') });
  const [confirmDel, setConfirmDel] = useState(null);
  const [editingSale, setEditingSale] = useState(null);
  const [loading, setLoading] = useState(false);

  const sortedSales = useMemo(() => [...sales].sort((a,b) => b.createdAt - a.createdAt), [sales]);

  const addToCart = (product) => {
    const existing = cart.find(c => c.productId === product.id);
    const maxQty = parseInt(product.quantity) || 0;
    if (existing) {
      if (existing.quantity >= maxQty) return;
      setCart(cart.map(c => c.productId === product.id ? {...c, quantity: c.quantity+1} : c));
    } else {
      if (maxQty < 1) return;
      setCart([...cart, { productId: product.id, productName: product.product, cost: parseFloat(product.cost), sellPrice: parseFloat(product.sellPrice), quantity: 1, maxQty }]);
    }
  };

  const removeFromCart = (productId) => setCart(cart.filter(c => c.productId !== productId));
  const updateQty = (productId, qty) => {
    if (qty < 1) { removeFromCart(productId); return; }
    setCart(cart.map(c => c.productId === productId ? {...c, quantity: Math.min(qty, c.maxQty)} : c));
  };

  const totalSale = cart.reduce((s, i) => s + i.sellPrice * i.quantity, 0);
  const serviceFee = parseFloat(cartForm.serviceFee) || 0;
  const totalWithFee = totalSale + serviceFee;
  const payAmount = parseFloat(cartForm.payAmount) || 0;
  const balance = Math.max(0, totalWithFee - payAmount);
  const isPaid = totalWithFee > 0 && payAmount >= totalWithFee;

  const handleCheckout = async () => {
    if (!cart.length || !cartForm.customerName) return;
    setLoading(true);
    try {
      await addSale({ ...cartForm, items: cart });
      setCart([]);
      setCartForm({ customerName:'', serviceFee:'0', payAmount:'', date: format(new Date(), 'yyyy-MM-dd') });
      setShowCart(false);
    } catch(e) { console.error(e); }
    setLoading(false);
  };

  const handleDelete = async () => {
    await deleteSale(confirmDel);
    setConfirmDel(null);
  };

  return (
    <div>
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'24px', flexWrap:'wrap', gap:'12px' }}>
        <div className="section-title">
          <FiShoppingCart /> {t.sale}
        </div>
        <button className="btn-3d" onClick={() => setShowCart(true)} style={{ display:'flex', alignItems:'center', gap:'8px' }}>
          <FiShoppingCart /> {t.cart} {cart.length > 0 && <span style={{ background:'rgba(255,255,255,0.3)', borderRadius:'50%', width:'20px', height:'20px', display:'inline-flex', alignItems:'center', justifyContent:'center', fontSize:'0.75rem' }}>{cart.length}</span>}
        </button>
      </div>

      {/* Product Grid for adding to cart */}
      <div className="glass-card" style={{ padding:'20px', marginBottom:'20px' }}>
        <h3 style={{ fontFamily:'Cinzel,serif', color:'#fde68a', marginBottom:'14px', fontSize:'0.95rem' }}>📦 {t.addToCart}</h3>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(160px, 1fr))', gap:'10px' }}>
          {products.filter(p => parseInt(p.quantity) > 0).sort((a,b)=>(a.product||'').localeCompare(b.product||'')).map(p => (
            <button key={p.id} onClick={() => addToCart(p)}
              style={{
                background:'rgba(255,255,255,0.08)', border:'1px solid rgba(255,255,255,0.15)',
                borderRadius:'12px', padding:'12px', cursor:'pointer', color:'white',
                fontFamily:'Nunito,sans-serif', textAlign:'left', transition:'all 0.2s ease'
              }}
              onMouseEnter={e => e.currentTarget.style.background='rgba(255,255,255,0.15)'}
              onMouseLeave={e => e.currentTarget.style.background='rgba(255,255,255,0.08)'}>
              <div style={{ fontWeight:'700', fontSize:'0.9rem', marginBottom:'4px' }}>{p.product}</div>
              <div style={{ fontSize:'0.8rem', color:'#86efac' }}>{parseFloat(p.sellPrice||0).toLocaleString()}</div>
              <div style={{ fontSize:'0.75rem', color:'rgba(255,255,255,0.5)' }}>Qty: {p.quantity}</div>
              <div style={{ marginTop:'6px', textAlign:'center', fontSize:'1.2rem' }}>+</div>
            </button>
          ))}
        </div>
      </div>

      {/* Sales List */}
      <div className="glass-card" style={{ padding:'20px', overflowX:'auto' }}>
        <h3 style={{ fontFamily:'Cinzel,serif', color:'#fde68a', marginBottom:'16px', fontSize:'0.95rem' }}>📋 Sales History</h3>
        {sortedSales.length === 0 ? (
          <div style={{ textAlign:'center', padding:'30px', color:'rgba(255,255,255,0.5)' }}>{t.noData}</div>
        ) : (
          <table className="table-3d">
            <thead>
              <tr>
                <th>Customer</th>
                <th>{t.date}</th>
                <th>{t.totalSale}</th>
                <th>{t.serviceFee}</th>
                <th>{t.totalWithFee}</th>
                <th>{t.pay}</th>
                <th>Status</th>
                <th>{t.actions}</th>
              </tr>
            </thead>
            <tbody>
              {sortedSales.map(s => (
                <tr key={s.id}>
                  <td data-label="Customer" style={{ fontWeight:'700' }}>{s.customerName}</td>
                  <td data-label={t.date} style={{ fontSize:'0.82rem', color:'rgba(255,255,255,0.7)' }}>
                    {s.date ? format(new Date(s.date), 'dd/MM/yy') : '-'}
                  </td>
                  <td data-label={t.totalSale} style={{ color:'#86efac' }}>{(s.totalSale||0).toLocaleString()}</td>
                  <td data-label={t.serviceFee} style={{ color:'#fde68a' }}>{(s.serviceFee||0).toLocaleString()}</td>
                  <td data-label={t.totalWithFee} style={{ color:'#fb7185', fontWeight:'700' }}>{(s.totalWithFee||0).toLocaleString()}</td>
                  <td data-label={t.pay}>{(s.payAmount||0).toLocaleString()}</td>
                  <td data-label="Status">
                    <span className={`badge ${s.isPaid ? 'paid' : 'unpaid'}`}>
                      {s.isPaid ? '✓ ' + t.paid : '⚠ ' + t.unpaid}
                    </span>
                  </td>
                  <td data-label={t.actions}>
                    <div style={{ display:'flex', gap:'6px' }}>
                      <button className="btn-3d danger" onClick={() => setConfirmDel(s)} style={{ padding:'6px 10px', fontSize:'0.8rem' }}>
                        <FiTrash2 />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Cart Modal */}
      {showCart && (
        <div className="modal-overlay" onClick={() => setShowCart(false)}>
          <div className="modal-box" style={{ maxWidth:'560px' }} onClick={e => e.stopPropagation()}>
            <h2 style={{ fontFamily:'Cinzel,serif', color:'#fde68a', marginBottom:'20px' }}>🛒 {t.cart}</h2>

            {/* Cart Items */}
            {cart.length === 0 ? (
              <div style={{ textAlign:'center', padding:'20px', color:'rgba(255,255,255,0.5)', marginBottom:'16px' }}>
                Cart is empty. Add products first.
              </div>
            ) : (
              <div style={{ marginBottom:'16px', maxHeight:'200px', overflowY:'auto' }}>
                {cart.map(item => (
                  <div key={item.productId} style={{ display:'flex', alignItems:'center', gap:'10px', padding:'10px', background:'rgba(255,255,255,0.07)', borderRadius:'10px', marginBottom:'8px' }}>
                    <div style={{ flex:1 }}>
                      <div style={{ fontWeight:'700', fontSize:'0.9rem' }}>{item.productName}</div>
                      <div style={{ fontSize:'0.8rem', color:'#86efac' }}>{item.sellPrice.toLocaleString()} × {item.quantity} = {(item.sellPrice * item.quantity).toLocaleString()}</div>
                    </div>
                    <div style={{ display:'flex', alignItems:'center', gap:'6px' }}>
                      <button onClick={() => updateQty(item.productId, item.quantity-1)} style={{ background:'rgba(255,255,255,0.1)', border:'none', color:'white', width:'28px', height:'28px', borderRadius:'6px', cursor:'pointer', fontSize:'14px' }}>-</button>
                      <span style={{ fontWeight:'700', minWidth:'24px', textAlign:'center' }}>{item.quantity}</span>
                      <button onClick={() => updateQty(item.productId, item.quantity+1)} style={{ background:'rgba(255,255,255,0.1)', border:'none', color:'white', width:'28px', height:'28px', borderRadius:'6px', cursor:'pointer', fontSize:'14px' }}>+</button>
                      <button onClick={() => removeFromCart(item.productId)} style={{ background:'rgba(220,38,38,0.3)', border:'none', color:'#fca5a5', width:'28px', height:'28px', borderRadius:'6px', cursor:'pointer' }}><FiTrash2 /></button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Form */}
            <div className="form-group">
              <label>👤 Customer Name</label>
              <input className="input-3d" placeholder="Customer name..." value={cartForm.customerName} onChange={e => setCartForm(f=>({...f, customerName:e.target.value}))} />
            </div>
            <div className="form-group">
              <label>📅 {t.date}</label>
              <input className="input-3d" type="date" value={cartForm.date} onChange={e => setCartForm(f=>({...f, date:e.target.value}))} />
            </div>
            <div className="form-group">
              <label>🔧 {t.serviceFee}</label>
              <input className="input-3d" type="number" value={cartForm.serviceFee} onChange={e => setCartForm(f=>({...f, serviceFee:e.target.value}))} />
            </div>
            <div className="form-group">
              <label>💵 {t.pay}</label>
              <input className="input-3d" type="number" value={cartForm.payAmount} onChange={e => setCartForm(f=>({...f, payAmount:e.target.value}))} />
            </div>

            {/* Summary */}
            {cart.length > 0 && (
              <div style={{ background:'rgba(0,0,0,0.2)', borderRadius:'12px', padding:'14px', marginBottom:'16px' }}>
                <div style={{ display:'flex', justifyContent:'space-between', marginBottom:'6px' }}>
                  <span style={{ color:'rgba(255,255,255,0.7)' }}>① {t.totalSale}:</span>
                  <span style={{ color:'#86efac', fontWeight:'700' }}>{totalSale.toLocaleString()}</span>
                </div>
                <div style={{ display:'flex', justifyContent:'space-between', marginBottom:'6px' }}>
                  <span style={{ color:'rgba(255,255,255,0.7)' }}>② {t.serviceFee}:</span>
                  <span style={{ color:'#fde68a', fontWeight:'700' }}>{serviceFee.toLocaleString()}</span>
                </div>
                <div style={{ display:'flex', justifyContent:'space-between', marginBottom:'6px', borderTop:'1px solid rgba(255,255,255,0.1)', paddingTop:'6px' }}>
                  <span style={{ color:'rgba(255,255,255,0.7)' }}>③ {t.totalWithFee}:</span>
                  <span style={{ color:'#fb7185', fontWeight:'800', fontSize:'1.05rem' }}>{totalWithFee.toLocaleString()}</span>
                </div>
                <div style={{ display:'flex', justifyContent:'space-between', marginBottom:'4px' }}>
                  <span style={{ color:'rgba(255,255,255,0.7)' }}>{t.balance}:</span>
                  <span style={{ fontWeight:'700', color: balance > 0 ? '#fca5a5' : '#86efac' }}>{balance.toLocaleString()}</span>
                </div>
                <div style={{ display:'flex', justifyContent:'flex-end', marginTop:'8px' }}>
                  <span className={`badge ${isPaid ? 'paid' : 'unpaid'}`}>{isPaid ? '✓ ' + t.paid : '⚠ ' + t.unpaid}</span>
                </div>
              </div>
            )}

            <div style={{ display:'flex', gap:'10px' }}>
              <button className="btn-3d success" onClick={handleCheckout} disabled={loading || cart.length === 0 || !cartForm.customerName} style={{ flex:1, display:'flex', alignItems:'center', justifyContent:'center', gap:'8px' }}>
                <FiCheck /> {loading ? '...' : t.checkout}
              </button>
              <button className="btn-3d secondary" onClick={() => setShowCart(false)} style={{ flex:1 }}>{t.cancel}</button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirm */}
      {confirmDel && (
        <div className="modal-overlay" onClick={() => setConfirmDel(null)}>
          <div className="modal-box" style={{ maxWidth:'360px', textAlign:'center' }} onClick={e => e.stopPropagation()}>
            <div style={{ fontSize:'48px', marginBottom:'16px' }}>🗑️</div>
            <h3 style={{ color:'#fde68a', marginBottom:'8px' }}>{t.confirmDelete}</h3>
            <p style={{ color:'rgba(255,255,255,0.6)', fontSize:'0.85rem', marginBottom:'20px' }}>
              Stock will be restored to Purchase.
            </p>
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
