import React, { useState, useEffect, useRef } from 'react';
import Navbar from './Navbar';
import MapView from './MapView';
import { LOCATIONS, RIDE_TYPES, haversine, lerp } from '../data';

const g = {
  wrap: { display:'flex', flexDirection:'column', minHeight:'100vh', background:'#f0fdf4' },
  body: { flex:1, display:'grid', gridTemplateColumns:'370px 1fr' },
  sidebar: {
    background:'#ffffff', borderRight:'1.5px solid #dcfce7',
    padding:24, overflowY:'auto', display:'flex', flexDirection:'column', gap:20,
  },
  mapArea: { background:'#e8f5e9', position:'relative', overflow:'hidden' },
  mapInner: { padding:16, height:'100%', display:'flex', flexDirection:'column' },

  secTitle: {
    fontSize:11, fontWeight:700, color:'#15803d', letterSpacing:1.5,
    textTransform:'uppercase', marginBottom:8, display:'flex', alignItems:'center', gap:6,
  },
  select: {
    width:'100%', padding:'12px 14px', border:'1.5px solid #e5e7eb',
    borderRadius:10, fontSize:14, color:'#1f2937', outline:'none',
    background:'#fafafa', cursor:'pointer', appearance:'none',
    backgroundImage:`url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath d='M1 1l5 5 5-5' stroke='%2316a34a' stroke-width='1.5' fill='none' stroke-linecap='round'/%3E%3C/svg%3E")`,
    backgroundRepeat:'no-repeat', backgroundPosition:'right 14px center',
  },

  rideGrid: { display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 },
  rideCard: {
    padding:14, background:'#fafafa', border:'1.5px solid #e5e7eb',
    borderRadius:12, cursor:'pointer', transition:'all .2s', textAlign:'center',
  },
  rideCardActive: {
    background:'#f0fdf4', border:'1.5px solid #16a34a',
    boxShadow:'0 0 0 3px rgba(22,163,74,0.1)',
  },
  rideIcon: { fontSize:26, marginBottom:4 },
  rideName: { fontSize:14, fontWeight:700, color:'#1f2937' },
  rideEta:  { fontSize:11, color:'#6b7280', marginTop:2 },
  ridePrice:{ fontSize:14, fontWeight:700, color:'#16a34a', marginTop:4 },

  fareBox: {
    background:'#f0fdf4', border:'1.5px solid #bbf7d0', borderRadius:12, padding:16,
  },
  fareRow: { display:'flex', justifyContent:'space-between', fontSize:13, color:'#4b5563', marginBottom:8 },
  fareDivider: { height:1, background:'#dcfce7', margin:'8px 0' },
  fareTotal: { display:'flex', justifyContent:'space-between', fontSize:20, fontWeight:800, color:'#14532d' },

  btnBook: {
    width:'100%', padding:15, background:'linear-gradient(135deg,#16a34a,#15803d)',
    border:'none', borderRadius:12, color:'#fff', fontSize:16, fontWeight:700,
    cursor:'pointer', letterSpacing:.5, transition:'all .2s',
    boxShadow:'0 4px 16px rgba(22,163,74,0.35)',
  },

  statusBox: {
    background:'#f0fdf4', border:'1.5px solid #86efac', borderRadius:14, padding:20,
    animation:'fadeUp .4s ease',
  },
  statusPhase: { fontSize:22, fontWeight:800, color:'#15803d', marginBottom:4, fontFamily:"'Playfair Display',serif" },
  statusDesc:  { fontSize:13, color:'#4b5563' },
  etaBadge: {
    display:'inline-flex', alignItems:'center', gap:6, marginTop:10,
    padding:'6px 14px', background:'#dcfce7', border:'1px solid #86efac',
    borderRadius:20, fontSize:13, fontWeight:600, color:'#15803d',
  },

  progressTrack: { height:6, background:'#dcfce7', borderRadius:3, overflow:'hidden', margin:'12px 0' },
  progressFill:  { height:'100%', background:'linear-gradient(90deg,#16a34a,#4ade80)', borderRadius:3, transition:'width 1s linear' },

  riderCard: {
    background:'#fff', border:'1.5px solid #dcfce7', borderRadius:12, padding:16,
    display:'flex', alignItems:'center', gap:14,
  },
  riderAva: {
    width:50, height:50, borderRadius:'50%', flexShrink:0,
    background:'linear-gradient(135deg,#16a34a,#15803d)',
    display:'flex', alignItems:'center', justifyContent:'center',
    color:'#fff', fontWeight:800, fontSize:18,
  },
  riderName:    { fontSize:16, fontWeight:700, color:'#1f2937' },
  riderVehicle: { fontSize:12, color:'#6b7280', marginTop:2 },
  riderRating:  { fontSize:12, color:'#16a34a', marginTop:2, fontWeight:600 },

  histItem: {
    background:'#fafafa', border:'1px solid #e5e7eb', borderRadius:10,
    padding:12, marginBottom:8,
  },
  histRow: { display:'flex', justifyContent:'space-between', alignItems:'center' },
  histRoute: { fontSize:13, color:'#1f2937', fontWeight:500 },
  histFare:  { fontSize:15, fontWeight:700, color:'#16a34a' },
  histMeta:  { fontSize:11, color:'#6b7280', marginTop:3 },

  doneBox: {
    background:'linear-gradient(135deg,#f0fdf4,#dcfce7)', border:'2px solid #86efac',
    borderRadius:16, padding:24, textAlign:'center', animation:'fadeUp .4s ease',
  },
  doneIcon: { fontSize:48, marginBottom:8 },
  doneTitle: { fontSize:24, fontWeight:800, color:'#14532d', fontFamily:"'Playfair Display',serif" },
  doneFare:  { fontSize:32, fontWeight:800, color:'#16a34a', margin:'8px 0' },
  doneDesc:  { fontSize:13, color:'#4b5563' },
};

export default function CustomerApp({ user, onLogout }) {
  const [pickup,  setPickup]  = useState('');
  const [dropoff, setDropoff] = useState('');
  const [rideType, setRideType] = useState(null);
  const [phase, setPhase]     = useState('idle');
  const [riderPos, setRiderPos] = useState(null);
  const [progress, setProgress] = useState(0);
  const [etaSeconds, setEtaSeconds] = useState(0);
  const [history,  setHistory] = useState([]);
  const animRef = useRef(null);

  const pickupLoc  = LOCATIONS.find(l => l.name === pickup);
  const dropoffLoc = LOCATIONS.find(l => l.name === dropoff);
  const distance   = pickupLoc && dropoffLoc ? haversine(pickupLoc, dropoffLoc) : 0;

  function calcPrice(rt) {
    if (!rt || !distance) return 0;
    return Math.round(rt.base + rt.per_km * distance);
  }

  function animate(from, to, duration, onDone) {
    cancelAnimationFrame(animRef.current);
    const start = performance.now();
    function tick(now) {
      const t = Math.min((now - start) / duration, 1);
      setRiderPos({ lat: lerp(from.lat, to.lat, t), lng: lerp(from.lng, to.lng, t) });
      setProgress(t * 100);
      setEtaSeconds(Math.round((1 - t) * duration / 1000));
      if (t < 1) { animRef.current = requestAnimationFrame(tick); }
      else if (onDone) onDone();
    }
    animRef.current = requestAnimationFrame(tick);
  }

  function bookRide() {
    if (!pickup || !dropoff || !rideType || pickup === dropoff) return;
    setPhase('searching');
    setTimeout(() => {
      setPhase('matched');
      const startPos = {
        lat: pickupLoc.lat + (Math.random() - .5) * .04,
        lng: pickupLoc.lng + (Math.random() - .5) * .04,
      };
      setRiderPos(startPos);
      animate(startPos, pickupLoc, 12000, () => {
        setPhase('arriving');
        setTimeout(() => {
          setPhase('ontrip');
          animate(pickupLoc, dropoffLoc, 18000, () => {
            setPhase('done');
            setHistory(h => [{
              from: pickup, to: dropoff,
              fare: calcPrice(rideType),
              type: rideType.name, time: new Date().toLocaleTimeString(),
            }, ...h]);
          });
        }, 1500);
      });
    }, 2500);
  }

  function reset() {
    cancelAnimationFrame(animRef.current);
    setPhase('idle'); setRiderPos(null); setProgress(0);
    setPickup(''); setDropoff(''); setRideType(null);
  }

  useEffect(() => () => cancelAnimationFrame(animRef.current), []);

  const phaseLabels = {
    idle:'', searching:'Searching for driver...', matched:'Driver on the way!',
    arriving:'Driver arriving...', ontrip:'On your way 🚀', done:'Trip complete!',
  };

  return (
    <div style={g.wrap}>
      <Navbar user={user} role="customer" onLogout={onLogout} />
      <div style={g.body}>

        {/* ── SIDEBAR ── */}
        <div style={g.sidebar}>

          {phase === 'idle' && (<>
            {/* Pickup */}
            <div>
              <div style={g.secTitle}>📍 Pickup Location</div>
              <select style={g.select} value={pickup} onChange={e=>setPickup(e.target.value)}>
                <option value="">Choose pickup point...</option>
                {LOCATIONS.map(l=><option key={l.name}>{l.name}</option>)}
              </select>
            </div>

            {/* Dropoff */}
            <div>
              <div style={g.secTitle}>🏁 Drop Location</div>
              <select style={g.select} value={dropoff} onChange={e=>setDropoff(e.target.value)}>
                <option value="">Choose destination...</option>
                {LOCATIONS.filter(l=>l.name!==pickup).map(l=><option key={l.name}>{l.name}</option>)}
              </select>
            </div>

            {/* Ride types */}
            {pickup && dropoff && (<>
              <div>
                <div style={g.secTitle}>🚘 Select Ride Type</div>
                <div style={g.rideGrid}>
                  {RIDE_TYPES.map(rt=>(
                    <div
                      key={rt.id}
                      style={{...g.rideCard,...(rideType?.id===rt.id?g.rideCardActive:{})}}
                      onClick={()=>setRideType(rt)}
                    >
                      <div style={g.rideIcon}>{rt.icon}</div>
                      <div style={g.rideName}>{rt.name}</div>
                      <div style={g.rideEta}>ETA {rt.eta}</div>
                      <div style={g.ridePrice}>₹{calcPrice(rt)}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Fare breakdown */}
              {rideType && (<>
                <div style={g.fareBox}>
                  <div style={{...g.secTitle, marginBottom:12}}>💰 Fare Breakdown</div>
                  <div style={g.fareRow}><span>Base fare</span><span>₹{rideType.base}</span></div>
                  <div style={g.fareRow}><span>Distance ({distance.toFixed(1)} km × ₹{rideType.per_km})</span><span>₹{Math.round(rideType.per_km*distance)}</span></div>
                  <div style={g.fareRow}><span>Taxes &amp; surcharges</span><span>₹0</span></div>
                  <div style={g.fareDivider}/>
                  <div style={g.fareTotal}><span>Total</span><span style={{color:'#16a34a'}}>₹{calcPrice(rideType)}</span></div>
                </div>

                <button
                  style={g.btnBook}
                  onClick={bookRide}
                  onMouseEnter={e=>e.target.style.transform='translateY(-2px)'}
                  onMouseLeave={e=>e.target.style.transform='none'}
                >
                  Book {rideType.icon} {rideType.name} →
                </button>
              </>)}
            </>)}

            {/* History */}
            {history.length > 0 && (
              <div>
                <div style={g.secTitle}>🕐 Recent Trips</div>
                {history.slice(0,3).map((h,i)=>(
                  <div key={i} style={g.histItem}>
                    <div style={g.histRow}>
                      <span style={g.histRoute}>{h.from} → {h.to}</span>
                      <span style={g.histFare}>₹{h.fare}</span>
                    </div>
                    <div style={g.histMeta}>{h.type} • {h.time}</div>
                  </div>
                ))}
              </div>
            )}
          </>)}

          {/* Searching */}
          {phase === 'searching' && (
            <div style={g.statusBox}>
              <div style={g.statusPhase}>Finding Driver...</div>
              <div style={g.statusDesc}>Matching you with a nearby driver</div>
              <div style={g.progressTrack}>
                <div style={{...g.progressFill, width:'55%', animation:'pulse2 1s infinite'}}/>
              </div>
            </div>
          )}

          {/* Matched / Arriving */}
          {(phase==='matched'||phase==='arriving') && (<>
            <div style={g.statusBox}>
              <div style={g.statusPhase}>{phaseLabels[phase]}</div>
              <div style={g.statusDesc}>{phase==='matched'?'Your driver is heading to pickup':'Almost there!'}</div>
              <span style={g.etaBadge}>⏱ {etaSeconds}s</span>
              <div style={g.progressTrack}>
                <div style={{...g.progressFill, width:`${progress}%`}}/>
              </div>
            </div>
            <div style={g.riderCard}>
              <div style={g.riderAva}>{user.avatar}</div>
              <div>
                <div style={g.riderName}>Ravi Kumar</div>
                <div style={g.riderVehicle}>🚗 TS 09 KA 4521 · {rideType?.name}</div>
                <div style={g.riderRating}>⭐ 4.8 · 1,240 trips</div>
              </div>
            </div>
          </>)}

          {/* On trip */}
          {phase==='ontrip' && (<>
            <div style={g.statusBox}>
              <div style={g.statusPhase}>On Your Way 🚀</div>
              <div style={g.statusDesc}>{pickup} → {dropoff}</div>
              <span style={g.etaBadge}>⏱ {etaSeconds}s to destination</span>
              <div style={g.progressTrack}>
                <div style={{...g.progressFill, width:`${progress}%`}}/>
              </div>
            </div>
            <div style={g.riderCard}>
              <div style={g.riderAva}>{user.avatar}</div>
              <div>
                <div style={g.riderName}>Ravi Kumar</div>
                <div style={g.riderVehicle}>🚗 TS 09 KA 4521</div>
                <div style={g.riderRating}>Fare: ₹{calcPrice(rideType)}</div>
              </div>
            </div>
          </>)}

          {/* Done */}
          {phase==='done' && (
            <div style={g.doneBox}>
              <div style={g.doneIcon}>✅</div>
              <div style={g.doneTitle}>Trip Complete!</div>
              <div style={g.doneFare}>₹{calcPrice(rideType)}</div>
              <div style={g.doneDesc}>{pickup} → {dropoff}</div>
              <button style={{...g.btnBook, marginTop:18}} onClick={reset}>Book Another Ride</button>
            </div>
          )}
        </div>

        {/* ── MAP ── */}
        <div style={g.mapArea}>
          <div style={g.mapInner}>
            <MapView
              pickup={pickupLoc} dropoff={dropoffLoc}
              riderPos={riderPos} phase={phaseLabels[phase]}
              rideIcon={rideType?.icon}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
