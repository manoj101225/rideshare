import React from 'react';

const W = 600, H = 340;
const minLat = 17.33, maxLat = 17.52, minLng = 78.32, maxLng = 78.58;

function toXY(lat, lng) {
  return {
    x: ((lng - minLng) / (maxLng - minLng)) * W,
    y: H - ((lat - minLat) / (maxLat - minLat)) * H,
  };
}

const ROADS = [
  [[17.385,78.38],[17.41,78.41],[17.44,78.43],[17.45,78.48]],
  [[17.36,78.47],[17.38,78.48],[17.41,78.49],[17.44,78.50]],
  [[17.43,78.37],[17.44,78.40],[17.44,78.43]],
  [[17.35,78.47],[17.36,78.52],[17.37,78.55]],
  [[17.49,78.39],[17.46,78.41],[17.44,78.43]],
  [[17.44,78.43],[17.43,78.47],[17.41,78.49]],
  [[17.38,78.46],[17.40,78.44],[17.42,78.42]],
  [[17.42,78.45],[17.43,78.48],[17.44,78.50]],
];

const CITY_LABELS = [
  { name:'Hitech City', lat:17.4474, lng:78.3762 },
  { name:'Banjara Hills', lat:17.4154, lng:78.4475 },
  { name:'Secunderabad', lat:17.4399, lng:78.4983 },
  { name:'Charminar', lat:17.3616, lng:78.4747 },
  { name:'Gachibowli', lat:17.4401, lng:78.3489 },
  { name:'Jubilee Hills', lat:17.4311, lng:78.4095 },
];

export default function MapView({ pickup, dropoff, riderPos, phase, rideIcon }) {
  const pXY = pickup  ? toXY(pickup.lat,  pickup.lng)  : null;
  const dXY = dropoff ? toXY(dropoff.lat, dropoff.lng) : null;
  const rXY = riderPos ? toXY(riderPos.lat, riderPos.lng) : null;

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      style={{ width: '100%', height: '100%', display: 'block', borderRadius: 16 }}
    >
      <defs>
        <linearGradient id="mapbg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%"   stopColor="#e8f5e9" />
          <stop offset="100%" stopColor="#c8e6c9" />
        </linearGradient>
        <filter id="pinShadow" x="-40%" y="-40%" width="180%" height="180%">
          <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#00000030" />
        </filter>
        <filter id="riderGlow" x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="5" result="blur"/>
          <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
      </defs>

      {/* Background */}
      <rect width={W} height={H} fill="url(#mapbg)" />

      {/* Grid lines (subtle) */}
      {Array.from({length:22}).map((_,i)=>(
        <line key={`v${i}`} x1={i*28} y1={0} x2={i*28} y2={H} stroke="#a5d6a733" strokeWidth={0.5}/>
      ))}
      {Array.from({length:13}).map((_,i)=>(
        <line key={`h${i}`} x1={0} y1={i*28} x2={W} y2={i*28} stroke="#a5d6a733" strokeWidth={0.5}/>
      ))}

      {/* Roads */}
      {ROADS.map((road,i)=>{
        const pts = road.map(([lat,lng])=>toXY(lat,lng));
        const d = pts.map((p,j)=>`${j===0?'M':'L'}${p.x} ${p.y}`).join(' ');
        return (
          <g key={i}>
            <path d={d} fill="none" stroke="#ffffff" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round"/>
            <path d={d} fill="none" stroke="#b2dfdb" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"/>
          </g>
        );
      })}

      {/* Route dashes */}
      {pXY && dXY && (
        <line x1={pXY.x} y1={pXY.y} x2={dXY.x} y2={dXY.y}
          stroke="#16a34a" strokeWidth={2.5} strokeDasharray="8 5" opacity={0.7}/>
      )}

      {/* City labels */}
      {CITY_LABELS.map(loc=>{
        const {x,y}=toXY(loc.lat,loc.lng);
        return (
          <g key={loc.name}>
            <circle cx={x} cy={y} r={3} fill="#81c784" stroke="#4caf50" strokeWidth={1}/>
            <text x={x+5} y={y+4} fontSize={8} fill="#388e3c" fontFamily="Outfit,sans-serif" fontWeight="500">{loc.name}</text>
          </g>
        );
      })}

      {/* Pickup pin */}
      {pXY && (
        <g filter="url(#pinShadow)">
          <circle cx={pXY.x} cy={pXY.y} r={14} fill="#16a34a22" stroke="#16a34a" strokeWidth={2}/>
          <circle cx={pXY.x} cy={pXY.y} r={5}  fill="#16a34a"/>
          <text x={pXY.x} y={pXY.y-18} textAnchor="middle" fontSize={9} fill="#14532d" fontWeight="700" fontFamily="Outfit,sans-serif">PICKUP</text>
        </g>
      )}

      {/* Dropoff pin */}
      {dXY && (
        <g filter="url(#pinShadow)">
          <circle cx={dXY.x} cy={dXY.y} r={14} fill="#dc262622" stroke="#dc2626" strokeWidth={2}/>
          <circle cx={dXY.x} cy={dXY.y} r={5}  fill="#dc2626"/>
          <text x={dXY.x} y={dXY.y-18} textAnchor="middle" fontSize={9} fill="#7f1d1d" fontWeight="700" fontFamily="Outfit,sans-serif">DROP</text>
        </g>
      )}

      {/* Rider vehicle */}
      {rXY && (
        <g filter="url(#riderGlow)">
          <circle cx={rXY.x} cy={rXY.y} r={18} fill="#16a34a33" stroke="#16a34a" strokeWidth={1.5}/>
          <text x={rXY.x} y={rXY.y+6} textAnchor="middle" fontSize={18}>{rideIcon || '🚗'}</text>
        </g>
      )}

      {/* Phase badge */}
      {phase && (
        <>
          <rect x={10} y={10} width={Math.min(phase.length*7+16, W-20)} height={22} rx={6} fill="#ffffffcc" stroke="#16a34a44" strokeWidth={1}/>
          <text x={18} y={24} fontSize={10} fill="#166534" fontFamily="Outfit,sans-serif" fontWeight="600">{phase}</text>
        </>
      )}
    </svg>
  );
}
