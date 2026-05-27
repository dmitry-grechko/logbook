// mapview.jsx — globe (orthographic, drag-to-rotate) + flat (equirectangular)
// Pure SVG. Renders flight arcs as great-circles.

// Coarse world coastline outline (manually simplified) as lng/lat polygon rings.
// Not geographically perfect — readable silhouette is the goal.
const WORLD_RINGS = [
  // North America (outer)
  [[-168,66],[-156,71],[-141,70],[-130,69],[-110,72],[-95,73],[-85,70],[-75,62],[-65,60],[-56,52],[-60,45],[-67,45],[-70,42],[-76,37],[-76,33],[-81,32],[-82,27],[-80,25],[-83,29],[-87,30],[-90,29],[-95,29],[-97,26],[-99,22],[-105,21],[-106,23],[-110,24],[-111,30],[-117,33],[-122,37],[-124,41],[-125,48],[-130,54],[-135,57],[-140,60],[-150,61],[-158,62],[-165,64],[-168,66]],
  // South America
  [[-81,9],[-75,12],[-72,11],[-65,11],[-60,7],[-55,5],[-50,0],[-45,-1],[-40,-5],[-38,-13],[-39,-20],[-44,-23],[-48,-28],[-58,-34],[-62,-39],[-65,-43],[-68,-50],[-71,-54],[-74,-50],[-73,-43],[-74,-37],[-72,-30],[-71,-23],[-70,-18],[-72,-14],[-77,-12],[-80,-5],[-79,0],[-77,4],[-81,9]],
  // Europe + west asia
  [[-10,36],[-9,43],[-2,43],[3,42],[8,44],[9,40],[13,38],[18,40],[24,40],[28,41],[32,36],[36,36],[36,40],[40,43],[48,42],[50,38],[52,30],[48,28],[42,27],[38,27],[36,29],[34,31],[32,30],[29,30],[26,32],[20,33],[15,32],[10,33],[5,35],[0,35],[-5,35],[-10,36]],
  // North Europe / Scandinavia
  [[-3,50],[1,51],[6,53],[8,57],[10,58],[14,60],[18,63],[22,66],[26,69],[31,70],[40,70],[50,70],[60,71],[70,71],[80,72],[100,73],[120,74],[140,73],[160,70],[170,67],[170,60],[160,57],[140,57],[120,53],[100,51],[80,53],[65,55],[50,55],[35,57],[28,58],[24,60],[20,58],[14,55],[10,54],[5,52],[0,51],[-3,50]],
  // Africa
  [[-17,21],[-15,12],[-10,5],[-2,4],[5,4],[10,3],[15,-2],[12,-8],[14,-15],[18,-22],[18,-30],[22,-34],[28,-33],[33,-28],[36,-22],[40,-15],[42,-5],[44,2],[48,8],[51,11],[44,12],[40,11],[36,15],[34,20],[33,28],[27,32],[20,32],[10,32],[0,30],[-8,28],[-12,25],[-17,21]],
  // East Asia
  [[60,38],[70,40],[80,44],[90,47],[100,50],[110,49],[120,46],[130,43],[140,43],[145,45],[145,50],[140,52],[133,48],[125,40],[120,35],[122,30],[120,22],[110,20],[105,15],[105,10],[100,12],[95,15],[88,22],[80,24],[75,25],[70,28],[62,35],[60,38]],
  // SE Asia / Indo
  [[95,5],[100,2],[105,1],[110,-1],[115,-3],[120,-4],[130,-5],[140,-6],[140,-8],[130,-8],[120,-9],[110,-8],[100,-6],[95,-2],[95,5]],
  // Australia
  [[113,-22],[121,-22],[129,-15],[136,-12],[140,-12],[146,-19],[151,-24],[153,-28],[150,-37],[143,-38],[137,-35],[126,-32],[115,-34],[114,-27],[113,-22]],
  // Greenland (lightweight)
  [[-50,60],[-43,60],[-30,65],[-25,72],[-30,78],[-45,80],[-60,78],[-65,70],[-58,63],[-50,60]],
  // UK + Ireland
  [[-10,52],[-6,55],[-3,58],[2,58],[1,52],[-2,50],[-6,50],[-10,52]],
  // Japan
  [[130,33],[135,35],[140,36],[142,40],[145,44],[141,43],[135,34],[132,32],[130,33]],
];

// ── Math helpers ────────────────────────────────────────────────────────────
const D2R = Math.PI / 180;
const R2D = 180 / Math.PI;

// Orthographic projection — used by the globe. rotation = {lambda, phi} in deg.
function orthographic(lng, lat, rot, cx, cy, r) {
  const lambda = (lng - rot.lambda) * D2R;
  const phi = lat * D2R;
  const phi0 = rot.phi * D2R;
  const cosc = Math.sin(phi0) * Math.sin(phi) + Math.cos(phi0) * Math.cos(phi) * Math.cos(lambda);
  if (cosc < 0) return null; // back of globe
  const x = Math.cos(phi) * Math.sin(lambda);
  const y = Math.cos(phi0) * Math.sin(phi) - Math.sin(phi0) * Math.cos(phi) * Math.cos(lambda);
  return [cx + x * r, cy - y * r];
}

// Equirectangular projection — flat map. w,h is total map size.
function equi(lng, lat, w, h) {
  // Crop poles slightly (use [-60, 78] vert range) to feel more like a travel map
  const x = ((lng + 180) / 360) * w;
  const y = ((78 - lat) / (78 - -60)) * h;
  return [x, y];
}

// Great-circle interpolation between two coords. Returns array of [lng,lat].
function greatCircle(a, b, steps = 64) {
  const lat1 = a.lat * D2R, lng1 = a.lng * D2R;
  const lat2 = b.lat * D2R, lng2 = b.lng * D2R;
  const d = 2 * Math.asin(Math.sqrt(Math.sin((lat2 - lat1) / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin((lng2 - lng1) / 2) ** 2));
  if (d === 0) return [[a.lng, a.lat]];
  const pts = [];
  for (let i = 0; i <= steps; i++) {
    const f = i / steps;
    const A = Math.sin((1 - f) * d) / Math.sin(d);
    const B = Math.sin(f * d) / Math.sin(d);
    const x = A * Math.cos(lat1) * Math.cos(lng1) + B * Math.cos(lat2) * Math.cos(lng2);
    const y = A * Math.cos(lat1) * Math.sin(lng1) + B * Math.cos(lat2) * Math.sin(lng2);
    const z = A * Math.sin(lat1) + B * Math.sin(lat2);
    pts.push([Math.atan2(y, x) * R2D, Math.atan2(z, Math.sqrt(x * x + y * y)) * R2D]);
  }
  return pts;
}

// Build a polyline path for either projection. Returns SVG path d-string or null
// (if no segment is visible on the globe).
function buildArcPath(coords, project) {
  let d = "";
  let pen = false;
  for (const [lng, lat] of coords) {
    const p = project(lng, lat);
    if (!p) { pen = false; continue; }
    // Break the path when longitude wraps on the flat map
    if (pen && Math.abs(p[0] - parseFloat(d.split(/[ML]/).pop().split(",")[0])) > 9999) {
      pen = false;
    }
    d += (pen ? "L" : "M") + p[0].toFixed(1) + "," + p[1].toFixed(1) + " ";
    pen = true;
  }
  return d || null;
}

// ── Globe ──────────────────────────────────────────────────────────────────
function GlobeMap({ flights, airports, accent, fg, bg, muted, focusFlight, onSelectAirport }) {
  const wrapRef = React.useRef(null);
  const [size, setSize] = React.useState(560);
  const [rot, setRot] = React.useState({ lambda: -30, phi: 20 });
  const dragRef = React.useRef(null);
  const autoRef = React.useRef(true);

  React.useEffect(() => {
    if (!wrapRef.current) return;
    const ro = new ResizeObserver(() => {
      const r = wrapRef.current.getBoundingClientRect();
      setSize(Math.min(r.width, r.height));
    });
    ro.observe(wrapRef.current);
    return () => ro.disconnect();
  }, []);

  // Auto-rotate when idle
  React.useEffect(() => {
    let raf, last = performance.now();
    const tick = (t) => {
      const dt = t - last; last = t;
      if (autoRef.current) {
        setRot((r) => ({ ...r, lambda: r.lambda + dt * 0.012 }));
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  // If focusing a flight, snap rotation to the midpoint
  React.useEffect(() => {
    if (!focusFlight) return;
    autoRef.current = false;
    const a = airports[focusFlight.from], b = airports[focusFlight.to];
    setRot({ lambda: -((a.lng + b.lng) / 2), phi: (a.lat + b.lat) / 2 });
  }, [focusFlight, airports]);

  const cx = size / 2, cy = size / 2, r = size / 2 - 8;
  const project = (lng, lat) => orthographic(lng, lat, rot, cx, cy, r);

  const onPointerDown = (e) => {
    autoRef.current = false;
    dragRef.current = { x: e.clientX, y: e.clientY, rot: { ...rot } };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e) => {
    if (!dragRef.current) return;
    const dx = e.clientX - dragRef.current.x;
    const dy = e.clientY - dragRef.current.y;
    setRot({
      lambda: dragRef.current.rot.lambda + dx * 0.4,
      phi: Math.max(-85, Math.min(85, dragRef.current.rot.phi - dy * 0.4)),
    });
  };
  const onPointerUp = () => { dragRef.current = null; };

  // Coastlines
  const land = WORLD_RINGS.map((ring) => buildArcPath(ring, project)).filter(Boolean);
  // Graticule (every 30°)
  const grat = [];
  for (let lng = -180; lng <= 180; lng += 30) {
    const ring = [];
    for (let lat = -80; lat <= 80; lat += 4) ring.push([lng, lat]);
    grat.push(buildArcPath(ring, project));
  }
  for (let lat = -60; lat <= 60; lat += 30) {
    const ring = [];
    for (let lng = -180; lng <= 180; lng += 4) ring.push([lng, lat]);
    grat.push(buildArcPath(ring, project));
  }

  // Flight arcs
  const arcs = flights.map((f) => {
    const a = airports[f.from], b = airports[f.to];
    const gc = greatCircle(a, b, 80);
    return { f, d: buildArcPath(gc, project) };
  });

  // Airports actually used
  const used = {};
  for (const f of flights) {
    used[f.from] = (used[f.from] || 0) + 1;
    used[f.to] = (used[f.to] || 0) + 1;
  }

  return (
    <div ref={wrapRef} className="ft-map-wrap"
         onPointerDown={onPointerDown} onPointerMove={onPointerMove}
         onPointerUp={onPointerUp} onPointerCancel={onPointerUp}
         style={{ touchAction: "none", cursor: dragRef.current ? "grabbing" : "grab" }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <defs>
          <radialGradient id="globe-shade" cx="40%" cy="40%" r="60%">
            <stop offset="0%" stopColor={fg} stopOpacity="0.05" />
            <stop offset="80%" stopColor={fg} stopOpacity="0.0" />
            <stop offset="100%" stopColor={fg} stopOpacity="0.15" />
          </radialGradient>
        </defs>
        {/* Ocean / sphere */}
        <circle cx={cx} cy={cy} r={r} fill={bg === "#0a0e14" ? "#0d141f" : "rgba(0,0,0,0.03)"} stroke={fg} strokeOpacity={0.12} strokeWidth={0.5} />
        {/* Graticule */}
        {grat.map((d, i) => d && <path key={i} d={d} fill="none" stroke={fg} strokeOpacity={0.08} strokeWidth={0.4} />)}
        {/* Land */}
        {land.map((d, i) => <path key={i} d={d} fill={fg} fillOpacity={0.10} stroke={fg} strokeOpacity={0.30} strokeWidth={0.5} />)}
        {/* Arcs */}
        {arcs.map((a, i) => a.d && (
          <path key={i} d={a.d} fill="none"
                stroke={focusFlight && focusFlight.id === a.f.id ? accent : accent}
                strokeOpacity={focusFlight ? (focusFlight.id === a.f.id ? 1 : 0.18) : 0.5}
                strokeWidth={focusFlight && focusFlight.id === a.f.id ? 1.8 : 0.8}
                strokeLinecap="round" />
        ))}
        {/* Airports */}
        {Object.entries(used).map(([code, count]) => {
          const ap = airports[code];
          const p = project(ap.lng, ap.lat);
          if (!p) return null;
          return (
            <g key={code} style={{ cursor: "pointer" }} onClick={() => onSelectAirport?.(code)}>
              <circle cx={p[0]} cy={p[1]} r={1.5 + Math.min(3, count * 0.4)}
                      fill={accent} stroke={bg} strokeWidth={0.5} />
              <text x={p[0] + 4} y={p[1] - 4} fontSize={9}
                    fill={fg} fillOpacity={0.7} fontFamily="inherit">{code}</text>
            </g>
          );
        })}
        <circle cx={cx} cy={cy} r={r} fill="url(#globe-shade)" pointerEvents="none" />
      </svg>
    </div>
  );
}

// ── Flat map ───────────────────────────────────────────────────────────────
function FlatMap({ flights, airports, accent, fg, bg, focusFlight, onSelectAirport }) {
  const wrapRef = React.useRef(null);
  const [size, setSize] = React.useState({ w: 800, h: 400 });

  React.useEffect(() => {
    if (!wrapRef.current) return;
    const ro = new ResizeObserver(() => {
      const r = wrapRef.current.getBoundingClientRect();
      setSize({ w: r.width, h: r.width * 0.5 });
    });
    ro.observe(wrapRef.current);
    return () => ro.disconnect();
  }, []);

  const project = (lng, lat) => equi(lng, lat, size.w, size.h);

  // Land
  const land = WORLD_RINGS.map((ring) => {
    let d = "";
    let lastLng = null;
    let pen = false;
    for (const [lng, lat] of ring) {
      const p = project(lng, lat);
      // Antimeridian wrap break
      if (lastLng != null && Math.abs(lng - lastLng) > 180) pen = false;
      d += (pen ? "L" : "M") + p[0].toFixed(1) + "," + p[1].toFixed(1) + " ";
      lastLng = lng;
      pen = true;
    }
    return d;
  });

  // Graticule
  const grat = [];
  for (let lng = -180; lng <= 180; lng += 30) {
    const p1 = project(lng, -60), p2 = project(lng, 78);
    grat.push(`M${p1[0]},${p1[1]}L${p2[0]},${p2[1]}`);
  }
  for (let lat = -60; lat <= 78; lat += 30) {
    const p1 = project(-180, lat), p2 = project(180, lat);
    grat.push(`M${p1[0]},${p1[1]}L${p2[0]},${p2[1]}`);
  }

  // Arcs — great circle, but project flat. If antimeridian crossing happens,
  // split into two segments.
  const arcs = flights.map((f) => {
    const a = airports[f.from], b = airports[f.to];
    const gc = greatCircle(a, b, 80);
    let segs = [], cur = "";
    let lastLng = null;
    for (const [lng, lat] of gc) {
      if (lastLng != null && Math.abs(lng - lastLng) > 180) {
        if (cur) segs.push(cur); cur = "";
      }
      const p = project(lng, lat);
      cur += (cur ? "L" : "M") + p[0].toFixed(1) + "," + p[1].toFixed(1) + " ";
      lastLng = lng;
    }
    if (cur) segs.push(cur);
    return { f, segs };
  });

  const used = {};
  for (const f of flights) {
    used[f.from] = (used[f.from] || 0) + 1;
    used[f.to] = (used[f.to] || 0) + 1;
  }

  return (
    <div ref={wrapRef} className="ft-map-wrap">
      <svg width={size.w} height={size.h} viewBox={`0 0 ${size.w} ${size.h}`}>
        <rect x="0" y="0" width={size.w} height={size.h} fill={bg === "#0a0e14" ? "#0d141f" : "rgba(0,0,0,0.02)"} />
        {grat.map((d, i) => <path key={i} d={d} fill="none" stroke={fg} strokeOpacity={0.06} strokeWidth={0.4} />)}
        {land.map((d, i) => <path key={i} d={d} fill={fg} fillOpacity={0.10} stroke={fg} strokeOpacity={0.30} strokeWidth={0.5} />)}
        {arcs.map((a, i) => a.segs.map((d, j) => (
          <path key={`${i}-${j}`} d={d} fill="none"
                stroke={accent}
                strokeOpacity={focusFlight ? (focusFlight.id === a.f.id ? 1 : 0.15) : 0.45}
                strokeWidth={focusFlight && focusFlight.id === a.f.id ? 1.8 : 0.7}
                strokeLinecap="round" />
        )))}
        {Object.entries(used).map(([code, count]) => {
          const ap = airports[code];
          const p = project(ap.lng, ap.lat);
          return (
            <g key={code} style={{ cursor: "pointer" }} onClick={() => onSelectAirport?.(code)}>
              <circle cx={p[0]} cy={p[1]} r={1.5 + Math.min(3, count * 0.4)}
                      fill={accent} stroke={bg} strokeWidth={0.5} />
              <text x={p[0] + 4} y={p[1] - 4} fontSize={9}
                    fill={fg} fillOpacity={0.7} fontFamily="inherit">{code}</text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

Object.assign(window, { GlobeMap, FlatMap });
