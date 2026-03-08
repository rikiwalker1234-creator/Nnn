import React, { useState } from 'react';
import { useApp } from '../contexts/AppContext';
import { FiMail, FiLock, FiUser, FiLogIn, FiUserPlus } from 'react-icons/fi';
import { GiCrystalBall } from 'react-icons/gi';

export default function AuthPage() {
  const { login, signup, t } = useApp();
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    setError('');
    if (!isLogin && password !== confirm) {
      setError('Passwords do not match');
      return;
    }
    setLoading(true);
    try {
      if (isLogin) await login(email, password);
      else await signup(email, password);
    } catch (e) {
      setError(e.message.replace('Firebase: ', ''));
    }
    setLoading(false);
  };

  return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', padding:'20px' }}>
      <div className="glass-card" style={{ width:'100%', maxWidth:'420px', padding:'40px 36px' }}>
        {/* Logo */}
        <div style={{ textAlign:'center', marginBottom:'36px' }}>
          <div style={{ 
            width:'80px', height:'80px', margin:'0 auto 16px',
            background:'linear-gradient(145deg, #f5c842, #d97706)',
            borderRadius:'20px',
            display:'flex', alignItems:'center', justifyContent:'center',
            boxShadow:'0 8px 30px rgba(245,200,66,0.4), inset 0 1px 0 rgba(255,255,255,0.3)',
            fontSize:'36px'
          }}>
            💰
          </div>
          <h1 style={{ fontFamily:'Cinzel,serif', fontSize:'1.6rem', fontWeight:'700', color:'#fde68a', letterSpacing:'0.05em' }}>
            Nay N Nay POS
          </h1>
          <p style={{ color:'rgba(255,255,255,0.6)', fontSize:'0.85rem', marginTop:'6px' }}>
            {isLogin ? 'Welcome back!' : 'Create your account'}
          </p>
        </div>

        {/* Tabs */}
        <div style={{ display:'flex', background:'rgba(0,0,0,0.2)', borderRadius:'10px', padding:'4px', marginBottom:'24px' }}>
          {[{ label: t.login, val: true }, { label: t.signup, val: false }].map(({ label, val }) => (
            <button key={label} onClick={() => setIsLogin(val)}
              style={{
                flex:1, padding:'8px', border:'none', borderRadius:'8px', cursor:'pointer',
                fontFamily:'Nunito,sans-serif', fontWeight:'700', fontSize:'0.9rem',
                background: isLogin === val ? 'linear-gradient(145deg,#f43f5e,#be123c)' : 'transparent',
                color: isLogin === val ? 'white' : 'rgba(255,255,255,0.6)',
                boxShadow: isLogin === val ? '0 4px 12px rgba(159,18,57,0.4)' : 'none',
                transition:'all 0.3s ease'
              }}>
              {label}
            </button>
          ))}
        </div>

        {error && (
          <div style={{ background:'rgba(220,38,38,0.2)', border:'1px solid rgba(220,38,38,0.4)', borderRadius:'8px', padding:'10px 14px', marginBottom:'16px', fontSize:'0.85rem', color:'#fca5a5' }}>
            ⚠️ {error}
          </div>
        )}

        <div className="form-group">
          <label><FiMail style={{marginRight:'6px'}}/>{t.email}</label>
          <input className="input-3d" type="email" placeholder="example@email.com" value={email} onChange={e => setEmail(e.target.value)} />
        </div>

        <div className="form-group">
          <label><FiLock style={{marginRight:'6px'}}/>{t.password}</label>
          <input className="input-3d" type="password" placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} />
        </div>

        {!isLogin && (
          <div className="form-group">
            <label><FiLock style={{marginRight:'6px'}}/>{t.confirmPassword}</label>
            <input className="input-3d" type="password" placeholder="••••••••" value={confirm} onChange={e => setConfirm(e.target.value)} />
          </div>
        )}

        <button className="btn-3d" onClick={handleSubmit} disabled={loading}
          style={{ width:'100%', padding:'14px', fontSize:'1rem', marginTop:'8px' }}>
          {loading ? '⏳' : isLogin ? <><FiLogIn style={{marginRight:'8px'}}/>{t.login}</> : <><FiUserPlus style={{marginRight:'8px'}}/>{t.signup}</>}
        </button>
      </div>
    </div>
  );
}
