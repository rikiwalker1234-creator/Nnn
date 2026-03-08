import React, { useState, useMemo } from 'react';
import { useApp } from '../contexts/AppContext';
import { FiBarChart2, FiTrendingUp, FiPackage, FiAward } from 'react-icons/fi';
import { startOfDay, startOfWeek, startOfMonth, startOfYear, isAfter, format } from 'date-fns';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

const FILTERS = ['daily','weekly','monthly','yearly','grandTotal'];

export default function ReportPage() {
  const { t, sales, products, expenses } = useApp();
  const [filter, setFilter] = useState('monthly');
  const [bestFilter, setBestFilter] = useState('monthly');

  const getStart = (f) => {
    const now = new Date();
    if (f === 'daily') return startOfDay(now);
    if (f === 'weekly') return startOfWeek(now);
    if (f === 'monthly') return startOfMonth(now);
    if (f === 'yearly') return startOfYear(now);
    return null;
  };

  const filteredSales = useMemo(() => {
    const start = getStart(filter);
    if (!start) return sales;
    return sales.filter(s => isAfter(new Date(s.createdAt), start));
  }, [sales, filter]);

  const bestFilteredSales = useMemo(() => {
    const start = getStart(bestFilter);
    if (!start) return sales;
    return sales.filter(s => isAfter(new Date(s.createdAt), start));
  }, [sales, bestFilter]);

  const totalSale = filteredSales.reduce((s, sale) => s + (sale.totalSale || 0), 0);
  const totalCost = filteredSales.reduce((s, sale) => {
    return s + (sale.items || []).reduce((sum, i) => sum + (i.cost || 0) * (i.quantity || 0), 0);
  }, 0);
  const totalServiceFee = filteredSales.reduce((s, sale) => s + (sale.serviceFee || 0), 0);
  const deductExpenses = expenses.filter(e => e.deductProfit).reduce((s, e) => s + parseFloat(e.amount || 0), 0);
  const netProfit = totalSale - totalCost + totalServiceFee - deductExpenses;

  // Best selling
  const bestSelling = useMemo(() => {
    const map = {};
    bestFilteredSales.forEach(sale => {
      (sale.items || []).forEach(i => {
        if (!map[i.productName]) map[i.productName] = { name: i.productName, qty: 0, revenue: 0 };
        map[i.productName].qty += i.quantity || 0;
        map[i.productName].revenue += (i.sellPrice || 0) * (i.quantity || 0);
      });
    });
    return Object.values(map).sort((a, b) => b.qty - a.qty).slice(0, 10);
  }, [bestFilteredSales]);

  // Inventory
  const inventoryLatest = products.reduce((s, p) => s + (parseFloat(p.cost || 0) * parseInt(p.quantity || 0)), 0);
  const inventoryGrandTotal = products.reduce((s, p) => s + (parseFloat(p.sellPrice || 0) * parseInt(p.quantity || 0)), 0);

  // Grand report
  const allTimeSale = sales.reduce((s, sale) => s + (sale.totalSale || 0), 0);
  const allTimeCost = sales.reduce((s, sale) => s + (sale.items || []).reduce((sum, i) => sum + (i.cost || 0) * (i.quantity || 0), 0), 0);
  const allTimeServiceFee = sales.reduce((s, sale) => s + (sale.serviceFee || 0), 0);
  const allTimeProfit = allTimeSale - allTimeCost + allTimeServiceFee - deductExpenses;
  const firstSaleDate = sales.length ? format(new Date(Math.min(...sales.map(s => s.createdAt))), 'dd/MM/yyyy') : '-';
  const lastSaleDate = sales.length ? format(new Date(Math.max(...sales.map(s => s.createdAt))), 'dd/MM/yyyy') : '-';

  const filterLabels = { daily: t.daily, weekly: t.weekly, monthly: t.monthly, yearly: t.yearly, grandTotal: t.grandTotal };

  return (
    <div>
      <div className="section-title" style={{ marginBottom:'24px' }}><FiBarChart2 /> {t.report}</div>

      {/* Filter Tabs */}
      <div style={{ display:'flex', background:'rgba(0,0,0,0.2)', borderRadius:'12px', padding:'4px', marginBottom:'24px', flexWrap:'wrap', gap:'4px' }}>
        {FILTERS.map(f => (
          <button key={f} onClick={() => setFilter(f)}
            style={{
              flex:1, minWidth:'80px', padding:'9px 12px', border:'none', borderRadius:'8px', cursor:'pointer',
              fontFamily:'Nunito,sans-serif', fontWeight:'700', fontSize:'0.82rem',
              background: filter === f ? 'linear-gradient(145deg,#f43f5e,#be123c)' : 'transparent',
              color: filter === f ? 'white' : 'rgba(255,255,255,0.6)',
              boxShadow: filter === f ? '0 4px 12px rgba(159,18,57,0.4)' : 'none',
              transition:'all 0.3s'
            }}>
            {filterLabels[f]}
          </button>
        ))}
      </div>

      {/* Summary Cards */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(200px, 1fr))', gap:'14px', marginBottom:'24px' }}>
        {[
          { label: t.totalSales, value: totalSale, icon:'💰', color:'#86efac' },
          { label: 'Service Fee', value: totalServiceFee, icon:'🔧', color:'#fde68a' },
          { label: t.netProfit, value: netProfit, icon:'📈', color: netProfit >= 0 ? '#86efac' : '#fca5a5' },
          { label: 'Transactions', value: filteredSales.length, icon:'📋', color:'#c4b5fd', noFormat: true },
        ].map(({ label, value, icon, color, noFormat }) => (
          <div key={label} className="glass-card" style={{ padding:'20px' }}>
            <div style={{ fontSize:'0.78rem', color:'rgba(255,255,255,0.6)', marginBottom:'6px' }}>{icon} {label}</div>
            <div style={{ fontFamily:'Cinzel,serif', fontSize:'1.5rem', fontWeight:'700', color }}>
              {noFormat ? value : value.toLocaleString()}
            </div>
          </div>
        ))}
      </div>

      {/* Chart */}
      {bestSelling.length > 0 && (
        <div className="glass-card" style={{ padding:'20px', marginBottom:'24px' }}>
          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'16px', flexWrap:'wrap', gap:'10px' }}>
            <h3 style={{ fontFamily:'Cinzel,serif', color:'#fde68a', fontSize:'0.95rem', display:'flex', alignItems:'center', gap:'8px' }}>
              <FiAward /> {t.bestSelling}
            </h3>
            <div style={{ display:'flex', background:'rgba(0,0,0,0.2)', borderRadius:'8px', padding:'3px', gap:'3px' }}>
              {FILTERS.map(f => (
                <button key={f} onClick={() => setBestFilter(f)}
                  style={{ padding:'5px 10px', border:'none', borderRadius:'6px', cursor:'pointer', fontFamily:'Nunito,sans-serif', fontWeight:'700', fontSize:'0.75rem',
                    background: bestFilter === f ? 'rgba(244,63,94,0.6)' : 'transparent', color: bestFilter === f ? 'white' : 'rgba(255,255,255,0.6)', transition:'all 0.2s' }}>
                  {filterLabels[f].slice(0,3)}
                </button>
              ))}
            </div>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={bestSelling} margin={{ top:5, right:10, left:10, bottom:5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
              <XAxis dataKey="name" tick={{ fill:'rgba(255,255,255,0.7)', fontSize:11 }} />
              <YAxis tick={{ fill:'rgba(255,255,255,0.7)', fontSize:11 }} />
              <Tooltip contentStyle={{ background:'rgba(136,19,55,0.95)', border:'1px solid rgba(255,255,255,0.2)', borderRadius:'10px', color:'white' }} />
              <Bar dataKey="qty" fill="#f43f5e" radius={[6,6,0,0]} name="Qty Sold" />
            </BarChart>
          </ResponsiveContainer>
          {/* Top 10 List */}
          <div style={{ marginTop:'16px' }}>
            {bestSelling.map((item, idx) => (
              <div key={item.name} style={{ display:'flex', alignItems:'center', gap:'12px', padding:'8px 0', borderBottom:'1px solid rgba(255,255,255,0.07)' }}>
                <div style={{ width:'28px', height:'28px', borderRadius:'50%',
                  background: idx === 0 ? 'linear-gradient(145deg,#f5c842,#d97706)' : idx === 1 ? 'linear-gradient(145deg,rgba(255,255,255,0.3),rgba(255,255,255,0.1))' : idx === 2 ? 'linear-gradient(145deg,#cd7c3a,#92400e)' : 'rgba(255,255,255,0.1)',
                  display:'flex', alignItems:'center', justifyContent:'center', fontWeight:'800', fontSize:'0.8rem', flexShrink:0 }}>
                  {idx + 1}
                </div>
                <div style={{ flex:1 }}>
                  <div style={{ fontWeight:'700', fontSize:'0.9rem' }}>{item.name}</div>
                  <div style={{ fontSize:'0.78rem', color:'rgba(255,255,255,0.5)' }}>{item.revenue.toLocaleString()} revenue</div>
                </div>
                <div style={{ fontWeight:'800', color:'#fde68a' }}>{item.qty} sold</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Inventory Asset */}
      <div className="glass-card" style={{ padding:'20px', marginBottom:'24px' }}>
        <h3 style={{ fontFamily:'Cinzel,serif', color:'#fde68a', marginBottom:'16px', fontSize:'0.95rem', display:'flex', alignItems:'center', gap:'8px' }}>
          <FiPackage /> {t.inventoryAsset}
        </h3>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'14px' }}>
          <div style={{ background:'rgba(0,0,0,0.2)', borderRadius:'12px', padding:'16px', textAlign:'center' }}>
            <div style={{ fontSize:'0.78rem', color:'rgba(255,255,255,0.6)', marginBottom:'6px' }}>{t.latestAsset} (Cost)</div>
            <div style={{ fontFamily:'Cinzel,serif', fontSize:'1.3rem', fontWeight:'700', color:'#86efac' }}>{inventoryLatest.toLocaleString()}</div>
          </div>
          <div style={{ background:'rgba(0,0,0,0.2)', borderRadius:'12px', padding:'16px', textAlign:'center' }}>
            <div style={{ fontSize:'0.78rem', color:'rgba(255,255,255,0.6)', marginBottom:'6px' }}>Grand Total (Sell Price)</div>
            <div style={{ fontFamily:'Cinzel,serif', fontSize:'1.3rem', fontWeight:'700', color:'#fde68a' }}>{inventoryGrandTotal.toLocaleString()}</div>
          </div>
        </div>
      </div>

      {/* Grand Report */}
      <div className="glass-card" style={{ padding:'20px' }}>
        <h3 style={{ fontFamily:'Cinzel,serif', color:'#fde68a', marginBottom:'16px', fontSize:'0.95rem', display:'flex', alignItems:'center', gap:'8px' }}>
          <FiTrendingUp /> Grand Report
        </h3>
        <div style={{ fontSize:'0.82rem', color:'rgba(255,255,255,0.5)', marginBottom:'16px' }}>
          {firstSaleDate} → {lastSaleDate}
        </div>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(160px, 1fr))', gap:'12px' }}>
          <div style={{ background:'rgba(0,0,0,0.2)', borderRadius:'12px', padding:'16px', textAlign:'center' }}>
            <div style={{ fontSize:'0.75rem', color:'rgba(255,255,255,0.6)', marginBottom:'4px' }}>Total Sale</div>
            <div style={{ fontFamily:'Cinzel,serif', fontSize:'1.2rem', fontWeight:'700', color:'#86efac' }}>{allTimeSale.toLocaleString()}</div>
          </div>
          <div style={{ background:'rgba(0,0,0,0.2)', borderRadius:'12px', padding:'16px', textAlign:'center' }}>
            <div style={{ fontSize:'0.75rem', color:'rgba(255,255,255,0.6)', marginBottom:'4px' }}>Total Service Fee</div>
            <div style={{ fontFamily:'Cinzel,serif', fontSize:'1.2rem', fontWeight:'700', color:'#fde68a' }}>{allTimeServiceFee.toLocaleString()}</div>
          </div>
          <div style={{ background:'rgba(0,0,0,0.2)', borderRadius:'12px', padding:'16px', textAlign:'center' }}>
            <div style={{ fontSize:'0.75rem', color:'rgba(255,255,255,0.6)', marginBottom:'4px' }}>Total Net Profit</div>
            <div style={{ fontFamily:'Cinzel,serif', fontSize:'1.2rem', fontWeight:'700', color: allTimeProfit >= 0 ? '#86efac' : '#fca5a5' }}>{allTimeProfit.toLocaleString()}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
