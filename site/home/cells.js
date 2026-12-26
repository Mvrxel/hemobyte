export function fallback(W, H) {
// hemobyte runs this script for every frame.
// Change a number and watch the blood.
const SPEED  = 1
const CELLS  = 14
const DIMPLE = 2.5
const LIGHT  = [-0.55, -0.6, 0.6]

const px = new Uint8Array(W * H)

function frame(t) {
  px.fill(10)
  for (let i = 0; i < CELLS; i++) {
    const near = (i + 1) / CELLS
    const size = H * (0.04 + 0.15 * near)
    const lane = (i * 0.45 + 0.1) % 1
    const rise = (i * 0.29 + 0.1 + t * SPEED * 0.03 * (0.4 + near)) % 1
    cell(W * (0.29 + 0.58 * lane), (H + 2 * size) * (1 - rise) - size,
         size, 0.7 * Math.sin(t * 0.4 + i * 2), i + t * 0.12, near)
  }
  return px
}

// One blood cell: a tilted disc, round at the rim, dimpled in the middle.
function cell(cx, cy, size, tilt, turn, near) {
  const c = Math.cos(turn), s = Math.sin(turn)
  const flat = Math.cos(tilt), lean = Math.sin(tilt)
  const [lx, ly, lz] = LIGHT
  const ax = lx * c + ly * s, ay = ly * c - lx * s
  const x0 = Math.max(0, cx - size | 0), x1 = Math.min(W, cx + size)
  const y0 = Math.max(0, cy - size | 0), y1 = Math.min(H, cy + size)
  for (let y = y0; y < y1; y++) {
    for (let x = x0; x < x1; x++) {
      const dx = (x - cx) / size, dy = (y - cy) / size
      const u = dx * c + dy * s, v = (dy * c - dx * s) / flat
      const r = u * u + v * v
      if (r >= 1) continue
      // The slope climbs out of the dimple, then rolls over the rim.
      const k = DIMPLE * 2.4 * (r - 0.38) * (1 - r) + 4 * r ** 5
      const nx = u * k, nv = v * k
      const lit = nx * ax + (nv * flat - lean) * ay + (flat + nv * lean) * lz
      const tone = 0.1 + 0.8 * Math.max(0, lit) / Math.sqrt(nx * nx + nv * nv + 1)
      px[y * W + x] = 255 * (0.25 + 0.75 * near) * Math.min(1, tone)
    }
  }
}
return frame
}
