import React, { useState } from 'react';
import './App.css';
import { AppProvider, useApp } from './contexts/AppContext';
import AuthPage from './pages/AuthPage';
import Layout from './components/Layout';
import PurchasePage from './pages/PurchasePage';
import SalePage from './pages/SalePage';
import CustomerPage from './pages/CustomerPage';
import ExpensePage from './pages/ExpensePage';
import ReportPage from './pages/ReportPage';
import SystemPage from './pages/SystemPage';

function AppContent() {
  const { user, loading, t } = useApp();
  const [currentPage, setCurrentPage] = useState('purchase');

  if (loading) {
    return (
      <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', flexDirection:'column', gap:'16px' }}>
        <div style={{ fontSize:'48px', animation:'spin 1s linear infinite' }}>💰</div>
        <div style={{ fontFamily:'Cinzel,serif', color:'#fde68a', fontSize:'1.1rem' }}>Nay N Nay POS</div>
        <div style={{ color:'rgba(255,255,255,0.5)', fontSize:'0.85rem' }}>{t.loading}</div>
        <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  if (!user) return <AuthPage />;

  const pages = {
    purchase: <PurchasePage />,
    sale: <SalePage />,
    customer: <CustomerPage />,
    expense: <ExpensePage />,
    report: <ReportPage />,
    system: <SystemPage />,
  };

  return (
    <Layout currentPage={currentPage} setCurrentPage={setCurrentPage}>
      {pages[currentPage]}
    </Layout>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
