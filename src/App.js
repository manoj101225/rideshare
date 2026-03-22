import React, { useState } from 'react';
import AuthScreen from './components/AuthScreen';
import CustomerApp from './components/CustomerApp';
import RiderApp from './components/RiderApp';

export default function App() {
  const [user, setUser] = useState(null);
  const [role, setRole] = useState(null);

  function handleLogin(u, r) { setUser(u); setRole(r); }
  function handleLogout()    { setUser(null); setRole(null); }

  if (!user) return <AuthScreen onLogin={handleLogin} />;
  if (role === 'customer') return <CustomerApp user={user} onLogout={handleLogout} />;
  return <RiderApp user={user} onLogout={handleLogout} />;
}
