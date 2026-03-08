# 💰 Nay N Nay POS System

Point of Sale system built with React + Firebase Realtime Database.

## Features
- 📦 **Purchase** - Product management with expiry & stock alerts
- 🛒 **Sale** - Multi-cart system with real-time stock sync
- 👤 **Customer** - Auto-sync from sales, paid/unpaid tracking
- 💰 **Expense** - Expense tracking with profit deduction
- 📊 **Report** - Daily/Weekly/Monthly/Yearly reports + Best Selling
- ⚙️ **System** - Auth, language toggle (MM/EN), real-time sync

## 🚀 Deploy to Vercel

### Method 1: Vercel CLI
```bash
npm install -g vercel
npm install
vercel --prod
```

### Method 2: GitHub + Vercel Dashboard
1. Push this project to GitHub
2. Go to [vercel.com](https://vercel.com) → New Project
3. Import your GitHub repo
4. Framework: **Create React App**
5. Build Command: `npm run build`
6. Output Directory: `build`
7. Click Deploy ✅

## 🔧 Local Development
```bash
npm install
npm start
```

## Firebase Setup
Firebase is already configured with project `nunungai`.
Make sure these Firebase services are enabled:
- ✅ Authentication (Email/Password)
- ✅ Realtime Database
- ✅ Rules: Allow authenticated users to read/write their own data

### Recommended Firebase Rules:
```json
{
  "rules": {
    "$uid": {
      ".read": "$uid === auth.uid",
      ".write": "$uid === auth.uid"
    }
  }
}
```
