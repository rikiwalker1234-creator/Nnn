import React from 'react';
import { useApp } from '../contexts/AppContext';
import { FiSettings, FiLogOut, FiGlobe, FiUser, FiShield } from 'react-icons/fi';

export default function SystemPage() {
  const { t, user, logout, toggleLanguage, language } = useApp();

  return (
    <div>
      <div className="section-title" style={{ marginBottom:'24px' }}><FiSettings /> {t.system}</div>

      {/* User Info Card */}
      <div className="glass-card" style={{ padding:'24px', marginBottom:'20px' }}>
        <div style={{ display:'flex', alignItems:'center', gap:'16px' }}>
          <div style={{ width:'60px', height:'60px', borderRadius:'50%',
            background:'linear-gradient(145deg, #f5c842, #d97706)',
            display:'flex', alignItems:'center', justifyContent:'center',
            fontSize:'24px', boxShadow:'0 6px 20px rgba(245,200,66,0.4)' }}>
            👤
          </div>
          <div>
            <div style={{ fontFamily:'Cinzel,serif', fontSize:'1.1rem', fontWeight:'700', color:'#fde68a' }}>
              {user?.displayName || 'User'}
            </div>
            <div style={{ color:'rgba(255,255,255,0.6)', fontSize:'0.9rem' }}>{user?.email}</div>
            <div style={{ display:'flex', alignItems:'center', gap:'6px', marginTop:'4px' }}>
              <FiShield style={{ color:'#86efac', fontSize:'14px' }} />
              <span style={{ fontSize:'0.78rem', color:'#86efac' }}>Authenticated</span>
            </div>
          </div>
        </div>
      </div>

      {/* Settings */}
      <div className="glass-card" style={{ padding:'24px', marginBottom:'20px' }}>
        <h3 style={{ color:'rgba(255,255,255,0.8)', marginBottom:'16px', fontSize:'0.9rem', letterSpacing:'0.06em', fontWeight:'700' }}>
          ⚙️ SETTINGS
        </h3>

        {/* Language Toggle */}
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'14px 0', borderBottom:'1px solid rgba(255,255,255,0.1)' }}>
          <div style={{ display:'flex', alignItems:'center', gap:'10px' }}>
            <FiGlobe style={{ fontSize:'18px', color:'#fde68a' }} />
            <div>
              <div style={{ fontWeight:'700', fontSize:'0.95rem' }}>{t.language}</div>
              <div style={{ fontSize:'0.78rem', color:'rgba(255,255,255,0.5)' }}>
                {language === 'en' ? 'English' : 'မြန်မာ'}
              </div>
            </div>
          </div>
          <button className="btn-3d gold" onClick={toggleLanguage} style={{ padding:'8px 18px' }}>
            {language === 'en' ? '🇲🇲 မြန်မာ' : '🇬🇧 English'}
          </button>
        </div>

        {/* App Info */}
        <div style={{ padding:'14px 0', borderBottom:'1px solid rgba(255,255,255,0.1)' }}>
          <div style={{ fontWeight:'700', marginBottom:'8px', color:'rgba(255,255,255,0.8)', fontSize:'0.9rem' }}>📱 App Info</div>
          <div style={{ fontSize:'0.85rem', color:'rgba(255,255,255,0.5)', lineHeight:1.8 }}>
            <div>Name: <span style={{ color:'#fde68a' }}>Nay N Nay POS</span></div>
            <div>Version: <span style={{ color:'white' }}>1.0.0</span></div>
            <div>Platform: <span style={{ color:'white' }}>Web (Android / iOS / Tablet)</span></div>
            <div>Database: <span style={{ color:'white' }}>Firebase Realtime</span></div>
            <div>Sync: <span style={{ color:'#86efac' }}>✓ Real-time multi-device</span></div>
          </div>
        </div>

        {/* Real-time sync info */}
        <div style={{ padding:'14px 0' }}>
          <div style={{ fontWeight:'700', marginBottom:'8px', color:'rgba(255,255,255,0.8)', fontSize:'0.9rem' }}>🔄 Real-Time Sync</div>
          <div style={{ background:'rgba(22,163,74,0.15)', border:'1px solid rgba(22,163,74,0.3)', borderRadius:'10px', padding:'12px', fontSize:'0.83rem', color:'rgba(255,255,255,0.7)', lineHeight:1.6 }}>
            ✓ ဖုန်းတစ်လုံးမှ data ထည့်လိုက်လျင် အခြားဖုန်းများတွင် တပြိုင်နက်ပြသပေးသည်။<br/>
            ✓ Firebase Realtime Database ဖြင့် sync လုပ်သည်။
          </div>
        </div>
      </div>

      {/* Logout */}
      <button className="btn-3d danger" onClick={logout}
        style={{ width:'100%', padding:'14px', fontSize:'1rem', display:'flex', alignItems:'center', justifyContent:'center', gap:'10px' }}>
        <FiLogOut /> {t.logout}
      </button>
    </div>
  );
}
