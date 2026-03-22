import React, { useState, useEffect, useRef } from 'react';
import Navbar from './Navbar';
import MapView from './MapView';
import { LOCATIONS, RIDE_TYPES, haversine, lerp, randomLocation } from '../data';

const g = {
  wrap: { display:'flex', flexDirection:'column', minHeight:'100vh', background:'#f0fdf4' },
  body: { flex:1, display:'grid', gridTemplateColumns:'400px 1fr' },
  sidebar: {
    background:'#ffffff', borderRight:'1.5px solid #dcfce7',
    padding:24, overflowY:'auto', display:'flex', flexDirection:'column', gap:18,
  },
  mapArea: { background:'#e8f5e9', position:'relative' },
  mapInner: { padding:16, height:'100%', display:'flex', flexDirection:'column' },

  secTitle: {
    fontSize:11, fontWeight:700, color:'#15803d',
    letterSpacing:1.5, textTransform:'uppercase', marginBottom:10,
  },

  statusRow: { display:'flex', alignItems:'center', justifyContent:'space-between' },
  onlinePill: {
    display:'inline-flex', alignItems:'center', gap:6, padding:'6px 14px',
    borderRadius:20, fontSize:12, fontWeight:700, letterSpacing:.5,
  },
  dot: { width:7, height:7, borderRadius:'50%', animation:'pulse2 1.4s infinite' },

  toggleBtn: {
    padding:'12px 28px', borderRadius:12, border:'none',
    fontSize:14, fontWeight:700, cursor:'pointer', transition:'all .2s',
    fontFamily:'Outfit,sans-serif', letterSpacing:.5,
  },

  statsGrid: { display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 },
  statCard: {
    background:'#f0fdf4', border:'1.5px solid #bbf7d0',
    borderRadius:12, padding:16,
  },
  statVal:   { fontSize:26, fontWeight:800, color:'#14532d', fontFamily:"'Playfair Display',serif" },
  statLabel: { fontSize:11, color:'#4b5563', marginTop:3, letterSpacing:.5 },

  waitBox: {
    background:'#f0fdf4', border:'1.5px solid #86efac', borderRadius:14, padding:20,
    textAlign:'center',
  },
  waitSpinner: {
    width:36, height:36, border:'3px solid #dcfce7', borderTopColor:'#16a34a',
    borderRadius:'50%', animation:'spin 1s linear infinite', margin:'0 auto 12px',
  },
  waitText: { fontSize:15, fontWeight:600, color:'#15803d' },
  waitSub:  { fontSize:13, color:'#4b5563', marginTop:4 },

  reqCard: {
    background:'#fff', border:'2px solid #fbbf24', borderRadius:16, padding:20,
    animation:'slideIn .35s ease', boxShadow:'0 4px 20px rgba(251,191,36,0.2)',
  },
  reqBadge: {
    display:'inline-block', background:'#fef3c7', color:'#92400e',
    fontSize:11, fontWeight:700, borderRadius:6, padding:'3px 8px', marginBottom:12, letterSpacing:.5,
  },
  reqTitle: { fontSize:20, fontWeight:800, color:'#1f2937', marginBottom:14, fontFamily:"'Playfair Display',serif" },
  locRow: { display:'flex', alignItems:'flex-start', gap:10, marginBottom:10, fontSize:13, color:'#374151' },
  locDot: { width:10, height:10, borderRadius:'50%', flexShrink:0, marginTop:3 },
  fare: { fontSize:32, fontWeight:800, color:'#16a34a', margin:'12px 0 4px', fontFamily:"'Playfair Display',serif" },
  fareMeta: { fontSize:12, color:'#6b7280', marginBottom:16 },
  btnRow: { display:'flex', gap:10 },
  btnAccept: {
    flex:1, padding:'13px', background:'linear-gradient(135deg,#16a34a,#15803d)',
    border:'none', borderRadius:10, color:'#fff', fontSize:15, fontWeight:700,
    cursor:'pointer', letterSpacing:.5, boxShadow:'0 4px 14px rgba(22,163,74,0.4)',
    fontFamily:'Outfit,sans-serif',
  },
  btnDecline: {
    padding:'13px 18px', background:'#fef2f2', border:'1.5px solid #fecaca',
    borderRadius:10, color:'#dc2626', fontSize:14, fontWeight:600, cursor:'pointer',
    fontFamily:'Outfit,sans-serif',
  },

  activeCard: {
    background:'#f0fdf4', border:'1.5px solid #86efac', borderRadius:14, padding:18,
    animation:'fadeUp .4s ease',
  },
  activeTitle: { fontSize:18, fontWeight:800, color:'#15803d', marginBottom:12, fontFamily:"'Playfair Display',serif" },
  progressTrack: { height:8, background:'#dcfce7', borderRadius:4, overflow:'hidden', margin:'12px 0 6px' },
  progressFill:  { height:'100%', background:'linear-gradient(90deg,#16a34a,#4ade80)', borderRadius:4, transition:'width .8s linear' },
  progressLabel: { fontSize:12, color:'#4b5563' },

  histItem: {
    background:'#fafafa', border:'1px solid #e5e7eb', borderRadius:10, padding:12, marginBottom:8,
  },
  histRow:  { display:'flex', justifyContent:'space-between', alignItems:'center' },
  histRoute:{ fontSize:13, color:'#1f2937', fontWeight:500 },
  histFare: { fontSize:15, fontWeight:700, color:'#16a34a' },
  histMeta: { fontSize:11, color:'#6b7280', marginTop:3 },
};

export default function RiderApp({ user, onLogout }) {
  const [online, setOnline]       = useState(false);
  const [tripReq, setTripReq]     = useState(null);
  const [activeTrip, setActiveTrip] = useState(null);
  const [riderPos, setRiderPos]   = useState({ lat:17.44, lng:78.43 });
  const [progress, setProgress]   = useState(0);
  const [earnings, setEarnings]   = useState(0);
  const [trips, setTrips]         = useState(0);
  const [history, setHistory]     = useState([]);
  const animRef = useRef(null);

  // Simulate incoming trip requests
  useEffect(() => {
    if (!online || tripReq || activeTrip) return;
    const t = setTimeout(() => {
      let from = randomLocation();
      let to   = randomLocation();
      while (to.name === from.name) to = randomLocation();
      const rt   = RIDE_TYPES[Math.floor(Math.random() * RIDE_TYPES.length)];
      const dist = haversine(from, to);
      const fare = Math.round(rt.base + rt.per_km * dist);
      setTripReq({ from, to, rt, fare, dist: dist.toFixed(1) });
    }, 4000 + Math.random() * 4000);
    return () => clearTimeout(t);
  }, [online, tripReq, activeTrip]);

  function animate(from, to, dur, onDone) {
    cancelAnimationFrame(animRef.current);
    const start = performance.now();
    function tick(now) {
      const t = Math.min((now - start) / dur, 1);
      setRiderPos({ lat: lerp(from.lat, to.lat, t), lng: lerp(from.lng, to.lng, t) });
      setProgress(t * 100);
      if (t < 1) { animRef.current = requestAnimationFrame(tick); }
      else if (onDone) onDone();
    }
    animRef.current = requestAnimationFrame(tick);
  }

  function acceptTrip() {
    const req = tripReq;
    setTripReq(null);
    setActiveTrip({ ...req, phase:'pickup' });
    animate(riderPos, req.from, 10000, () => {
      setActiveTrip(a => ({ ...a, phase:'dropoff' }));
      setProgress(0);
      animate(req.from, req.to, 15000, () => {
        setActiveTrip(null);
        setProgress(0);
        setEarnings(e => e + req.fare);
        setTrips(t => t + 1);
        setHistory(h => [{
          from: req.from.name, to: req.to.name,
          fare: req.fare, type: req.rt.name,
          time: new Date().toLocaleTimeString(),
        }, ...h]);
      });
    });
  }

  function declineTrip() { setTripReq(null); }

  useEffect(() => () => cancelAnimationFrame(animRef.current), []);

  const isOnline = online;
  const mapPhase = activeTrip
    ? (activeTrip.phase === 'pickup'
        ? `Heading to pickup · ${progress.toFixed(0)}%`
        : `Driving to destination · ${progress.toFixed(0)}%`)
    : (online ? 'Online — waiting for trips' : 'Offline');

  return (
    <div style={g.wrap}>
      <Navbar user={user} role="rider" onLogout={onLogout} />
      <div style={g.body}>

        {/* ── SIDEBAR ── */}
        <div style={g.sidebar}>

          {/* Online toggle */}
          <div>
            <div style={g.secTitle}>Driver Status</div>
            <div style={g.statusRow}>
              <div style={{
                ...g.onlinePill,
                background: isOnline ? '#f0fdf4' : '#fef2f2',
                border: `1.5px solid ${isOnline ? '#86efac' : '#fecaca'}`,
                color: isOnline ? '#15803d' : '#dc2626',
              }}>
                <span style={{...g.dot, background: isOnline ? '#16a34a' : '#dc2626'}}/>
                {isOnline ? 'Online' : 'Offline'}
              </div>
              <button
                style={{
                  ...g.toggleBtn,
                  background: isOnline ? '#fef2f2' : 'linear-gradient(135deg,#16a34a,#15803d)',
                  border: isOnline ? '1.5px solid #fecaca' : 'none',
                  color: isOnline ? '#dc2626' : '#fff',
                  boxShadow: isOnline ? 'none' : '0 4px 14px rgba(22,163,74,0.35)',
                }}
                onClick={() => { setOnline(o=>!o); setTripReq(null); }}
              >
                {isOnline ? 'Go Offline' : 'Go Online'}
              </button>
            </div>
          </div>

          {/* Stats */}
          <div>
            <div style={g.secTitle}>Today's Stats</div>
            <div style={g.statsGrid}>
              <div style={g.statCard}>
                <div style={g.statVal}>₹{earnings}</div>
                <div style={g.statLabel}>Earnings</div>
              </div>
              <div style={g.statCard}>
                <div style={g.statVal}>{trips}</div>
                <div style={g.statLabel}>Trips Done</div>
              </div>
              <div style={g.statCard}>
                <div style={g.statVal}>{user.rating || '4.8'} ⭐</div>
                <div style={g.statLabel}>Rating</div>
              </div>
              <div style={g.statCard}>
                <div style={{...g.statVal, fontSize:14, marginTop:4}}>{user.vehicle || 'TS 09 XX 0000'}</div>
                <div style={g.statLabel}>Vehicle</div>
              </div>
            </div>
          </div>

          {/* Waiting */}
          {online && !tripReq && !activeTrip && (
            <div style={g.waitBox}>
              <div style={g.waitSpinner}/>
              <div style={g.waitText}>Waiting for trips...</div>
              <div style={g.waitSub}>You'll be notified of nearby requests</div>
            </div>
          )}

          {/* Trip request */}
          {tripReq && (
            <div style={g.reqCard}>
              <div style={g.reqBadge}>🔔 NEW TRIP REQUEST</div>
              <div style={g.reqTitle}>New Booking!</div>
              <div style={g.locRow}>
                <div style={{...g.locDot, background:'#16a34a'}}/>
                <div><b>Pickup:</b> {tripReq.from.name}</div>
              </div>
              <div style={g.locRow}>
                <div style={{...g.locDot, background:'#dc2626'}}/>
                <div><b>Drop:</b> {tripReq.to.name}</div>
              </div>
              <div style={g.fare}>₹{tripReq.fare}</div>
              <div style={g.fareMeta}>{tripReq.rt.icon} {tripReq.rt.name} · {tripReq.dist} km</div>
              <div style={g.btnRow}>
                <button style={g.btnAccept} onClick={acceptTrip}>✓ Accept Ride</button>
                <button style={g.btnDecline} onClick={declineTrip}>✕</button>
              </div>
            </div>
          )}

          {/* Active trip */}
          {activeTrip && (
            <div style={g.activeCard}>
              <div style={g.activeTitle}>
                {activeTrip.phase === 'pickup' ? '🚗 Heading to Pickup' : '🚀 On Trip'}
              </div>
              <div style={{...g.locRow, marginBottom:8}}>
                <div style={{...g.locDot, background:'#16a34a'}}/>
                <div><b>From:</b> {activeTrip.from.name}</div>
              </div>
              <div style={{...g.locRow, marginBottom:8}}>
                <div style={{...g.locDot, background:'#dc2626'}}/>
                <div><b>To:</b> {activeTrip.to.name}</div>
              </div>
              <div style={{fontSize:22, fontWeight:800, color:'#16a34a', margin:'8px 0'}}>₹{activeTrip.fare}</div>
              <div style={g.progressTrack}>
                <div style={{...g.progressFill, width:`${progress}%`}}/>
              </div>
              <div style={g.progressLabel}>{progress.toFixed(0)}% complete</div>
            </div>
          )}

          {/* Trip history */}
          {history.length > 0 && (
            <div>
              <div style={g.secTitle}>Completed Trips</div>
              {history.slice(0,4).map((h,i) => (
                <div key={i} style={g.histItem}>
                  <div style={g.histRow}>
                    <span style={g.histRoute}>{h.from} → {h.to}</span>
                    <span style={g.histFare}>₹{h.fare}</span>
                  </div>
                  <div style={g.histMeta}>{h.type} · {h.time}</div>
                </div>
              ))}
            </div>
          )}

        </div>

        {/* ── MAP ── */}
        <div style={g.mapArea}>
          <div style={g.mapInner}>
            <MapView
              pickup={activeTrip?.from}
              dropoff={activeTrip?.to}
              riderPos={riderPos}
              phase={mapPhase}
              rideIcon={activeTrip?.rt?.icon}
            />
          </div>
        </div>

      </div>
    </div>
  );
}
