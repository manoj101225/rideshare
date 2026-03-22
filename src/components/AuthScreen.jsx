import React, { useState } from 'react';

const s = {
  wrap: {
    minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center',
    background:'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 50%, #bbf7d0 100%)',
    padding:24, position:'relative', overflow:'hidden',
  },
  leaf1: {
    position:'absolute', top:-60, right:-60, width:240, height:240,
    borderRadius:'50%', background:'#16a34a18',
  },
  leaf2: {
    position:'absolute', bottom:-80, left:-80, width:320, height:320,
    borderRadius:'50%', background:'#16a34a10',
  },
  card: {
    background:'#ffffff', borderRadius:20, padding:'44px 40px',
    width:'100%', maxWidth:420, position:'relative', zIndex:1,
    boxShadow:'0 20px 60px rgba(22,163,74,0.15), 0 4px 20px rgba(0,0,0,0.06)',
    animation:'fadeUp .5s ease',
  },
  logoRow: { textAlign:'center', marginBottom:32 },
  logoIcon: { fontSize:42, marginBottom:8 },
  logoText: {
    fontFamily:"'Playfair Display', serif", fontSize:32, fontWeight:800,
    color:'#14532d', letterSpacing:'-0.5px', lineHeight:1,
  },
  logoSub: { fontSize:13, color:'#4b5563', marginTop:6, fontWeight:400 },
  tabs: { display:'flex', background:'#f0fdf4', borderRadius:12, padding:4, marginBottom:28 },
  tab: {
    flex:1, padding:'10px 0', borderRadius:9, border:'none', background:'transparent',
    cursor:'pointer', fontSize:14, fontWeight:600, color:'#4b5563', transition:'all .2s',
    fontFamily:'Outfit,sans-serif',
  },
  tabActive: {
    background:'#16a34a', color:'#ffffff',
    boxShadow:'0 2px 8px rgba(22,163,74,0.35)',
  },
  label: { display:'block', fontSize:12, fontWeight:600, color:'#374151', marginBottom:6, letterSpacing:.3 },
  inp: {
    width:'100%', padding:'12px 14px', border:'1.5px solid #e5e7eb',
    borderRadius:10, fontSize:14, color:'#1f2937', outline:'none',
    transition:'border .2s', background:'#fafafa', marginBottom:14,
  },
  inpFocus: { border:'1.5px solid #16a34a' },
  btn: {
    width:'100%', padding:'14px', background:'linear-gradient(135deg,#16a34a,#15803d)',
    border:'none', borderRadius:12, color:'#fff', fontSize:16, fontWeight:700,
    cursor:'pointer', letterSpacing:.5, transition:'all .2s', marginTop:4,
    boxShadow:'0 4px 14px rgba(22,163,74,0.4)',
  },
  err: {
    background:'#fef2f2', border:'1px solid #fecaca', borderRadius:8,
    padding:'10px 14px', fontSize:13, color:'#dc2626', marginTop:8,
  },
  hint: {
    marginTop:20, textAlign:'center', fontSize:12, color:'#6b7280',
    background:'#f0fdf4', borderRadius:8, padding:'10px 14px', lineHeight:1.6,
  },
  divider: { display:'flex', alignItems:'center', gap:10, margin:'18px 0' },
  divLine: { flex:1, height:1, background:'#e5e7eb' },
  divText: { fontSize:12, color:'#9ca3af' },
};

function isValidGmail(email) {
  return /^[a-zA-Z0-9._%+\-]+@gmail\.com$/i.test(email.trim());
}

export default function AuthScreen({ onLogin }) {
  const [tab, setTab]         = useState('customer');
  const [email, setEmail]     = useState('');
  const [password, setPassword] = useState('');
  const [name, setName]       = useState('');
  const [err, setErr]         = useState('');
  const [focusedInp, setFocusedInp] = useState('');

  function inp(field) {
    return {
      ...s.inp,
      ...(focusedInp === field ? s.inpFocus : {}),
    };
  }

  function handleLogin(e) {
    e.preventDefault();
    setErr('');
    if (!isValidGmail(email)) { setErr('Please enter a valid Gmail address (e.g. yourname@gmail.com)'); return; }
    if (password.length < 4)  { setErr('Password must be at least 4 characters.'); return; }
    if (!name.trim())         { setErr('Please enter your name.'); return; }

    const avatar = name.trim().split(' ').map(w=>w[0]).join('').toUpperCase().slice(0,2);
    const user = {
      id: `user_${Date.now()}`,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      avatar,
      vehicle: tab === 'rider' ? `TS 09 ${Math.random().toString(36).slice(2,4).toUpperCase()} ${Math.floor(1000+Math.random()*9000)}` : null,
      rating: tab === 'rider' ? (4.5 + Math.random()*0.5).toFixed(1) : null,
    };
    onLogin(user, tab);
  }

  return (
    <div style={s.wrap}>
      <div style={s.leaf1}/>
      <div style={s.leaf2}/>
      <div style={s.card}>
        <div style={s.logoRow}>
          <div style={s.logoIcon}>🌿</div>
          <div style={s.logoText}>TiRideshare</div>
          <div style={s.logoSub}>Hyderabad's trusted green cab service</div>
        </div>

        <div style={s.tabs}>
          <button style={{...s.tab,...(tab==='customer'?s.tabActive:{})}} onClick={()=>{setTab('customer');setErr('');}}>
            👤 Customer
          </button>
          <button style={{...s.tab,...(tab==='rider'?s.tabActive:{})}} onClick={()=>{setTab('rider');setErr('');}}>
            🚗 Rider
          </button>
        </div>

        <form onSubmit={handleLogin}>
          <label style={s.label}>Full Name</label>
          <input style={inp('name')} placeholder="e.g. Arjun Sharma" value={name}
            onChange={e=>setName(e.target.value)}
            onFocus={()=>setFocusedInp('name')} onBlur={()=>setFocusedInp('')}/>

          <label style={s.label}>Gmail Address</label>
          <input style={inp('email')} type="email" placeholder="yourname@gmail.com" value={email}
            onChange={e=>setEmail(e.target.value)}
            onFocus={()=>setFocusedInp('email')} onBlur={()=>setFocusedInp('')}/>

          <label style={s.label}>Password</label>
          <input style={inp('pass')} type="password" placeholder="Min 4 characters" value={password}
            onChange={e=>setPassword(e.target.value)}
            onFocus={()=>setFocusedInp('pass')} onBlur={()=>setFocusedInp('')}/>

          {err && <div style={s.err}>⚠ {err}</div>}

          <button type="submit" style={s.btn}>
            {tab === 'customer' ? 'Book a Ride →' : 'Start Driving →'}
          </button>
        </form>

        <div style={s.hint}>
          ✅ Any Gmail works — just enter your name,<br/>
          Gmail address &amp; any password (min 4 chars).
        </div>
      </div>
    </div>
  );
}
