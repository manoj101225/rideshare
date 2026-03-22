export const LOCATIONS = [
  { name:'Hitech City',    lat:17.4474, lng:78.3762 },
  { name:'Banjara Hills',  lat:17.4154, lng:78.4475 },
  { name:'Secunderabad',   lat:17.4399, lng:78.4983 },
  { name:'Charminar',      lat:17.3616, lng:78.4747 },
  { name:'Gachibowli',     lat:17.4401, lng:78.3489 },
  { name:'Jubilee Hills',  lat:17.4311, lng:78.4095 },
  { name:'KPHB Colony',    lat:17.4908, lng:78.3914 },
  { name:'LB Nagar',       lat:17.3470, lng:78.5533 },
  { name:'Ameerpet',       lat:17.4376, lng:78.4483 },
  { name:'Dilsukhnagar',   lat:17.3688, lng:78.5279 },
];

export const RIDE_TYPES = [
  { id:'mini',  name:'Mini',  icon:'🚗', base:40,  per_km:9,  eta:'3 min', seats:4, desc:'Affordable everyday rides' },
  { id:'sedan', name:'Sedan', icon:'🚙', base:60,  per_km:12, eta:'5 min', seats:4, desc:'Comfortable &amp; spacious' },
  { id:'suv',   name:'SUV',   icon:'🚐', base:100, per_km:16, eta:'7 min', seats:6, desc:'Premium group travel' },
  { id:'auto',  name:'Auto',  icon:'🛺', base:25,  per_km:7,  eta:'2 min', seats:3, desc:'Budget-friendly autos' },
];

export function haversine(a, b) {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const aa =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((a.lat * Math.PI) / 180) *
    Math.cos((b.lat * Math.PI) / 180) *
    Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(aa), Math.sqrt(1 - aa));
}

export function lerp(a, b, t) { return a + (b - a) * t; }

export function randomLocation() {
  return LOCATIONS[Math.floor(Math.random() * LOCATIONS.length)];
}
