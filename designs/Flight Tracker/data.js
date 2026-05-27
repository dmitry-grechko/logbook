// data.js — flight tracker dataset
// All flights synthetic / illustrative. Airport coordinates are public reference data.
// Wrapped in IIFE so its locals don't collide with destructures in Babel-transpiled
// sibling scripts (classic + Babel scripts share top-level lexical scope).
(function () {
const AIRPORTS = {
  SFO: { name: "San Francisco Intl", city: "San Francisco", country: "United States", region: "NA", lat: 37.619, lng: -122.375 },
  JFK: { name: "John F. Kennedy Intl", city: "New York", country: "United States", region: "NA", lat: 40.640, lng: -73.779 },
  LAX: { name: "Los Angeles Intl", city: "Los Angeles", country: "United States", region: "NA", lat: 33.942, lng: -118.408 },
  LHR: { name: "London Heathrow", city: "London", country: "United Kingdom", region: "EU", lat: 51.470, lng: -0.454 },
  CDG: { name: "Charles de Gaulle", city: "Paris", country: "France", region: "EU", lat: 49.010, lng: 2.548 },
  NRT: { name: "Narita Intl", city: "Tokyo", country: "Japan", region: "AS", lat: 35.772, lng: 140.393 },
  HND: { name: "Haneda", city: "Tokyo", country: "Japan", region: "AS", lat: 35.549, lng: 139.780 },
  SIN: { name: "Changi", city: "Singapore", country: "Singapore", region: "AS", lat: 1.364, lng: 103.991 },
  HKG: { name: "Hong Kong Intl", city: "Hong Kong", country: "Hong Kong", region: "AS", lat: 22.308, lng: 113.918 },
  DXB: { name: "Dubai Intl", city: "Dubai", country: "United Arab Emirates", region: "ME", lat: 25.253, lng: 55.366 },
  AMS: { name: "Schiphol", city: "Amsterdam", country: "Netherlands", region: "EU", lat: 52.310, lng: 4.768 },
  FRA: { name: "Frankfurt", city: "Frankfurt", country: "Germany", region: "EU", lat: 50.037, lng: 8.562 },
  ICN: { name: "Incheon", city: "Seoul", country: "South Korea", region: "AS", lat: 37.460, lng: 126.440 },
  BKK: { name: "Suvarnabhumi", city: "Bangkok", country: "Thailand", region: "AS", lat: 13.690, lng: 100.750 },
  SYD: { name: "Kingsford Smith", city: "Sydney", country: "Australia", region: "OC", lat: -33.939, lng: 151.175 },
  MEX: { name: "Benito Juárez", city: "Mexico City", country: "Mexico", region: "NA", lat: 19.436, lng: -99.072 },
  GRU: { name: "Guarulhos", city: "São Paulo", country: "Brazil", region: "SA", lat: -23.435, lng: -46.473 },
  BCN: { name: "Barcelona–El Prat", city: "Barcelona", country: "Spain", region: "EU", lat: 41.297, lng: 2.083 },
  MAD: { name: "Madrid–Barajas", city: "Madrid", country: "Spain", region: "EU", lat: 40.484, lng: -3.568 },
  ZRH: { name: "Zürich", city: "Zürich", country: "Switzerland", region: "EU", lat: 47.464, lng: 8.549 },
  CPH: { name: "Copenhagen", city: "Copenhagen", country: "Denmark", region: "EU", lat: 55.618, lng: 12.651 },
  ATL: { name: "Hartsfield-Jackson", city: "Atlanta", country: "United States", region: "NA", lat: 33.640, lng: -84.427 },
  ORD: { name: "O'Hare", city: "Chicago", country: "United States", region: "NA", lat: 41.974, lng: -87.907 },
  SEA: { name: "Seattle-Tacoma", city: "Seattle", country: "United States", region: "NA", lat: 47.450, lng: -122.309 },
  BOS: { name: "Logan", city: "Boston", country: "United States", region: "NA", lat: 42.366, lng: -71.010 },
  DEN: { name: "Denver", city: "Denver", country: "United States", region: "NA", lat: 40.618, lng: -104.674 },
  DUB: { name: "Dublin", city: "Dublin", country: "Ireland", region: "EU", lat: 53.426, lng: -6.250 },
  HEL: { name: "Helsinki-Vantaa", city: "Helsinki", country: "Finland", region: "EU", lat: 60.317, lng: 24.963 },
  IST: { name: "Istanbul", city: "Istanbul", country: "Turkey", region: "EU", lat: 41.275, lng: 28.752 },
  DEL: { name: "Indira Gandhi", city: "New Delhi", country: "India", region: "AS", lat: 28.556, lng: 77.100 },
  BOM: { name: "Chhatrapati Shivaji", city: "Mumbai", country: "India", region: "AS", lat: 19.090, lng: 72.866 },
  TPE: { name: "Taoyuan", city: "Taipei", country: "Taiwan", region: "AS", lat: 25.080, lng: 121.234 },
  AKL: { name: "Auckland", city: "Auckland", country: "New Zealand", region: "OC", lat: -36.002, lng: 174.792 },
  YYZ: { name: "Toronto Pearson", city: "Toronto", country: "Canada", region: "NA", lat: 43.677, lng: -79.631 },
  LIS: { name: "Humberto Delgado", city: "Lisbon", country: "Portugal", region: "EU", lat: 38.781, lng: -9.135 },
  KEF: { name: "Keflavík", city: "Reykjavík", country: "Iceland", region: "EU", lat: 63.985, lng: -22.605 },
  AUS: { name: "Austin-Bergstrom", city: "Austin", country: "United States", region: "NA", lat: 30.194, lng: -97.670 },
};

const AIRLINES = {
  UA: { name: "United", color: "#1e3a8a" },
  AA: { name: "American", color: "#a51e36" },
  DL: { name: "Delta", color: "#9b1c2f" },
  BA: { name: "British Airways", color: "#1f3a68" },
  AF: { name: "Air France", color: "#0e1e3c" },
  JL: { name: "Japan Airlines", color: "#b00020" },
  NH: { name: "ANA", color: "#0a3d8c" },
  SQ: { name: "Singapore Airlines", color: "#0b3669" },
  CX: { name: "Cathay Pacific", color: "#006a4d" },
  EK: { name: "Emirates", color: "#c8102e" },
  KL: { name: "KLM", color: "#0b6cb0" },
  LH: { name: "Lufthansa", color: "#0a4d8c" },
  KE: { name: "Korean Air", color: "#1e6fb0" },
  TG: { name: "Thai Airways", color: "#6c2c8a" },
  QF: { name: "Qantas", color: "#a51e36" },
  AY: { name: "Finnair", color: "#0a3d8c" },
  TK: { name: "Turkish Airlines", color: "#a51e36" },
  AI: { name: "Air India", color: "#a51e36" },
  AC: { name: "Air Canada", color: "#a51e36" },
  TP: { name: "TAP Air Portugal", color: "#0e6e3b" },
  FI: { name: "Icelandair", color: "#0b3669" },
  AS: { name: "Alaska", color: "#1f3a68" },
};

// Haversine distance (statute miles)
function haversine(a, b) {
  const toRad = (d) => (d * Math.PI) / 180;
  const R = 3958.7613;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

// Cruise-speed approximation: 470 kt + 30 min taxi/approach
function estimateMinutes(miles) {
  return Math.round((miles / 540) * 60 + 30);
}

// Build a flight record from compact input
function mk(date, from, to, airline, flight, cls = "Economy") {
  const a = AIRPORTS[from], b = AIRPORTS[to];
  const miles = Math.round(haversine(a, b));
  return {
    id: `${date}-${from}-${to}-${flight}`,
    date, from, to, airline, flight,
    miles,
    minutes: estimateMinutes(miles),
    class: cls,
  };
}

// 42 flights, 2024-01 → 2025-11. Chronological.
const FLIGHTS = [
  mk("2024-01-08", "SFO", "JFK", "UA", "UA512", "Economy"),
  mk("2024-01-12", "JFK", "LHR", "BA", "BA112", "Economy"),
  mk("2024-01-15", "LHR", "CDG", "AF", "AF1681", "Economy"),
  mk("2024-01-22", "CDG", "SFO", "AF", "AF84", "Economy"),
  mk("2024-02-14", "SFO", "SEA", "AS", "AS307", "Economy"),
  mk("2024-02-17", "SEA", "SFO", "AS", "AS302", "Economy"),
  mk("2024-03-04", "SFO", "NRT", "JL", "JL001", "Premium"),
  mk("2024-03-09", "NRT", "ICN", "KE", "KE702", "Economy"),
  mk("2024-03-14", "ICN", "SIN", "SQ", "SQ607", "Economy"),
  mk("2024-03-21", "SIN", "SFO", "SQ", "SQ34", "Business"),
  mk("2024-04-10", "SFO", "ORD", "UA", "UA224", "Economy"),
  mk("2024-04-14", "ORD", "BOS", "UA", "UA1834", "Economy"),
  mk("2024-04-17", "BOS", "SFO", "UA", "UA475", "Economy"),
  mk("2024-05-06", "SFO", "AMS", "KL", "KL606", "Premium"),
  mk("2024-05-10", "AMS", "BCN", "KL", "KL1671", "Economy"),
  mk("2024-05-15", "BCN", "LIS", "TP", "TP1031", "Economy"),
  mk("2024-05-19", "LIS", "SFO", "TP", "TP255", "Premium"),
  mk("2024-06-22", "SFO", "MEX", "AA", "AA1485", "Economy"),
  mk("2024-06-28", "MEX", "SFO", "AA", "AA2492", "Economy"),
  mk("2024-07-18", "SFO", "DXB", "EK", "EK226", "Business"),
  mk("2024-07-22", "DXB", "BOM", "EK", "EK500", "Economy"),
  mk("2024-07-27", "BOM", "DEL", "AI", "AI864", "Economy"),
  mk("2024-08-01", "DEL", "BKK", "TG", "TG316", "Economy"),
  mk("2024-08-06", "BKK", "HKG", "CX", "CX704", "Economy"),
  mk("2024-08-10", "HKG", "SFO", "CX", "CX870", "Business"),
  mk("2024-09-14", "SFO", "AUS", "UA", "UA1689", "Economy"),
  mk("2024-09-19", "AUS", "SFO", "UA", "UA2304", "Economy"),
  mk("2024-10-08", "SFO", "LHR", "BA", "BA286", "Business"),
  mk("2024-10-12", "LHR", "DUB", "BA", "BA826", "Economy"),
  mk("2024-10-15", "DUB", "KEF", "FI", "FI453", "Economy"),
  mk("2024-10-19", "KEF", "SFO", "FI", "FI681", "Economy"),
  mk("2024-11-25", "SFO", "DEN", "UA", "UA486", "Economy"),
  mk("2024-11-30", "DEN", "SFO", "UA", "UA1234", "Economy"),
  mk("2024-12-18", "SFO", "SYD", "QF", "QF74", "Business"),
  mk("2024-12-27", "SYD", "AKL", "QF", "QF143", "Economy"),
  mk("2025-01-04", "AKL", "SFO", "UA", "UA916", "Premium"),
  mk("2025-02-11", "SFO", "FRA", "LH", "LH455", "Economy"),
  mk("2025-02-15", "FRA", "ZRH", "LH", "LH1188", "Economy"),
  mk("2025-02-20", "ZRH", "CPH", "LH", "LH1192", "Economy"),
  mk("2025-02-24", "CPH", "HEL", "AY", "AY666", "Economy"),
  mk("2025-03-01", "HEL", "SFO", "AY", "AY3", "Premium"),
  mk("2025-04-07", "SFO", "TPE", "BR", "BR9", "Premium"),
];

// Derived totals
function totals(flights = FLIGHTS) {
  const airports = new Set(), countries = new Set(), airlines = new Set();
  let miles = 0, minutes = 0;
  for (const f of flights) {
    miles += f.miles;
    minutes += f.minutes;
    airports.add(f.from);
    airports.add(f.to);
    countries.add(AIRPORTS[f.from].country);
    countries.add(AIRPORTS[f.to].country);
    airlines.add(f.airline);
  }
  // Most-flown route
  const routeCount = {};
  for (const f of flights) {
    const k = [f.from, f.to].sort().join("↔");
    routeCount[k] = (routeCount[k] || 0) + 1;
  }
  const topRoute = Object.entries(routeCount).sort((a, b) => b[1] - a[1])[0];
  const longest = [...flights].sort((a, b) => b.miles - a.miles)[0];
  const shortest = [...flights].sort((a, b) => a.miles - b.miles)[0];
  return {
    flights: flights.length,
    miles, minutes,
    hours: Math.round(minutes / 60),
    airports: airports.size,
    countries: countries.size,
    airlines: airlines.size,
    topRoute: topRoute ? { pair: topRoute[0], count: topRoute[1] } : null,
    longest, shortest,
  };
}

// Pending-import review queue (synthetic Gmail detections)
const PENDING_IMPORTS = [
  { id: "p1", subject: "Your United receipt and itinerary — confirmation HXJ4P2", from: "Confirmation@united.com", detected: { date: "2025-05-12", from: "SFO", to: "LHR", airline: "UA", flight: "UA930" }, confidence: 0.98 },
  { id: "p2", subject: "Cathay Pacific — e-ticket itinerary receipt", from: "noreply@cathaypacific.com", detected: { date: "2025-05-18", from: "LHR", to: "HKG", airline: "CX", flight: "CX252" }, confidence: 0.94 },
  { id: "p3", subject: "ANA Booking Confirmation - Reservation NH-7TQK", from: "ana@ana.co.jp", detected: { date: "2025-05-24", from: "HKG", to: "HND", airline: "NH", flight: "NH812" }, confidence: 0.92 },
  { id: "p4", subject: "Itinerary update — flight changed", from: "JAL@jal.com", detected: { date: "2025-05-29", from: "HND", to: "SFO", airline: "JL", flight: "JL2" }, confidence: 0.88 },
  { id: "p5", subject: "Re: Lunch next Tuesday?", from: "alex@friend.com", detected: null, confidence: 0.04 },
  { id: "p6", subject: "Turkish Airlines: itinerary receipt", from: "noreply@thy.com", detected: { date: "2025-06-15", from: "SFO", to: "IST", airline: "TK", flight: "TK80" }, confidence: 0.91 },
];

window.FT_DATA = { AIRPORTS, AIRLINES, FLIGHTS, PENDING_IMPORTS, totals, haversine, estimateMinutes };
})();
