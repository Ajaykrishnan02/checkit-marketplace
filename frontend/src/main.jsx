import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import React from 'react'
import ReactDOM from 'react-dom/client'
import './index.css'
import App from './App.jsx'
// 🔴 WRONG (Causes the Vite Incompatible Export error)
// import { AuthContext, AuthProvider } from './context/AuthContext';

// 🍏 CORRECT (Separates the default component export cleanly)
import AuthProvider from './context/AuthContext'; 
import { AuthContext } from './context/AuthContext'; // Only if you explicitly need the raw context object here

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AuthProvider> {/* Context wrapper injected */}
      <App />
    </AuthProvider>
  </React.StrictMode>,
)