export const WORLD_RINGS: [number, number][][] = [
  [[-168,66],[-156,71],[-141,70],[-130,69],[-110,72],[-95,73],[-85,70],[-75,62],[-65,60],[-56,52],[-60,45],[-67,45],[-70,42],[-76,37],[-76,33],[-81,32],[-82,27],[-80,25],[-83,29],[-87,30],[-90,29],[-95,29],[-97,26],[-99,22],[-105,21],[-106,23],[-110,24],[-111,30],[-117,33],[-122,37],[-124,41],[-125,48],[-130,54],[-135,57],[-140,60],[-150,61],[-158,62],[-165,64],[-168,66]],
  [[-81,9],[-75,12],[-72,11],[-65,11],[-60,7],[-55,5],[-50,0],[-45,-1],[-40,-5],[-38,-13],[-39,-20],[-44,-23],[-48,-28],[-58,-34],[-62,-39],[-65,-43],[-68,-50],[-71,-54],[-74,-50],[-73,-43],[-74,-37],[-72,-30],[-71,-23],[-70,-18],[-72,-14],[-77,-12],[-80,-5],[-79,0],[-77,4],[-81,9]],
  [[-10,36],[-9,43],[-2,43],[3,42],[8,44],[9,40],[13,38],[18,40],[24,40],[28,41],[32,36],[36,36],[36,40],[40,43],[48,42],[50,38],[52,30],[48,28],[42,27],[38,27],[36,29],[34,31],[32,30],[29,30],[26,32],[20,33],[15,32],[10,33],[5,35],[0,35],[-5,35],[-10,36]],
  [[-3,50],[1,51],[6,53],[8,57],[10,58],[14,60],[18,63],[22,66],[26,69],[31,70],[40,70],[50,70],[60,71],[70,71],[80,72],[100,73],[120,74],[140,73],[160,70],[170,67],[170,60],[160,57],[140,57],[120,53],[100,51],[80,53],[65,55],[50,55],[35,57],[28,58],[24,60],[20,58],[14,55],[10,54],[5,52],[0,51],[-3,50]],
  [[-17,21],[-15,12],[-10,5],[-2,4],[5,4],[10,3],[15,-2],[12,-8],[14,-15],[18,-22],[18,-30],[22,-34],[28,-33],[33,-28],[36,-22],[40,-15],[42,-5],[44,2],[48,8],[51,11],[44,12],[40,11],[36,15],[34,20],[33,28],[27,32],[20,32],[10,32],[0,30],[-8,28],[-12,25],[-17,21]],
  [[60,38],[70,40],[80,44],[90,47],[100,50],[110,49],[120,46],[130,43],[140,43],[145,45],[145,50],[140,52],[133,48],[125,40],[120,35],[122,30],[120,22],[110,20],[105,15],[105,10],[100,12],[95,15],[88,22],[80,24],[75,25],[70,28],[62,35],[60,38]],
  [[95,5],[100,2],[105,1],[110,-1],[115,-3],[120,-4],[130,-5],[140,-6],[140,-8],[130,-8],[120,-9],[110,-8],[100,-6],[95,-2],[95,5]],
  [[113,-22],[121,-22],[129,-15],[136,-12],[140,-12],[146,-19],[151,-24],[153,-28],[150,-37],[143,-38],[137,-35],[126,-32],[115,-34],[114,-27],[113,-22]],
  [[-50,60],[-43,60],[-30,65],[-25,72],[-30,78],[-45,80],[-60,78],[-65,70],[-58,63],[-50,60]],
  [[-10,52],[-6,55],[-3,58],[2,58],[1,52],[-2,50],[-6,50],[-10,52]],
  [[130,33],[135,35],[140,36],[142,40],[145,44],[141,43],[135,34],[132,32],[130,33]],
];

export const D2R = Math.PI / 180;
export const R2D = 180 / Math.PI;

export interface Rotation {
  lambda: number;
  phi: number;
}

export function orthographic(
  lng: number,
  lat: number,
  rot: Rotation,
  cx: number,
  cy: number,
  r: number,
): [number, number] | null {
  const lambda = (lng - rot.lambda) * D2R;
  const phi = lat * D2R;
  const phi0 = rot.phi * D2R;
  const cosc =
    Math.sin(phi0) * Math.sin(phi) +
    Math.cos(phi0) * Math.cos(phi) * Math.cos(lambda);
  if (cosc < 0) return null;
  const x = Math.cos(phi) * Math.sin(lambda);
  const y = Math.cos(phi0) * Math.sin(phi) - Math.sin(phi0) * Math.cos(phi) * Math.cos(lambda);
  return [cx + x * r, cy - y * r];
}

export function equi(lng: number, lat: number, w: number, h: number): [number, number] {
  const x = ((lng + 180) / 360) * w;
  const y = ((78 - lat) / (78 - -60)) * h;
  return [x, y];
}

export function greatCircle(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number },
  steps = 64,
): [number, number][] {
  const lat1 = a.lat * D2R;
  const lng1 = a.lng * D2R;
  const lat2 = b.lat * D2R;
  const lng2 = b.lng * D2R;
  const d =
    2 *
    Math.asin(
      Math.sqrt(
        Math.sin((lat2 - lat1) / 2) ** 2 +
          Math.cos(lat1) * Math.cos(lat2) * Math.sin((lng2 - lng1) / 2) ** 2,
      ),
    );
  if (d === 0) return [[a.lng, a.lat]];
  const pts: [number, number][] = [];
  for (let i = 0; i <= steps; i++) {
    const f = i / steps;
    const A = Math.sin((1 - f) * d) / Math.sin(d);
    const B = Math.sin(f * d) / Math.sin(d);
    const x = A * Math.cos(lat1) * Math.cos(lng1) + B * Math.cos(lat2) * Math.cos(lng2);
    const y = A * Math.cos(lat1) * Math.sin(lng1) + B * Math.cos(lat2) * Math.sin(lng2);
    const z = A * Math.sin(lat1) + B * Math.sin(lat2);
    pts.push([
      Math.atan2(y, x) * R2D,
      Math.atan2(z, Math.sqrt(x * x + y * y)) * R2D,
    ]);
  }
  return pts;
}

export function buildArcPath(
  coords: [number, number][],
  project: (lng: number, lat: number) => [number, number] | null,
): string | null {
  let d = "";
  let pen = false;
  for (const [lng, lat] of coords) {
    const p = project(lng, lat);
    if (!p) {
      pen = false;
      continue;
    }
    d += (pen ? "L" : "M") + p[0].toFixed(1) + "," + p[1].toFixed(1) + " ";
    pen = true;
  }
  return d || null;
}
