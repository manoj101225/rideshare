import React from 'react';

const s = {
  nav: {
    background:'#ffffff',
    borderBottom:'2px solid #dcfce7',
    padding:'0 28px',
    height:64,
    display:'flex', alignItems:'center', justifyContent:'space-between',
    boxShadow:'0 2px 12px rgba(22,163,74,0.08)',
    position:'sticky', top:0, zIndex:100,
  },
  logo: {
    display:'flex', alignItems:'center', gap:10,
  },
  logoIcon: { fontSize:26 },
  logoText: {
    fontFamily:"'Playfair Display', serif",
    fontSize:22, fontWeight:800, color:'#14532d', letterSpacing:'-0.3px',
  },
  right: { display:'flex', alignItems:'center', gap:14 },
  pill: {
    display:'flex', alignItems:'center', gap:8,
    background:'#f0fdf4', border:'1.5px solid #bbf7d0',
    borderRadius:40, padding:'6px 14px',
  },
  avatar: {
    width:32, height:32, borderRadius:'50%',
    background:'linear-gradient(135deg,#16a34a,#15803d)',
    display:'flex', alignItems:'center', justifyContent:'center',
    color:'#fff', fontSize:12, fontWeight:700,
  },
  name: { fontSize:14, fontWeight:600, color:'#15803d' },
  role: { fontSize:11, color:'#4b5563', background:'#f3f4f6', borderRadius:4, padding:'1px 6px' },
  logoutBtn: {
    padding:'7px 16px', background:'transparent',
    border:'1.5px solid #d1fae5', borderRadius:8,
    color:'#16a34a', fontSize:13, fontWeight:600,
    cursor:'pointer', transition:'all .2s',
    fontFamily:'Outfit,sans-serif',
  },
};

export default function Navbar({ user, role, onLogout }) {
  return (
    <nav style={s.nav}>
      <div style={s.logo}>
        <span style={s.logoIcon}>🌿</span>
        <span style={s.logoText}>TiRideshare</span>
      </div>
      <div style={s.right}>
        <div style={s.pill}>
          <div style={s.avatar}>{user.avatar}</div>
          <div>
            <div style={s.name}>{user.name}</div>
          </div>
          <span style={s.role}>{role === 'customer' ? '👤 Customer' : '🚗 Rider'}</span>
        </div>
        <button
          style={s.logoutBtn}
          onMouseEnter={e=>{ e.target.style.background='#fef2f2'; e.target.style.borderColor='#fecaca'; e.target.style.color='#dc2626'; }}
          onMouseLeave={e=>{ e.target.style.background='transparent'; e.target.style.borderColor='#d1fae5'; e.target.style.color='#16a34a'; }}
          onClick={onLogout}
        >
          Sign Out
        </button>
      </div>
    </nav>
  );
}
