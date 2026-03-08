import React, { createContext, useContext, useState, useEffect } from 'react';
import { auth, db } from '../firebase';
import { onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut } from 'firebase/auth';
import { ref, onValue, set, push, update, remove, serverTimestamp } from 'firebase/database';
import { translations } from '../locales/translations';

const AppContext = createContext();

export const useApp = () => useContext(AppContext);

export const AppProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [language, setLanguage] = useState(() => localStorage.getItem('lang') || 'en');
  const [products, setProducts] = useState([]);
  const [sales, setSales] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [expenses, setExpenses] = useState([]);

  const t = translations[language];

  // Auth state
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
    });
    return unsub;
  }, []);

  // Real-time listeners
  useEffect(() => {
    if (!user) return;
    const uid = user.uid;

    const refs = [
      { path: `${uid}/products`, setter: setProducts },
      { path: `${uid}/sales`, setter: setSales },
      { path: `${uid}/customers`, setter: setCustomers },
      { path: `${uid}/expenses`, setter: setExpenses },
    ];

    const unsubs = refs.map(({ path, setter }) => {
      const r = ref(db, path);
      return onValue(r, (snap) => {
        const data = snap.val();
        setter(data ? Object.entries(data).map(([id, val]) => ({ id, ...val })) : []);
      });
    });

    return () => unsubs.forEach(u => u());
  }, [user]);

  const toggleLanguage = () => {
    const newLang = language === 'en' ? 'mm' : 'en';
    setLanguage(newLang);
    localStorage.setItem('lang', newLang);
  };

  // Auth functions
  const login = (email, password) => signInWithEmailAndPassword(auth, email, password);
  const signup = (email, password) => createUserWithEmailAndPassword(auth, email, password);
  const logout = () => signOut(auth);

  // Product functions
  const addProduct = async (data) => {
    const r = ref(db, `${user.uid}/products`);
    return push(r, { ...data, createdAt: Date.now() });
  };

  const updateProduct = async (id, data) => {
    const r = ref(db, `${user.uid}/products/${id}`);
    return update(r, data);
  };

  const deleteProduct = async (id) => {
    const r = ref(db, `${user.uid}/products/${id}`);
    return remove(r);
  };

  // Sale functions
  const addSale = async (saleData) => {
    const saleRef = ref(db, `${user.uid}/sales`);
    const newSaleRef = push(saleRef);
    const saleId = newSaleRef.key;

    // Deduct stock
    for (const item of saleData.items) {
      const prod = products.find(p => p.id === item.productId);
      if (prod) {
        await update(ref(db, `${user.uid}/products/${item.productId}`), {
          quantity: (prod.quantity || 0) - item.quantity
        });
      }
    }

    const totalSale = saleData.items.reduce((sum, i) => sum + (i.sellPrice * i.quantity), 0);
    const serviceFee = parseFloat(saleData.serviceFee) || 0;
    const totalWithFee = totalSale + serviceFee;
    const payAmount = parseFloat(saleData.payAmount) || 0;
    const balance = totalWithFee - payAmount;
    const isPaid = balance <= 0;

    const finalSale = {
      ...saleData,
      saleId,
      totalSale,
      serviceFee,
      totalWithFee,
      payAmount,
      balance: Math.max(0, balance),
      isPaid,
      createdAt: Date.now(),
    };

    await set(newSaleRef, finalSale);

    // Update customer record
    await updateCustomerRecord(saleData.customerName, finalSale);
    return finalSale;
  };

  const updateCustomerRecord = async (customerName, saleData) => {
    if (!customerName) return;
    const custRef = ref(db, `${user.uid}/customers`);
    const existing = customers.find(c => c.name === customerName);
    if (existing) {
      const updatedSales = [...(existing.sales || []), saleData];
      const totalBalance = updatedSales.reduce((sum, s) => sum + (s.balance || 0), 0);
      await update(ref(db, `${user.uid}/customers/${existing.id}`), {
        sales: updatedSales,
        totalBalance,
        lastUpdated: Date.now(),
      });
    } else {
      await push(custRef, {
        name: customerName,
        sales: [saleData],
        totalBalance: saleData.balance || 0,
        createdAt: Date.now(),
        lastUpdated: Date.now(),
      });
    }
  };

  const deleteSale = async (sale) => {
    // Restore stock
    for (const item of sale.items || []) {
      const prod = products.find(p => p.id === item.productId);
      if (prod) {
        await update(ref(db, `${user.uid}/products/${item.productId}`), {
          quantity: (prod.quantity || 0) + item.quantity
        });
      }
    }
    await remove(ref(db, `${user.uid}/sales/${sale.id}`));
  };

  const updateSale = async (id, oldSale, newData) => {
    // Restore old stock
    for (const item of oldSale.items || []) {
      const prod = products.find(p => p.id === item.productId);
      if (prod) {
        await update(ref(db, `${user.uid}/products/${item.productId}`), {
          quantity: (prod.quantity || 0) + item.quantity
        });
      }
    }
    // Deduct new stock
    for (const item of newData.items || []) {
      const prod = products.find(p => p.id === item.productId);
      if (prod) {
        await update(ref(db, `${user.uid}/products/${item.productId}`), {
          quantity: (prod.quantity || 0) - item.quantity
        });
      }
    }
    const totalSale = newData.items.reduce((sum, i) => sum + (i.sellPrice * i.quantity), 0);
    const serviceFee = parseFloat(newData.serviceFee) || 0;
    const totalWithFee = totalSale + serviceFee;
    const payAmount = parseFloat(newData.payAmount) || 0;
    const balance = Math.max(0, totalWithFee - payAmount);
    const isPaid = balance <= 0;

    await update(ref(db, `${user.uid}/sales/${id}`), {
      ...newData, totalSale, serviceFee, totalWithFee, payAmount, balance, isPaid
    });
  };

  // Expense functions
  const addExpense = async (data) => push(ref(db, `${user.uid}/expenses`), { ...data, createdAt: Date.now() });
  const updateExpense = async (id, data) => update(ref(db, `${user.uid}/expenses/${id}`), data);
  const deleteExpense = async (id) => remove(ref(db, `${user.uid}/expenses/${id}`));

  // Mark customer paid
  const markCustomerPaid = async (customerId, saleIndex) => {
    const cust = customers.find(c => c.id === customerId);
    if (!cust) return;
    const updatedSales = cust.sales.map((s, i) => i === saleIndex ? { ...s, isPaid: true, balance: 0 } : s);
    const totalBalance = updatedSales.reduce((sum, s) => sum + (s.balance || 0), 0);
    await update(ref(db, `${user.uid}/customers/${customerId}`), { sales: updatedSales, totalBalance });
  };

  return (
    <AppContext.Provider value={{
      user, loading, language, t, toggleLanguage,
      products, sales, customers, expenses,
      login, signup, logout,
      addProduct, updateProduct, deleteProduct,
      addSale, deleteSale, updateSale,
      addExpense, updateExpense, deleteExpense,
      markCustomerPaid,
    }}>
      {children}
    </AppContext.Provider>
  );
};
