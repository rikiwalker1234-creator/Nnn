import React, { useState } from 'react';
import { useApp } from '../contexts/AppContext';
import { FiShoppingBag, FiShoppingCart, FiUsers, FiDollarSign, FiBarChart2, FiSettings, FiLogOut, FiGlobe, FiMenu, FiX } from 'react-icons/fi';

const navItems = [
  { key: 'purchase', icon: <FiShoppingBag /> },
  { key: 'sale', icon: <FiShoppingCart /> },
  { key: 'customer', icon: <FiUsers /> },
  { key: 'expense', icon: <FiDollarSign /> },
  { key: 'report', icon: <FiBarChart2 /> },
  { key: 'system', icon: <FiSettings /> },
];

export default function Layout({ currentPage, setCurrentPage, children }) {
  const { t, logout, toggleLanguage, language, user } = useApp();
  const [menuOpen, setMenuOpen] = useState(false);

  const labels = {
    purchase: t.purchase,
    sale: t.sale,
    customer: t.customer,
    expense: t.expense,
    report: t.report,
    system: t.system,
  };

  return (
    <div style={{ display:'flex', minHeight:'100vh', position:'relative' }}>
      {/* Sidebar - Desktop */}
      <aside style={{
        width:'220px', flexShrink:0,
        background:'linear-gradient(180deg, rgba(0,0,0,0.3) 0%, rgba(0,0,0,0.15) 100%)',
        backdropFilter:'blur(20px)',
        borderRight:'1px solid rgba(255,255,255,0.12)',
        padding:'24px 0',
        display:'flex', flexDirection:'column',
        position:'fixed', top:0, left:0, bottom:0, zIndex:100,
      }} className="sidebar-desktop">
        {/* Logo */}
        <div style={{ padding:'0 20px 24px', borderBottom:'1px solid rgba(255,255,255,0.1)' }}>
          <div style={{ display:'flex', alignItems:'center', gap:'10px' }}>
            <div style={{ fontSize:'28px', filter:'drop-shadow(0 0 10px rgba(245,200,66,0.6))' }}>💰</div>
            <div>
              <div style={{ fontFamily:'Cinzel,serif', fontSize:'0.85rem', fontWeight:'700', color:'#fde68a', lineHeight:1.2 }}>Nay N Nay</div>
              <div style={{ fontFamily:'Cinzel,serif', fontSize:'0.7rem', color:'rgba(255,255,255,0.5)', letterSpacing:'0.1em' }}>POS SYSTEM</div>
            </div>
          </div>
        </div>

        {/* Nav Items */}
        <nav style={{ flex:1, padding:'16px 12px' }}>
          {navItems.map(({ key, icon }) => (
            <button key={key} onClick={() => setCurrentPage(key)}
              style={{
                width:'100%', display:'flex', alignItems:'center', gap:'12px',
                padding:'12px 14px', borderRadius:'12px', border:'none', cursor:'pointer',
                marginBottom:'4px',
                background: currentPage === key
                  ? 'linear-gradient(145deg, rgba(244,63,94,0.5), rgba(190,18,60,0.3))'
                  : 'transparent',
                color: currentPage === key ? 'white' : 'rgba(255,255,255,0.6)',
                fontFamily:'Nunito,sans-serif', fontWeight:'700', fontSize:'0.9rem',
                boxShadow: currentPage === key ? '0 4px 15px rgba(159,18,57,0.3), inset 0 1px 0 rgba(255,255,255,0.1)' : 'none',
                borderLeft: currentPage === key ? '3px solid #f5c842' : '3px solid transparent',
                transition:'all 0.3s ease', textAlign:'left',
              }}>
              <span style={{ fontSize:'18px' }}>{icon}</span>
              {labels[key]}
            </button>
          ))}
        </nav>

        {/* Bottom actions */}
        <div style={{ padding:'16px 12px', borderTop:'1px solid rgba(255,255,255,0.1)' }}>
          <button className="btn-3d secondary" onClick={toggleLanguage}
            style={{ width:'100%', marginBottom:'8px', display:'flex', alignItems:'center', justifyContent:'center', gap:'8px' }}>
            <FiGlobe /> {language === 'en' ? 'မြန်မာ' : 'English'}
          </button>
          <button className="btn-3d danger" onClick={logout}
            style={{ width:'100%', display:'flex', alignItems:'center', justifyContent:'center', gap:'8px' }}>
            <FiLogOut /> {t.logout}
          </button>
          <div style={{ marginTop:'10px', fontSize:'0.72rem', color:'rgba(255,255,255,0.4)', textAlign:'center' }}>
            {user?.email}
          </div>
        </div>
      </aside>

      {/* Mobile Top Bar */}
      <div style={{
        display:'none', position:'fixed', top:0, left:0, right:0, zIndex:200,
        background:'rgba(136,19,55,0.95)', backdropFilter:'blur(20px)',
        borderBottom:'1px solid rgba(255,255,255,0.15)',
        padding:'12px 16px', alignItems:'center', justifyContent:'space-between'
      }} className="mobile-topbar">
        <div style={{ display:'flex', alignItems:'center', gap:'8px' }}>
          <span style={{ fontSize:'22px' }}>💰</span>
          <span style={{ fontFamily:'Cinzel,serif', fontSize:'1rem', fontWeight:'700', color:'#fde68a' }}>Nay N Nay POS</span>
        </div>
        <button onClick={() => setMenuOpen(!menuOpen)} style={{ background:'none', border:'none', color:'white', fontSize:'22px', cursor:'pointer' }}>
          {menuOpen ? <FiX /> : <FiMenu />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {menuOpen && (
        <div style={{
          position:'fixed', inset:0, zIndex:150,
          background:'rgba(0,0,0,0.5)', backdropFilter:'blur(4px)'
        }} onClick={() => setMenuOpen(false)}>
          <div style={{
            position:'absolute', top:0, left:0, bottom:0, width:'260px',
            background:'linear-gradient(180deg, #881337, #9f1239)',
            borderRight:'1px solid rgba(255,255,255,0.15)',
            padding:'70px 12px 24px',
          }} onClick={e => e.stopPropagation()}>
            {navItems.map(({ key, icon }) => (
              <button key={key} onClick={() => { setCurrentPage(key); setMenuOpen(false); }}
                style={{
                  width:'100%', display:'flex', alignItems:'center', gap:'12px',
                  padding:'13px 14px', borderRadius:'12px', border:'none', cursor:'pointer',
                  marginBottom:'4px',
                  background: currentPage === key ? 'rgba(244,63,94,0.4)' : 'transparent',
                  color: currentPage === key ? 'white' : 'rgba(255,255,255,0.7)',
                  fontFamily:'Nunito,sans-serif', fontWeight:'700', fontSize:'0.95rem',
                  textAlign:'left',
                }}>
                <span style={{ fontSize:'20px' }}>{icon}</span>
                {labels[key]}
              </button>
            ))}
            <div style={{ marginTop:'20px', borderTop:'1px solid rgba(255,255,255,0.1)', paddingTop:'16px' }}>
              <button className="btn-3d secondary" onClick={toggleLanguage} style={{ width:'100%', marginBottom:'8px' }}>
                <FiGlobe style={{ marginRight:'6px' }}/> {language === 'en' ? 'မြန်မာ' : 'English'}
              </button>
              <button className="btn-3d danger" onClick={logout} style={{ width:'100%' }}>
                <FiLogOut style={{ marginRight:'6px' }}/> {t.logout}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main style={{ flex:1, marginLeft:'220px', padding:'28px', minHeight:'100vh', position:'relative', zIndex:1 }} className="main-content">
        {children}
      </main>

      <style>{`
        @media (max-width: 768px) {
          .sidebar-desktop { display: none !important; }
          .mobile-topbar { display: flex !important; }
          .main-content { margin-left: 0 !important; padding: 80px 16px 24px !important; }
        }
      `}</style>
    </div>
  );
}
