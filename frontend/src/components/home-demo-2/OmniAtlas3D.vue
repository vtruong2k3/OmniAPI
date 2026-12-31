<script setup lang="ts">
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import { useI18n } from 'vue-i18n'
import { ATLAS_GEO_B64 } from './atlasGeo'
import RelaySatellite3D from '@/components/home-demo-3/RelaySatellite3D.vue'

const { t } = useI18n()

const props = withDefaults(
  defineProps<{
    selectedRoute?: number
    hideProviderBar?: boolean
    scrollyMode?: boolean
    scrollProgress?: number
    activePool?: 0 | 1 | 2
    poolFault?: boolean
  }>(),
  {
    selectedRoute: -1,
    hideProviderBar: false,
    scrollyMode: false,
    scrollProgress: 0,
    activePool: 0,
    poolFault: false,
  }
)

const emit = defineEmits<{
  (e: 'update:selectedRoute', id: number): void
  (e: 'update:activePool', idx: 0 | 1 | 2): void
}>()

type Vec3 = [number, number, number]
type Vec2 = [number, number]

interface MatDef {
  name: string
  c: Vec3
  lit: number
  metal: number
  rough: number
  type: number
  id: number
}

interface PartBlock {
  m: MatDef
  p: number[]
  n: number[]
  ind: number[]
  map: Map<string, number>
}

interface PartDef {
  name: string
  o: Vec3
  id: number
  kind: number
  blocks: PartBlock[]
  map: Map<MatDef, PartBlock>
}

interface GLBufferBundle {
  vao: WebGLVertexArrayObject
  vbo: WebGLBuffer
  ebo: WebGLBuffer | null
}

const NAMES = ['DeepSeek', 'Meta', 'Google', 'Anthropic', 'OpenAI', 'xAI'] as const
const PALETTE = ['6ce9ff', 'a092ff', '45caff', 'ffd294', '63ffe4', '92b7ff', 'ffcb71'] as const
const PROVIDER_ORDER = [-1, 4, 3, 2, 0, 1, 5] as const

function getProviderName(id: number): string {
  return id >= 0 && id < NAMES.length ? NAMES[id] : t('homeV2.atlas.all')
}

function getProviderColor(id: number): string {
  return id >= 0 && id < PALETTE.length ? `#${PALETTE[id]}` : '#6ce9ff'
}

function getProviderCity(id: number): string {
  if (id === 0) return t('homeV2.atlas.cities.beijing')
  if (id === 6) return t('homeV2.atlas.cities.hanoi')
  if (id === 48) return t('homeV2.atlas.cities.hcm')
  return id >= 0 && id < CITIES.length ? CITIES[id][0] : ''
}

function getProviderTitle(id: number): string {
  return id >= 0 && id < CITIES.length
    ? `${t('homeV2.atlas.defaultOrigin')} → ${getProviderCity(id)}`
    : t('homeV2.atlas.allTooltip')
}

const CITIES: Array<[string, number, number]> = [
  ['Beijing', 39.9, 116.4],
  ['Johannesburg', -26.2, 28.05],
  ['Sydney', -33.86, 151.2],
  ['Dubai', 25.2, 55.27],
  ['Paris', 48.86, 2.35],
  ['San Francisco', 37.78, -122.42],
  ['Hanoi', 21.03, 105.85],
  ['São Paulo', -23.55, -46.63],
  ['New York', 40.71, -74],
  ['Toronto', 43.65, -79.4],
  ['Mexico City', 19.43, -99.1],
  ['Lima', -12, -77],
  ['Buenos Aires', -34.6, -58.4],
  ['Tokyo', 35.68, 139.69],
  ['Seoul', 37.56, 126.97],
  ['Perth', -31.95, 115.86],
  ['Singapore', 1.28, 103.84],
  ['Delhi', 28.6, 77.2],
  ['Bangkok', 13.75, 100.5],
  ['Dublin', 53.35, -6.26],
  ['Stockholm', 59.33, 18.1],
  ['Berlin', 52.5, 13.4],
  ['Nairobi', -1.29, 36.82],
  ['Lagos', 6.45, 3.39],
  ['Cairo', 30, 31.2],
  ['Jakarta', -6.2, 106.8],
  ['Manila', 14.6, 121],
  ['Auckland', -36.84, 174.76],
  ['Karachi', 24.86, 67],
  ['Madrid', 40.42, -3.7],
  ['Istanbul', 41, 29],
  ['Taipei', 25.04, 121.5],
  ['Melbourne', -37.8, 144.9],
  ['Mumbai', 19.08, 72.88],
  ['Almaty', 43.2, 76.9],
  ['Seattle', 47.61, -122.33],
  ['Vancouver', 49.28, -123.12],
  ['Bangkok', 13.75, 100.5],
  ['Helsinki', 60.17, 24.94],
  ['Reykjavík', 64.15, -21.94],
  ['Osaka', 34.7, 135.5],
  ['Ulaanbaatar', 47.92, 106.9],
  ['Los Angeles', 34.05, -118.24],
  ['Honolulu', 21.3, -157.85],
  ['Lisbon', 38.7, -9.14],
  ['Miami', 25.76, -80.2],
  ['Kuala Lumpur', 3.13, 101.69],
  ['Luanda', -8.84, 13.23],
  ['Ho Chi Minh City', 10.8, 106.65],
  ['Copenhagen', 55.67, 12.57],
  ['Santiago', -33.4, -70.67],
  ['Accra', 5.55, -0.2],
  ['Doha', 25.28, 51.52],
]

const AMBIENT_PAIRS: Array<[number, number]> = [
  [0, 13], [14, 13], [0, 34], [0, 33], [3, 33], [16, 3], [15, 16], [25, 26],
  [25, 2], [25, 15], [25, 46], [16, 13], [13, 5], [14, 31], [13, 26], [17, 18],
  [16, 17], [6, 17], [20, 34], [4, 20], [4, 24], [4, 8], [4, 29], [4, 23],
  [20, 38], [3, 30], [24, 3], [22, 3], [22, 1], [22, 33], [1, 15], [2, 27],
  [1, 7], [7, 23], [7, 12], [7, 45], [12, 50], [11, 10], [10, 42], [11, 7],
  [8, 9], [8, 35], [8, 45], [10, 8], [5, 9], [5, 42], [5, 35], [5, 43],
  [43, 13], [35, 13], [27, 43], [29, 19], [19, 9], [21, 30], [30, 17], [21, 20],
  [39, 20], [39, 9], [8, 11], [10, 45], [8, 12], [9, 39], [5, 11], [7, 29],
  [5, 27], [7, 45], [45, 11], [50, 42], [7, 11], [15, 32], [34, 41], [41, 14],
  [34, 30], [31, 48], [2, 26], [17, 28], [13, 2], [13, 40], [33, 28], [24, 23],
  [6, 48], [25, 48], [21, 24], [29, 51], [49, 4], [47, 1], [52, 17],
]

// ==================== Geometry Builder ====================
function buildAtlasScene() {
  const { sin, cos, PI, hypot, pow, abs, max, min } = Math
  const TAU = 2 * PI
  const C: Vec3 = [0, 0, 0]
  const Y: Vec3 = [0, 1, 0]
  const rad = PI / 180

  const add = (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
  const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
  const mul = (a: Vec3, f: number): Vec3 => [a[0] * f, a[1] * f, a[2] * f]
  const dot = (a: Vec3, b: Vec3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
  const cross = (a: Vec3, b: Vec3): Vec3 => [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ]
  const unit = (a: Vec3): Vec3 => mul(a, 1 / (hypot(a[0], a[1], a[2]) || 1))
  const mix3 = (a: Vec3, b: Vec3, t: number): Vec3 => add(a, mul(sub(b, a), t))
  const mix2 = (a: Vec2, b: Vec2, t: number): Vec2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
  const clamp = (x: number, l = 0, h = 1): number => min(h, max(l, x))
  const seq = <T>(n: number, fn: (t: number, i: number) => T): T[] =>
    Array.from({ length: n }, (_, i) => fn(i / n, i))
  const polar = (a: number, r: number, y = 0): Vec3 => [r * cos(a), y, r * sin(a)]
  const rgb = (h: string): Vec3 => [
    parseInt(h.slice(0, 2), 16) / 255,
    parseInt(h.slice(2, 4), 16) / 255,
    parseInt(h.slice(4, 6), 16) / 255,
  ]

  let seed = 87243
  const rand = (): number => ((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296)

  const mats: MatDef[] = []
  const parts: PartDef[] = []
  const mat = (name: string, h: string, lit = 0, metal = 0.6, rough = 0.25, type = 0): MatDef => {
    const m: MatDef = { name, c: rgb(h), lit, metal, rough, type, id: mats.length }
    mats.push(m)
    return m
  }

  let part!: PartDef
  function group(name: string, o: Vec3 = C, id = -1, kind = 0) {
    part = { name, o, id, kind, blocks: [], map: new Map() }
    parts.push(part)
    return part
  }

  function vert(b: PartBlock, p: Vec3, n: Vec3) {
    const key = [...p, ...n].map((x) => Math.round(x * 1e5)).join(',')
    let i = b.map.get(key)
    if (i === undefined) {
      i = b.p.length / 3
      b.p.push(p[0], p[1], p[2])
      b.n.push(n[0], n[1], n[2])
      b.map.set(key, i)
    }
    b.ind.push(i)
  }

  function tri(m: MatDef, a: Vec3, b: Vec3, c: Vec3, na?: Vec3, nb?: Vec3, nc?: Vec3) {
    let s = part.map.get(m)
    if (!s) {
      s = { m, p: [], n: [], ind: [], map: new Map() }
      part.map.set(m, s)
      part.blocks.push(s)
    }
    if (!na || !nb || !nc) {
      na = nb = nc = unit(cross(sub(b, a), sub(c, a)))
    }
    vert(s, a, na)
    vert(s, b, nb)
    vert(s, c, nc)
  }

  function quad(m: MatDef, a: Vec3, b: Vec3, c: Vec3, d: Vec3, na: Vec3, nb: Vec3, nc: Vec3, nd: Vec3) {
    tri(m, a, b, c, na, nb, nc)
    tri(m, c, d, a, nc, nd, na)
  }

  function tube(path: Vec3[], r: number, m: MatDef, n = 6, closed = false) {
    const frames: Array<Array<[Vec3, Vec3]>> = []
    let prev: Vec3 | undefined
    for (let i = 0; i < path.length; i++) {
      const next = path[i + 1] || (closed ? path[0] : path[i])
      const back = path[i - 1] || (closed ? path[path.length - 1] : path[0])
      const t = unit(sub(next, back))
      const v = unit(cross(t, prev || (abs(t[1]) > 0.99 ? [1, 0, 0] : Y)))
      const u = unit(cross(v, t))
      prev = u
      frames.push(
        seq(n, (f) => {
          const N = add(mul(u, cos(TAU * f)), mul(v, sin(TAU * f)))
          return [add(path[i], mul(N, r)), N]
        })
      )
    }
    for (let i = 0; i < path.length - (closed ? 0 : 1); i++) {
      for (let k = 0; k < n; k++) {
        const u = frames[i]
        const v = frames[(i + 1) % frames.length]
        const l = (k + 1) % n
        const [a, A] = u[k]
        const [b, B] = u[l]
        const [c, H] = v[l]
        const [d, D] = v[k]
        quad(m, a, b, c, d, A, B, H, D)
      }
    }
  }

  function sphere(p: Vec3, r: number, m: MatDef, n = 12) {
    const point = (i: number, j: number): Vec3 => {
      const a = PI * (i / n - 0.5)
      return polar((j * PI) / n, cos(a), sin(a))
    }
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < 2 * n; j++) {
        const a = point(i, j)
        const b = point(i + 1, j)
        const c = point(i + 1, j + 1)
        const d = point(i, j + 1)
        const P = (u: Vec3) => add(p, mul(u, r))
        if (i < n - 1) tri(m, P(a), P(b), P(c), a, b, c)
        if (i > 0) tri(m, P(c), P(d), P(a), c, d, a)
      }
    }
  }

  function logo(i: number, m: MatDef) {
    const y = 0.01
    const P = ([x, z]: Vec2): Vec3 => [x, y, z]
    const line = (q: Vec2[], w = 0.034, loop = false, tone = m) => tube(q.map(P), w, tone, 9, loop)
    const poly = (q: Vec2[], tone = m) => {
      const p = q.map(P)
      for (let k = 1; k < p.length - 1; k++) tri(tone, p[0], p[k + 1], p[k])
    }
    const curve = (a: Vec2, b: Vec2, c: Vec2, d: Vec2, N = 12): Vec2[] =>
      seq(N, (t) => mix2(mix2(mix2(a, b, t), mix2(b, c, t), t), mix2(mix2(b, c, t), mix2(c, d, t), t), t))

    if (i === 3) {
      for (let k = 0; k < 13; k++) {
        const a = (k * TAU) / 13 + 0.1
        const b = [0.49, 0.39, 0.47, 0.45, 0.48][k % 5]
        const u = (r: number, w: number): Vec2 => [r * cos(a) + w * sin(a), r * sin(a) - w * cos(a)]
        poly([u(-0.016, 0.024), u(b - 0.016, 0.052), u(b, 0.015), u(b - 0.01, -0.044), u(0.04, -0.024)])
      }
    } else if (i === 4) {
      for (let j = 0; j < 6; j++) {
        const a = (PI * j) / 3
        const turn = ([x, z]: Vec2): Vec2 => [x * cos(a) - z * sin(a), z * cos(a) + x * sin(a)]
        const pts: Vec2[] = [
          [-0.171, 0.099],
          ...seq(25, (t): Vec2 => {
            const ang = PI + t * 3.01
            return [0.042 + 0.213 * cos(ang), -0.212 + 0.213 * sin(ang)]
          }),
        ]
        line(pts.map(turn), 0.035)
      }
    } else if (i === 2) {
      for (let j = 0; j < 4; j++) {
        const a = (j * PI) / 2
        const turn = ([x, z]: Vec2): Vec2 => [x * cos(a) - z * sin(a), z * cos(a) + x * sin(a)]
        poly(
          [[0, 0], ...curve([0, -0.51], [0.047, -0.191], [0.191, -0.047], [0.51, 0], 20).map(turn), turn([0.51, 0])],
          m
        )
      }
    } else if (i === 1) {
      line(
        seq(160, (t): Vec2 => {
          const a = t * TAU
          return [0.481 * sin(a), -0.276 * sin(2 * a) + 0.055 * pow(abs(sin(a)), 4)]
        }),
        0.057,
        true
      )
    } else if (i === 5) {
      line(seq(60, (t): Vec2 => [0.368 * cos(-0.38 + 4.34 * t), 0.368 * sin(-0.38 + 4.34 * t)]), 0.039)
      poly([[-0.492, 0.445], [-0.373, 0.445], [0.492, -0.445], [0.373, -0.445]])
    } else {
      const body: Vec2[] = [
        ...curve([-0.545, -0.137], [-0.586, -0.361], [-0.338, -0.38], [-0.148, -0.22]),
        ...curve([-0.148, -0.22], [0.027, -0.102], [0.191, 0.138], [0.353, -0.013]),
        ...curve([0.353, -0.013], [0.347, 0.236], [0.16, 0.369], [-0.069, 0.34]),
        ...curve([-0.069, 0.34], [-0.327, 0.296], [-0.52, 0.091], [-0.545, -0.137]),
      ]
      const fill = (q: Vec2[], center: Vec2) => {
        for (let k = 0; k < q.length; k++) poly([center, q[k], q[(k + 1) % q.length]])
      }
      fill(body, [-0.18, 0.125])
      fill(
        [
          ...curve([0.165, 0.048], [0.321, 0.014], [0.3, -0.161], [0.226, -0.213]),
          ...curve([0.226, -0.213], [0.192, -0.25], [0.155, -0.294], [0.177, -0.387]),
          ...curve([0.177, -0.387], [0.312, -0.376], [0.393, -0.328], [0.414, -0.22]),
          ...curve([0.414, -0.22], [0.475, -0.276], [0.546, -0.271], [0.602, -0.232]),
          ...curve([0.602, -0.232], [0.578, -0.091], [0.499, -0.067], [0.434, -0.062]),
          ...curve([0.434, -0.062], [0.409, 0.051], [0.29, 0.231], [0.093, 0.288]),
        ],
        [0.337, -0.09]
      )
      poly([[-0.037, 0.02], [-0.125, -0.281], [0.144, -0.017]])
      const eye = mat('Whale details', '10203a', 0.13)
      sphere([-0.334, y + 0.01, -0.07], 0.037, eye, 7)
      tube(curve([-0.52, -0.151], [-0.383, -0.389], [-0.133, 0.198], [0.167, 0.199], 25).map(([x, z]) => [x, y + 0.009, z]), 0.021, eye)
      tube(curve([-0.34, -0.26], [-0.23, -0.23], [-0.14, 0.004], [0.011, 0.117], 16).map(([x, z]) => [x, y + 0.007, z]), 0.011, eye)
    }
  }

  const earth = (lat: number, lon: number): Vec3 => [
    sin(lon * rad) * cos(lat * rad),
    sin(lat * rad),
    cos(lon * rad) * cos(lat * rad),
  ]

  const place = CITIES.map(([, lat, lon]) => earth(lat, lon))
  const geo = atob(ATLAS_GEO_B64)
  const dots: number[] = []
  const stars: number[] = []
  const lines: number[] = []
  const idx: number[] = []

  for (let i = 0; i < geo.length; i += 3) {
    const v = geo.charCodeAt(i) + 256 * geo.charCodeAt(i + 1) + 65536 * geo.charCodeAt(i + 2)
    const a = (v >> 10) & 511
    const b = v & 1023
    const dep = (v >> 19) / 31
    const lat = (a * 180) / 354 - 90
    const lon = ((b + 0.5 * (a % 2)) * 360) / Math.floor(613 * cos(lat * rad)) - 180
    const p = earth(lat, lon)
    dots.push(p[0], p[1], p[2], dep, rand(), 0, -1)
  }

  function addRoute(from: number, to: number, h: number, id: number) {
    const p = place[from]
    const q = place[to]
    const a = Math.acos(clamp(dot(p, q), -1, 1))
    const d = unit(cross(p, q))
    const phase = rand()
    const main = id >= 0
    const arc = (t: number): Vec3 => {
      let w = add(mul(p, sin((1 - t) * a) / sin(a)), mul(q, sin(t * a) / sin(a)))
      const bend = main ? [-0.043, 0.092, 0.123, -0.155, -0.136, -0.071][id] : 0.026
      w = unit(add(w, mul(d, bend * sin(t * PI))))
      return mul(w, 1.004 + h * pow(max(0, sin(PI * t)), 0.94))
    }
    const steps = main ? 144 : 68
    const start = lines.length / 13
    const col: Vec3 = main ? rgb(PALETTE[id]) : mix3([0.12, 0.43, 1], [0.44, 0.84, 1], rand())
    for (let i = 0; i <= steps; i++) {
      const f = i / steps
      const b = arc(f)
      const t = unit(sub(arc(min(1, f + 0.001)), arc(max(0, f - 0.001))))
      for (const side of [-1, 1]) {
        lines.push(b[0], b[1], b[2], t[0], t[1], t[2], f, side, id, phase, col[0], col[1], col[2])
      }
      const k = start + i * 2
      if (i) idx.push(k - 2, k - 1, k, k, k - 1, k + 1)
    }
  }

  for (const [x, y] of AMBIENT_PAIRS) {
    addRoute(x, y, 0.035 + 0.1 * hypot(...sub(place[x], place[y])) + rand() * 0.086, -1)
  }
  for (let i = 0; i < 6; i++) {
    addRoute(6, i, [0.205, 0.36, 0.34, 0.248, 0.424, 0.465][i], i)
  }
  for (let i = 0; i < place.length; i++) {
    dots.push(place[i][0], place[i][1], place[i][2], rand(), rand(), 1, i)
  }
  for (let i = 0; i < 1900; i++) {
    stars.push((rand() - 0.5) * 6.7, (rand() - 0.5) * 3.9, rand(), rand())
  }

  const townLights: number[] = []
  for (let i = 0; i < place.length; i++) {
    const p = place[i]
    const e = unit(cross(p, Y))
    const v = unit(cross(e, p))
    const range = i % 4 === 1 ? 0.044 : 0.065
    for (let j = 0; j < 150; j++) {
      const r = range * rand() ** 1.7
      const t = rand() * TAU
      const q = unit(add(p, add(mul(e, r * cos(t)), mul(v, r * 0.57 * sin(t)))))
      townLights.push(q[0], q[1], q[2], rand(), rand(), j < 4 ? 1 : 0)
    }
  }

  const badge = mat('Ice white', 'e7f7ff', 1.1)
  for (let i = 0; i < 6; i++) {
    group(NAMES[i], C, i)
    logo(i, badge)
  }

  const logos: number[] = []
  const logoIndices: number[] = []
  for (const g of parts) {
    for (const b of g.blocks) {
      const k = logos.length / 5
      for (let j = 0; j < b.p.length; j += 3) {
        logos.push(b.p[j], -b.p[j + 2], b.p[j + 1], g.id, b.m === badge ? 1 : 0)
      }
      for (const index of b.ind) logoIndices.push(k + index)
    }
  }

  const logoBgs: number[] = []
  for (let i = 0; i < 6; i++) {
    logoBgs.push(place[i][0], place[i][1], place[i][2], i)
  }

  return { place, dots, stars, lines, idx, townLights, logos, logoIndices, logoBgs }
}

// ==================== Reactive UI State ====================
const rootRef = ref<HTMLElement | null>(null)
const canvasRef = ref<HTMLCanvasElement | null>(null)
const relaySatRef = ref<InstanceType<typeof RelaySatellite3D> | null>(null)
const beaconElRefs = new Map<string, HTMLElement>()
const webglFailed = ref(false)

const HORIZON_BEACONS = computed<ReadonlyArray<{ id: string; name: string; cityIdx: number; accent: string }>>(() => [
  { id: 'dubai', name: t('homeV2.atlas.cities.dubai'), cityIdx: 3, accent: '#5eead4' },
  { id: 'delhi', name: t('homeV2.atlas.cities.delhi'), cityIdx: 17, accent: '#5eead4' },
  { id: 'hanoi', name: t('homeV2.atlas.cities.hanoi'), cityIdx: 6, accent: '#ffcf6e' },
  { id: 'tokyo', name: t('homeV2.atlas.cities.tokyo'), cityIdx: 13, accent: '#5eead4' },
])

function setBeaconEl(id: string, el: unknown) {
  if (el instanceof HTMLElement) beaconElRefs.set(id, el)
  else beaconElRefs.delete(id)
}

const selectedId = ref(-1)
const paused = ref(false)
const orbitEnabled = ref(true)
const ambientEnabled = ref(true)
const showLogos = ref(true)

const routeLabel = computed(() =>
  selectedId.value === -1
    ? t('homeV2.atlas.defaultOrigin')
    : `${t('homeV2.atlas.defaultOrigin')} → ${getProviderCity(selectedId.value)}`
)
const captionLabel = computed(() =>
  selectedId.value === -1 ? t('homeV2.atlas.sixRoutes') : NAMES[selectedId.value]
)

// ==================== WebGL Engine State ====================
let gl: WebGL2RenderingContext | null = null
let scene: ReturnType<typeof buildAtlasScene> | null = null
let programs: WebGLProgram[] = []
let buffers: GLBufferBundle[] = []
let curProgram: WebGLProgram | null = null

let pBg: WebGLProgram | null = null
let pStar: WebGLProgram | null = null
let pTerrain: WebGLProgram | null = null
let pLine: WebGLProgram | null = null
let pTown: WebGLProgram | null = null
let pInsignia: WebGLProgram | null = null
let pTower: WebGLProgram | null = null

let starBuf: GLBufferBundle | null = null
let dotBuf: GLBufferBundle | null = null
let townBuf: GLBufferBundle | null = null
let lineBuf: GLBufferBundle | null = null
let sigBuf: GLBufferBundle | null = null
let logoBuf: GLBufferBundle | null = null
let placeFlat: Float32Array | null = null

let W = 1280
let H = 720
let cssW = 1280
let cssH = 720
let pixel = 1
let scale = 300
let centerX = 640
let centerY = 360
let az = 0
let el = 0
let zoom = 1
let clock = 0
let target: [number, number] | null = null
let dirty = true
let then = 0
let lastDraw = 0
let inView = true
let alive = true
let rafId: number | null = null
let resizeObserver: ResizeObserver | null = null
let intersectionObserver: IntersectionObserver | null = null
const drag = new Map<number, Vec2>()
let travel = 0

function unit3(a: Vec3): Vec3 {
  const len = Math.hypot(a[0], a[1], a[2]) || 1
  return [a[0] / len, a[1] / len, a[2] / len]
}
function rotY([x, y, z]: Vec3, a: number): Vec3 {
  return [x * Math.cos(a) + z * Math.sin(a), y, -x * Math.sin(a) + z * Math.cos(a)]
}
function clamp(x: number, l = 0, h = 1): number {
  return Math.min(h, Math.max(l, x))
}
function dragSpan(): number {
  const vals = Array.from(drag.values())
  if (vals.length < 2) return 1
  return Math.max(1, Math.hypot(vals[0][0] - vals[1][0], vals[0][1] - vals[1][1]))
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0 || 1), 0, 1)
  return t * t * (3 - 2 * t)
}

function getEffectiveScroll(): number {
  return props.scrollyMode ? clamp(props.scrollProgress, 0, 6.6) : 0
}

function getEffectiveAzEl() {
  const sp = getEffectiveScroll()
  const s1 = smoothstep(0, 1, clamp(sp, 0, 1))
  // Map cache band (sp in [1, 3.4]) -> local progress cp in [0, 1]
  const cp = clamp((sp - 1) / 2.4, 0, 1)
  // 0.00 -> 0.26: glide globe cleanly to right side; 0.26 -> 0.42: hold SOLID & large!
  // 0.42 -> 0.60: dissolve smoothly as the already-separating 7 glass layers fade in
  const s2 = smoothstep(0, 0.26, cp)
  const s3 = smoothstep(0.42, 0.6, cp)
  // Stage 4 (sp in [3.85, 4.45]): fold glass layers away & reassemble into a complete centered globe
  // Hold full intact globe through [4.45, 4.95], THEN zoom into horizon in Stage 5!
  const s4 = props.scrollyMode ? smoothstep(3.85, 4.45, sp) : 0
  // Stage 5 (sp in [4.95, 5.75]): zoom & tilt complete globe into panoramic #network horizon
  const s5 = props.scrollyMode ? smoothstep(4.95, 5.75, sp) : 0
  const globeAlpha = props.scrollyMode ? 1 - s3 + s3 * s4 : 1
  const cacheAzOff = -s1 * (Math.PI * 2 + 0.25) - s2 * 1.15 - smoothstep(0.28, 0.6, cp) * 2.2
  const wholeAzOff = -Math.PI * 4 - 0.14
  const horizonAzOff = -Math.PI * 4 - 0.22
  const cacheElOff = -s1 * 0.34 + s2 * 0.28
  const wholeElOff = -0.22
  const horizonElOff = -0.62
  const azAfter3 = cacheAzOff + (wholeAzOff - cacheAzOff) * s4
  const elAfter3 = cacheElOff + (wholeElOff - cacheElOff) * s4
  return {
    az: az + azAfter3 + (horizonAzOff - azAfter3) * s5,
    el: el + elAfter3 + (horizonElOff - elAfter3) * s5,
    ease: s1,
    cacheArrive: s2,
    dissolve: s3,
    reassemble: s4,
    horizon: s5,
    globeAlpha,
  }
}

function getBaseScale(effAz: number, s1: number, s2: number, s3: number, s4: number, s5: number) {
  const fit = Math.min(W / 2.95, H / (2.66 + 0.41 * (1 - Math.cos(effAz)) * 0.5)) * zoom
  if (!props.scrollyMode) return fit
  const rollDip = 1 - 0.1 * Math.sin(s1 * Math.PI)
  const satZoom = 1 - s1 * (cssW >= 1024 ? 0.12 : 0.24)
  const stage12Scale = fit * rollDip * satZoom
  // Stage 2: generous heroic globe size on right side before dissolving into 7 glass layers
  const dockScale = fit * (cssW >= 1024 ? 0.78 : 0.62)
  const docked = stage12Scale + (dockScale - stage12Scale) * s2
  const stage3Scale = docked * (1 - s3 * 0.68)
  if (s4 <= 0) return stage3Scale
  // Stage 4: complete intact sphere at center before zooming into horizon
  const wholeScale = fit * (cssW >= 1024 ? 0.94 : 0.8)
  const stage4Scale = stage3Scale + (wholeScale - stage3Scale) * s4
  if (s5 <= 0) return stage4Scale
  // Stage 5: expand complete sphere into sweeping planetary horizon
  const horizonScale = Math.max(W * 0.64, H * 0.92)
  return stage4Scale + (horizonScale - stage4Scale) * s5
}

function updateFraming() {
  const { ease: s1, cacheArrive: s2, dissolve: s3, reassemble: s4, horizon: s5 } = getEffectiveAzEl()
  let x12: number
  let y12: number
  if (cssW >= 1024) {
    const heroOffX = cssW >= 1680 ? 0.145 : cssW >= 1360 ? 0.17 : 0.19
    const routingOffX = cssW >= 1680 ? -0.19 : cssW >= 1360 ? -0.21 : -0.22
    const offsetX = props.scrollyMode ? heroOffX + (routingOffX - heroOffX) * s1 : heroOffX
    x12 = W * (0.5 + offsetX)
    y12 = H * (0.525 - (props.scrollyMode ? s1 * 0.015 : 0))
  } else {
    x12 = W * 0.5
    y12 = H * (0.54 + (props.scrollyMode ? s1 * 0.14 : 0))
  }
  if (!props.scrollyMode || s2 <= 0) {
    centerX = x12
    centerY = y12
    return
  }
  // Seat globe bottom rim right onto the top surface of Cache 01 (27.4% from bottom at desktop)
  const cacheX = W * (cssW >= 1024 ? 0.64 : 0.5)
  const cacheY = H * (cssW >= 1024 ? 0.51 : 0.47) - H * 0.08 * s3
  const c3x = x12 + (cacheX - x12) * s2
  const c3y = y12 + (cacheY - y12) * s2
  if (s4 <= 0) {
    centerX = c3x
    centerY = c3y
    return
  }
  // Stage 4: center the reassembled full sphere cleanly in the viewport
  const wX = W * 0.5
  const wY = H * 0.5
  const c4x = c3x + (wX - c3x) * s4
  const c4y = c3y + (wY - c3y) * s4
  if (s5 <= 0) {
    centerX = c4x
    centerY = c4y
    return
  }
  // Stage 5: drop center & zoom up into full-width horizon curve
  const horizonScale = Math.max(W * 0.64, H * 0.92)
  const hX = W * 0.5
  const hY = H * (cssW >= 1024 ? 0.72 : 0.66) - horizonScale
  centerX = c4x + (hX - c4x) * s5
  centerY = c4y + (hY - c4y) * s5
}

function projectPoint(pos: Vec3, effAz: number, effEl: number, horizon = 0) {
  const [a, b, c] = rotY(pos, effAz - 1.47)
  const t = effEl + 0.348
  const z = b * Math.sin(t) + c * Math.cos(t)
  const j = b * Math.cos(t) - c * Math.sin(t)
  const rzAng = -0.162 * (1 - horizon)
  const u = a * Math.cos(rzAng) - j * Math.sin(rzAng)
  const v = a * Math.sin(rzAng) + j * Math.cos(rzAng)
  // Match pTerrain vertex shader radius (1.006) so beams hit the exact pixel center of each hub dot
  const rMul = 1.006
  return {
    x: (centerX + u * rMul * scale) / pixel,
    y: (H - centerY - v * rMul * scale) / pixel,
    z,
    nx: u,
    ny: v,
    nz: z,
  }
}

function aim(a: number, b: number) {
  const x = Math.atan2(Math.sin(a - az), Math.cos(a - az))
  target = [az + x, b]
}

function applySelection(next: number) {
  selectedId.value = next
  zoom = 1
  if (next >= 0 && scene) {
    const p6 = scene.place[6]
    const pn = scene.place[next]
    const q = unit3([p6[0] + pn[0], p6[1] + pn[1], p6[2] + pn[2]])
    aim(1.47 - Math.atan2(q[0], q[2]), Math.asin(q[1]) - 0.348 + (next === 5 ? 0.28 : 0))
    orbitEnabled.value = false
  } else {
    aim(0, 0)
    orbitEnabled.value = !paused.value
  }
  dirty = true
}

function chooseProvider(i: number) {
  const next = selectedId.value === i && i !== -1 ? -1 : i
  applySelection(next)
  emit('update:selectedRoute', next)
}

watch(
  () => [props.scrollProgress, props.activePool, props.poolFault, props.scrollyMode],
  () => {
    dirty = true
  }
)

watch(
  () => props.selectedRoute,
  (val) => {
    const normalized = val >= 0 && val < 6 ? val : -1
    if (normalized !== selectedId.value) {
      applySelection(normalized)
    }
  }
)

function togglePlay() {
  paused.value = !paused.value
  dirty = true
}

function toggleOrbit() {
  if (paused.value && !orbitEnabled.value) {
    paused.value = false
  }
  orbitEnabled.value = !orbitEnabled.value
  dirty = true
}

function toggleAmbient() {
  ambientEnabled.value = !ambientEnabled.value
  dirty = true
}

function toggleLogos() {
  showLogos.value = !showLogos.value
  dirty = true
}

function zoomBy(k: number) {
  zoom = clamp(zoom * k, 0.58, 2.65)
  dirty = true
}

function resetView() {
  zoom = 1
  applySelection(-1)
  emit('update:selectedRoute', -1)
}

function hitTest(localX: number, localY: number): number {
  if (!showLogos.value || !scene) return -1
  const domCenterY = H - centerY
  for (let i = 0; i < 6; i++) {
    if (selectedId.value >= 0 && selectedId.value !== i) continue
    const [a, b, c] = rotY(scene.place[i], az - 1.47)
    const t = el + 0.348
    const z = b * Math.sin(t) + c * Math.cos(t)
    const j = b * Math.cos(t) - c * Math.sin(t)
    const u = a * Math.cos(-0.162) - j * Math.sin(-0.162)
    const v = a * Math.sin(-0.162) + j * Math.cos(-0.162)
    if (
      z > 0.025 &&
      Math.hypot(localX * pixel - centerX - u * scale, localY * pixel - domCenterY + (v + 0.125) * scale) <
        Math.max(13 * pixel, 0.082 * scale)
    ) {
      return i
    }
  }
  return -1
}

function compileShader(context: WebGL2RenderingContext, vSrc: string, fSrc: string): WebGLProgram {
  const pr = context.createProgram()
  if (!pr) throw new Error('Unable to create WebGL program')
  const createdShaders: WebGLShader[] = []
  for (const [type, source] of [
    [context.VERTEX_SHADER, vSrc],
    [context.FRAGMENT_SHADER, fSrc],
  ] as const) {
    const sh = context.createShader(type)
    if (!sh) throw new Error('Unable to create WebGL shader')
    context.shaderSource(sh, '#version 300 es\nprecision highp float;\n' + source)
    context.compileShader(sh)
    if (!context.getShaderParameter(sh, context.COMPILE_STATUS)) {
      const log = context.getShaderInfoLog(sh) || 'Shader compile error'
      context.deleteShader(sh)
      throw new Error(log)
    }
    context.attachShader(pr, sh)
    createdShaders.push(sh)
  }
  context.linkProgram(pr)
  for (const sh of createdShaders) {
    context.detachShader(pr, sh)
    context.deleteShader(sh)
  }
  if (!context.getProgramParameter(pr, context.LINK_STATUS)) {
    const log = context.getProgramInfoLog(pr) || 'Program link error'
    context.deleteProgram(pr)
    throw new Error(log)
  }
  programs.push(pr)
  return pr
}

function initBuffers(
  context: WebGL2RenderingContext,
  data: number[],
  attrs: number[],
  ind?: number[]
): GLBufferBundle {
  const vao = context.createVertexArray()
  const vbo = context.createBuffer()
  if (!vao || !vbo) throw new Error('Unable to create WebGL buffer')
  context.bindVertexArray(vao)
  context.bindBuffer(context.ARRAY_BUFFER, vbo)
  context.bufferData(context.ARRAY_BUFFER, new Float32Array(data), context.STATIC_DRAW)
  const stride = attrs.reduce((a, b) => a + b, 0) * 4
  let offset = 0
  attrs.forEach((k, i) => {
    context.enableVertexAttribArray(i)
    context.vertexAttribPointer(i, k, context.FLOAT, false, stride, offset)
    offset += k * 4
  })
  let ebo: WebGLBuffer | null = null
  if (ind) {
    ebo = context.createBuffer()
    if (!ebo) throw new Error('Unable to create index buffer')
    context.bindBuffer(context.ELEMENT_ARRAY_BUFFER, ebo)
    context.bufferData(context.ELEMENT_ARRAY_BUFFER, new Uint32Array(ind), context.STATIC_DRAW)
  }
  context.bindVertexArray(null)
  const bundle = { vao, vbo, ebo }
  buffers.push(bundle)
  return bundle
}

function useProg(p: WebGLProgram) {
  if (!gl) return
  gl.useProgram(p)
  curProgram = p
}

function u1f(name: string, val: number) {
  if (!gl || !curProgram) return
  gl.uniform1f(gl.getUniformLocation(curProgram, name), val)
}

function u2f(name: string, x: number, y: number) {
  if (!gl || !curProgram) return
  gl.uniform2f(gl.getUniformLocation(curProgram, name), x, y)
}

function applyCam(p: WebGLProgram) {
  const { az: effAz, el: effEl, globeAlpha, horizon } = getEffectiveAzEl()
  useProg(p)
  u2f('res', W, H)
  u2f('center', centerX, centerY)
  u1f('scale', scale)
  u1f('time', clock)
  u1f('az', effAz)
  u1f('el', effEl)
  u1f('choice', selectedId.value)
  u1f('spin', 0)
  u1f('ambient', ambientEnabled.value ? 1 : 0)
  u1f('globeAlpha', globeAlpha)
  u1f('horizon', horizon)
}

function updateHorizonBeacons(effAz: number, effEl: number, s4: number) {
  if (!scene) return
  const fade = smoothstep(0.55, 0.95, s4)
  for (const b of HORIZON_BEACONS.value) {
    const elNode = beaconElRefs.get(b.id)
    if (!elNode) continue
    if (fade <= 0.01) {
      elNode.style.opacity = '0'
      continue
    }
    const p = projectPoint(scene.place[b.cityIdx], effAz, effEl, s4)
    const visible = p.z > 0.12 && p.x > 36 && p.x < cssW - 36 && p.y > cssH * 0.34 && p.y < cssH * 0.82
    elNode.style.opacity = visible ? fade.toFixed(3) : '0'
    elNode.style.transform = `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, 0) translate(-50%, -8px)`
  }
}

const RELAY_HUBS: ReadonlyArray<{
  id: 'hanoi' | 'delhi' | 'manila' | 'tokyo'
  cityKey: 'hanoi' | 'delhi' | 'manila' | 'tokyo'
  cityIdx: number
}> = [
  { id: 'hanoi', cityKey: 'hanoi', cityIdx: 6 },
  { id: 'delhi', cityKey: 'delhi', cityIdx: 17 },
  { id: 'manila', cityKey: 'manila', cityIdx: 26 },
  { id: 'tokyo', cityKey: 'tokyo', cityIdx: 13 },
]

function updateSatelliteTargets(
  dt: number,
  effAz: number,
  effEl: number,
  s1: number,
  s2: number
) {
  if (!scene || !relaySatRef.value) return
  const targets = RELAY_HUBS.map((h) => {
    const p = projectPoint(scene!.place[h.cityIdx], effAz, effEl)
    return {
      id: h.id,
      name: t(`homeV2.atlas.cities.${h.cityKey}`),
      x: p.x,
      y: p.y,
      z: p.z,
      nx: p.nx,
      ny: p.ny,
      nz: p.nz,
    }
  })
  // Smoothly retract satellite & beams early as globe heads toward the glass base plate
  const satPresence = s1 * (1 - smoothstep(0, 0.45, s2))
  relaySatRef.value.update({
    width: cssW,
    height: cssH,
    globeCenterX: centerX / pixel,
    globeCenterY: (H - centerY) / pixel,
    globeRadius: scale / pixel,
    targets,
    progress: satPresence,
    dt,
    paused: paused.value,
    activePool: props.activePool,
    poolFault: props.poolFault,
  })
}

function renderFrame(dt = 0.016) {
  const cv = canvasRef.value
  if (!gl || !cv || !scene || !pBg || !pStar || !pTerrain || !pTown || !pLine || !pInsignia || !pTower) return
  if (!starBuf || !dotBuf || !townBuf || !lineBuf || !sigBuf || !logoBuf || !placeFlat) return

  W = cv.width
  H = cv.height
  if (W <= 0 || H <= 0) return

  const {
    az: effAz,
    el: effEl,
    ease: s1,
    cacheArrive: s2,
    dissolve: s3,
    reassemble: s4,
    horizon: s5,
    globeAlpha,
  } = getEffectiveAzEl()
  scale = getBaseScale(effAz, s1, s2, s3, s4, s5)
  updateFraming()

  gl.viewport(0, 0, W, H)
  gl.clearColor(0.004, 0.016, 0.098, 1)
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
  gl.disable(gl.BLEND)
  gl.enable(gl.DEPTH_TEST)

  applyCam(pBg)
  gl.drawArrays(gl.TRIANGLES, 0, 3)

  gl.depthMask(false)
  gl.enable(gl.BLEND)
  gl.blendFunc(gl.ONE, gl.ONE)

  applyCam(pStar)
  gl.bindVertexArray(starBuf.vao)
  gl.drawArrays(gl.POINTS, 0, scene.stars.length / 4)

  if (globeAlpha > 0.01) {
    applyCam(pTerrain)
    gl.bindVertexArray(dotBuf.vao)
    gl.drawArrays(gl.POINTS, 0, scene.dots.length / 7)

    applyCam(pTown)
    gl.bindVertexArray(townBuf.vao)
    gl.drawArrays(gl.POINTS, 0, scene.townLights.length / 6)

    applyCam(pLine)
    gl.bindVertexArray(lineBuf.vao)
    gl.drawElements(gl.TRIANGLES, scene.idx.length, gl.UNSIGNED_INT, 0)
  }

  // Scrollytelling 3D OmniAPI-Relay.glb satellite beaming onto Asia-Pacific hubs
  if (props.scrollyMode) {
    updateSatelliteTargets(dt, effAz, effEl, s1, s2)
    updateHorizonBeacons(effAz, effEl, s5)
  }

  gl.depthMask(true)
  gl.disable(gl.BLEND)

  if (showLogos.value && s1 < 0.85) {
    applyCam(pInsignia)
    gl.bindVertexArray(sigBuf.vao)
    gl.drawArrays(gl.POINTS, 0, 6)

    applyCam(pTower)
    if (curProgram) {
      gl.uniform3fv(gl.getUniformLocation(curProgram, 'place[0]'), placeFlat)
    }
    gl.bindVertexArray(logoBuf.vao)
    gl.drawElements(gl.TRIANGLES, scene.logoIndices.length, gl.UNSIGNED_INT, 0)
  }

  gl.bindVertexArray(null)
}

function resizeCanvas() {
  const cv = canvasRef.value
  const root = rootRef.value
  if (!cv || !root) return
  const rect = root.getBoundingClientRect()
  cssW = Math.max(1, Math.round(rect.width))
  cssH = Math.max(1, Math.round(rect.height))
  pixel = Math.min(window.devicePixelRatio || 1, 2.3, Math.sqrt(3750000 / (cssW * cssH)))
  cv.width = Math.max(1, Math.round(cssW * pixel))
  cv.height = Math.max(1, Math.round(cssH * pixel))
  W = cv.width
  H = cv.height
  updateFraming()
  dirty = true
}

function disposeGL() {
  if (gl) {
    for (const b of buffers) {
      gl.deleteBuffer(b.vbo)
      if (b.ebo) gl.deleteBuffer(b.ebo)
      gl.deleteVertexArray(b.vao)
    }
    for (const p of programs) {
      gl.deleteProgram(p)
    }
  }
  buffers = []
  programs = []
  pBg = pStar = pTerrain = pLine = pTown = pInsignia = pTower = null
  starBuf = dotBuf = townBuf = lineBuf = sigBuf = logoBuf = null
  curProgram = null
}

function initGL(): boolean {
  const cv = canvasRef.value
  if (!cv) return false
  const context = cv.getContext('webgl2', {
    alpha: false,
    antialias: true,
    preserveDrawingBuffer: true,
  })
  if (!context) {
    webglFailed.value = true
    return false
  }
  gl = context

  try {
    if (!scene) scene = buildAtlasScene()
    placeFlat = new Float32Array(scene.place.slice(0, 6).flat())

    const common = `
uniform vec2 res, center;
uniform float time, az, el, scale, choice, spin, ambient, globeAlpha, horizon;
const float pi = 3.14159265;
float sat(float x){return clamp(x,0.,1.);}
float sq(float x){return x*x;}
mat3 rx(float a){float c=cos(a),s=sin(a);return mat3(1.,0.,0.,0.,c,s,0.,-s,c);}
mat3 ry(float a){float c=cos(a),s=sin(a);return mat3(c,0.,-s,0.,1.,0.,s,0.,c);}
mat3 rz(float a){float c=cos(a),s=sin(a);return mat3(c,s,0.,-s,c,0.,0.,0.,1.);}
mat3 world(){return rz(-.162*(1.-horizon))*rx(.348+el+spin*.082*sin(time*.523599))*ry(az-1.47-spin*(time*.261799388-.54*sin(time*.261799388)));}
vec4 proj(vec3 p){return vec4((2.*scale*p.xy + (2.*center - res))/res, -p.z*.56, 1.);}
float hash(vec2 p){vec3 q=fract(p.xyx*vec3(.1031,.103,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec3 lightDir=normalize(vec3(-.63,.81,.29));
`

    pBg = compileShader(
      context,
      `void main(){gl_Position=vec4(float((gl_VertexID<<1)&2)*2.-1.,float(gl_VertexID&2)*2.-1.,.999,1.);}`,
      common +
        `
out vec4 frag;
void main(){
 vec2 p=(gl_FragCoord.xy-center)/scale;
 float r=length(p),l=dot(normalize(p),lightDir.xy);
 vec3 bgSpace=vec3(.004,.007,.022);
 vec3 c=bgSpace+vec3(.005,.035,.103)*exp(-r*r*.61);
 vec3 sky=mix(vec3(.12,.07,.52),vec3(.012,.45,1.13),smoothstep(-1.,.65,l));
 float sunset=pow(sat(l),16.);
 float high=smoothstep(-.9,1.,l);
 float d=abs(r-1.);
 c+=sky*(.46+.52*high)*(.58*exp(-38.*d)+.21*exp(-8.*d)+.079*exp(-3.3*d));
 c+=vec3(.25,.62,1.)*sunset*(.36*exp(-14.*d)+.06*exp(-2.8*d));
 gl_FragDepth=.999;
 if(r<=1.){
  float z=sqrt(1.-r*r);vec3 N=vec3(p,z);gl_FragDepth=.5-.28*z;
  vec3 q=transpose(world())*N;
  vec2 angles=vec2(atan(q.x,q.z),asin(q.y))*18./pi;
  vec2 grid=abs(fract(angles+.5)-.5)/max(fwidth(angles),vec2(.00001));
  float g=1.-smoothstep(.0,.82,min(grid.x,grid.y));
  float dif=sat(dot(N,lightDir));
  c=vec3(.006,.025,.075)+vec3(.013,.065,.144)*(dif*.84+.12);
  c+=vec3(.012,.038,.089)*pow(sat(1.-z),1.9);
  c+=vec3(.056,.167,.301)*g*.46*smoothstep(.01,.25,z);
  c+=sky*(.14+.47*high)*pow(1.-z,3.);
  c+=vec3(.015,.17,.43)*sunset*exp(-10.*d);
 }
 c+=mix(vec3(.14,.24,.93),vec3(.48,.93,1.),high)*exp(-d*240.)*(.48+.64*high);
 c+=vec3(.75,.96,1.)*sunset*exp(-d*79.);
 c+=vec3(.039,.102,.19)*exp(-sq((p.x+.56)/.36)-sq((p.y-.793)/.157));
 c=mix(bgSpace,c,globeAlpha);
 c+=(hash(gl_FragCoord.xy)-.5)*.009;
 frag=vec4(c,1.);
}`
    )

    pStar = compileShader(
      context,
      common +
        `
layout(location=0) in vec4 coord;
out float lum;
void main(){
 gl_Position=vec4(coord.xy*vec2(res.y/res.x,1.)*.75,.997,1.);
 gl_PointSize=1.5+(1.1+pow(coord.z,8.)*6.)*res.y/1080.;
 lum=(.07+.48*pow(coord.w,3.))*(.66+.26*sin(time*1.0472+coord.z*114.));
}`,
      `
in float lum;out vec4 frag;
void main(){vec2 q=gl_PointCoord-.5;frag=vec4(vec3(.56,.78,1.)*lum*exp(-dot(q,q)*28.),1.);}`
    )

    pTerrain = compileShader(
      context,
      common +
        `
layout(location=0) in vec3 pos;
layout(location=1) in vec4 attr;
out vec3 c;out vec3 info;
void main(){
 vec3 p=world()*pos;
 gl_Position=proj(p*(attr.z>.5?1.006:1.002));gl_Position.z-=attr.z>.5?.15:.019;
 float z=p.z;float l=dot(p,lightDir);
 float id=attr.w;
 float pulse=sin(3.14159265*time+id);
 if(attr.z<.5){
  float edge=1.-attr.x;
  float hue=sat(.51+.6*l-.18*p.y+.11*pos.y);
  c=mix(vec3(.16,.243,.709),vec3(.144,.795,1.),hue);
  c+=vec3(.11,.21,.16)*edge;
  c*=.51+attr.y*.42+.069*sin(125.*attr.y+time*1.570796);
  c*=.64+.36*smoothstep(.0,.33,z);
  gl_PointSize=max(1.2,scale*(.00746+.00046*edge)*(.65+.36*sqrt(max(z,0.)))*mix(1.,.46,horizon));
 }else{
  bool hub=id==6.,main=id<6.;
  bool on=choice<0.||abs(id-choice)<.1||hub;
  c=hub?vec3(1.,.66,.2):main?vec3(.49,.91,1.):vec3(.23,.67,1.);
  c*=on?1.:.14;
  if(!main&&!hub)c*=ambient*(choice<0.?.72:.21);
  gl_PointSize=scale*(hub?.205:main?.124:.042)*mix(1.,.52,horizon);
 }
 c*=globeAlpha;
 info=vec3(attr.z,id,pulse);
 if(z<.002)gl_Position.x=4.;
}`,
      `
in vec3 c,info;out vec4 frag;
void main(){
 vec2 uv=gl_PointCoord-.5;float r=length(uv);
 if(info.x<.5){
  float v=1.-smoothstep(.205,.50,r);
  frag=vec4(c*v,1.);
 }else{
  float pulse=info.z*.5+.5;
  float a=1.72*exp(-r*r*310.)+.8*exp(-r*r*37.);
  if(info.y<6.5){
   a+=.84*exp(-pow(abs(r-.16)*64.,2.))+.26*exp(-pow(abs(r-.305-.056*pulse)*62.,2.));
   a+=.33*pulse*exp(-r*r*12.);
  }
  frag=vec4(c*a+vec3(.55*exp(-r*r*696.))*c.b,1.);
 }
}`
    )

    pLine = compileShader(
      context,
      common +
        `
layout(location=0) in vec3 pos;
layout(location=1) in vec3 tangent;
layout(location=2) in vec4 aux;
layout(location=3) in vec3 tone;
out vec4 info;out vec3 c;
void main(){
 vec3 p=world()*pos;vec3 dir=world()*tangent;
 vec2 across=vec2(-dir.y,dir.x)/max(length(dir.xy),.0001);
 float id=aux.z;
 float w=(id<0.?.012:.027)*mix(1.,.48,horizon);
 p.xy+=across*aux.y*w;
 gl_Position=proj(p);gl_Position.z-=.0008;
 info=aux;c=tone;
 if(id<0.)c*=ambient*.64;
 if(choice>=0.)c*=abs(id-choice)<.1?1.55:id<0.?.125:.064;
 c*=globeAlpha;
}`,
      common +
        `
in vec4 info;in vec3 c;out vec4 frag;
void main(){
 float id=info.z;
 float s=info.x,u=abs(info.y);
 bool mainArc=id>=0.;
 float speed=mainArc?5.:3.;
 float x=fract(s-time*speed/12.+info.w*2.);
 float peak=exp(-sq((x-.88)*59.));
 float tail=exp(-sq((x-.85)*6.))*(1.-smoothstep(.87,.915,x));
 float glow=exp(-u*u*5.);
 float core=exp(-u*u*(mainArc?89.:74.));
 float alpha=mainArc?.9:.18;
 vec3 value=c*(alpha*(core+.095*glow)+(peak*1.76+tail*1.05)*(1.7*core+.32*glow));
 value+=vec3(.66,.85,1.)*peak*exp(-sq(u*3.))*min(1.,c.b*2.);
 frag=vec4(value,1.);
}`
    )

    pTown = compileShader(
      context,
      common +
        `
layout(location=0) in vec3 pos;
layout(location=1) in vec3 attr;
out vec3 c;
void main(){
 vec3 p=world()*pos;
 gl_Position=proj(p*1.001);
 gl_Position.z-=.06;
 if(p.z<.02)gl_Position.x=4.;
 float a=attr.x*attr.x;
 gl_PointSize=max(2.,scale*(attr.z>.5?.071:.005+.011*a)*mix(1.,.5,horizon));
 c=mix(vec3(.22,.63,1.),vec3(.88,.92,1.),attr.y);
 c*=attr.z>.5?.091:.73*a*(.86+.18*sin(time*2.0944+attr.y*15.));
 c*=smoothstep(0.,.34,p.z)*ambient*.84*globeAlpha;
}`,
      `
in vec3 c;out vec4 frag;
void main(){vec2 q=gl_PointCoord-.5;frag=vec4(c*exp(-dot(q,q)*23.),1.);}`
    )

    pTower = compileShader(
      context,
      common +
        `
layout(location=0) in vec3 pos;
layout(location=1) in vec2 data;
out float m;
uniform vec3 place[6];
void main(){
 float id=data.x;
 vec3 p=world()*place[int(id)];
 vec3 b=p+vec3(.0,.125,.24);
 b.xy+=pos.xy*.094*smoothstep(.023,.125,p.z);
 b.z+=pos.z*.15;
 gl_Position=proj(b);gl_Position.z=-.88-.13*pos.z;
 if(p.z<.025||choice>=0.&&abs(id-choice)>.25)gl_Position.x=4.;
 m=data.y;
}`,
      `
in float m;out vec4 frag;
void main(){frag=vec4(m>.5?vec3(.96,.985,1.):vec3(.01,.07,.115),1.);}`
    )

    pInsignia = compileShader(
      context,
      common +
        `
layout(location=0) in vec3 pos;
layout(location=1) in float id;
void main(){
 vec3 p=world()*pos;
 gl_Position=proj(p+vec3(0.,.125,0.));gl_Position.z=-.84;gl_PointSize=max(1.,scale*.213*smoothstep(.023,.125,p.z));
 if(p.z<.025||choice>=0.&&abs(id-choice)>.25)gl_Position.x=4.;
}`,
      `
out vec4 frag;
void main(){
 vec2 q=gl_PointCoord-.5;
 float r=length(q);
 if(r>.355)discard;
 vec3 col=vec3(.008,.032,.082)+vec3(.018,.062,.107)*smoothstep(.0,.35,r)+vec3(.07,.19,.25)*smoothstep(-.1,.34,-q.y);
 col+=vec3(.32,.63,.81)*smoothstep(.324,.35,r);
 frag=vec4(col,1.);
}`
    )

    starBuf = initBuffers(context, scene.stars, [4])
    dotBuf = initBuffers(context, scene.dots, [3, 4])
    townBuf = initBuffers(context, scene.townLights, [3, 3])
    lineBuf = initBuffers(context, scene.lines, [3, 3, 4, 3], scene.idx)
    sigBuf = initBuffers(context, scene.logoBgs, [3, 1])
    logoBuf = initBuffers(context, scene.logos, [3, 2], scene.logoIndices)

    webglFailed.value = false
    return true
  } catch {
    disposeGL()
    webglFailed.value = true
    return false
  }
}

// ==================== Pointer & Scoped Keyboard Events ====================
function onPointerDown(e: PointerEvent) {
  const cv = canvasRef.value
  if (!cv) return
  target = null
  cv.setPointerCapture(e.pointerId)
  if (!drag.size) travel = 0
  drag.set(e.pointerId, [e.clientX, e.clientY])
  if (drag.size > 1) travel = 99
}

function onPointerMove(e: PointerEvent) {
  const cv = canvasRef.value
  if (!cv) return
  const rect = cv.getBoundingClientRect()
  const p = drag.get(e.pointerId)
  if (!p) {
    cv.style.cursor = hitTest(e.clientX - rect.left, e.clientY - rect.top) >= 0 ? 'pointer' : 'grab'
    return
  }
  const dx = e.clientX - p[0]
  const dy = e.clientY - p[1]
  const d = drag.size > 1 ? dragSpan() : 1
  drag.set(e.pointerId, [e.clientX, e.clientY])
  travel += Math.hypot(dx, dy)
  if (drag.size > 1) {
    zoomBy(dragSpan() / d)
  } else if (travel > 3) {
    orbitEnabled.value = false
    az += dx * 0.006
    el = clamp(el + dy * 0.005, -1.85, 1.2)
    dirty = true
    cv.style.cursor = 'grabbing'
  }
}

function onPointerUp(e: PointerEvent) {
  const cv = canvasRef.value
  if (!cv) return
  const rect = cv.getBoundingClientRect()
  if (drag.size === 1 && travel < 6) {
    const i = hitTest(e.clientX - rect.left, e.clientY - rect.top)
    if (i >= 0) chooseProvider(i)
  }
  drag.delete(e.pointerId)
  cv.style.cursor = 'grab'
}

function onPointerCancel(e: PointerEvent) {
  drag.delete(e.pointerId)
}

function onWheel(e: WheelEvent) {
  // Let plain vertical wheel scroll the landing page naturally; hold Ctrl/Meta to zoom globe.
  if (!e.ctrlKey && !e.metaKey) return
  e.preventDefault()
  zoomBy(Math.exp(-clamp(e.deltaY * (e.deltaMode ? 16 : 1), -160, 160) * 0.00165))
}

function onKeyDown(e: KeyboardEvent) {
  if (e.ctrlKey || e.metaKey || e.altKey) return
  const tag = (e.target as HTMLElement | null)?.tagName
  if (tag === 'BUTTON' && e.code === 'Space') return
  if (e.key.startsWith('Arrow')) {
    orbitEnabled.value = false
    target = null
  }
  switch (e.key) {
    case 'ArrowLeft':
      az += 0.09
      break
    case 'ArrowRight':
      az -= 0.09
      break
    case 'ArrowUp':
      el = Math.min(1.2, el + 0.066)
      break
    case 'ArrowDown':
      el = Math.max(-1.85, el - 0.066)
      break
    case ' ':
      togglePlay()
      break
    case '=':
    case '+':
      zoomBy(1.12)
      break
    case '-':
      zoomBy(1 / 1.12)
      break
    case 'Escape':
    case '0':
      resetView()
      break
    default:
      if (/^[1-6]$/.test(e.key)) {
        const idx = Number(e.key)
        const targetId = PROVIDER_ORDER[idx]
        if (targetId !== undefined) chooseProvider(targetId)
      } else {
        return
      }
  }
  dirty = true
  e.preventDefault()
}

function onContextLost(e: Event) {
  e.preventDefault()
  webglFailed.value = true
}

function onContextRestored() {
  if (!alive) return
  disposeGL()
  if (initGL()) {
    resizeCanvas()
    renderFrame()
    dirty = true
  }
}

function tick(t: number) {
  if (!alive) return
  const dt = Math.min((t - then) * 0.001, 0.09)
  then = t

  if (inView && !webglFailed.value) {
    if (target) {
      const a = 1 - Math.exp(-dt * 6.8)
      az += (target[0] - az) * a
      el += (target[1] - el) * a
      dirty = true
      if (Math.abs(target[0] - az) + Math.abs(target[1] - el) < 0.0006) {
        az = target[0]
        el = target[1]
        target = null
      }
    } else if (!paused.value && orbitEnabled.value && !drag.size && getEffectiveScroll() < 0.2) {
      az -= dt * 0.084
    }
    if (!paused.value) clock += dt
    if (dirty || (!paused.value && t - lastDraw >= 1000 / 62)) {
      renderFrame(dt)
      dirty = false
      lastDraw = t
    }
  }

  rafId = requestAnimationFrame(tick)
}

onMounted(() => {
  alive = true
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
  paused.value = reduced
  orbitEnabled.value = !reduced

  const cv = canvasRef.value
  const root = rootRef.value
  if (!cv || !root) return

  if (initGL()) {
    resizeCanvas()
    renderFrame()
    dirty = false
  }

  if (typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(() => resizeCanvas())
    resizeObserver.observe(root)
  } else {
    window.addEventListener('resize', resizeCanvas, { passive: true })
  }

  if (typeof IntersectionObserver !== 'undefined') {
    intersectionObserver = new IntersectionObserver(
      (entries) => {
        inView = entries.some((entry) => entry.isIntersecting)
        if (inView) dirty = true
      },
      { threshold: 0.02 }
    )
    intersectionObserver.observe(root)
  }

  cv.addEventListener('pointerdown', onPointerDown)
  cv.addEventListener('pointermove', onPointerMove)
  cv.addEventListener('pointerup', onPointerUp)
  cv.addEventListener('pointercancel', onPointerCancel)
  cv.addEventListener('lostpointercapture', onPointerCancel)
  cv.addEventListener('wheel', onWheel, { passive: false })
  cv.addEventListener('dblclick', resetView)
  cv.addEventListener('webglcontextlost', onContextLost)
  cv.addEventListener('webglcontextrestored', onContextRestored)

  then = performance.now()
  rafId = requestAnimationFrame(tick)
})

onBeforeUnmount(() => {
  alive = false
  if (rafId !== null) cancelAnimationFrame(rafId)
  resizeObserver?.disconnect()
  intersectionObserver?.disconnect()
  window.removeEventListener('resize', resizeCanvas)

  const cv = canvasRef.value
  if (cv) {
    cv.removeEventListener('pointerdown', onPointerDown)
    cv.removeEventListener('pointermove', onPointerMove)
    cv.removeEventListener('pointerup', onPointerUp)
    cv.removeEventListener('pointercancel', onPointerCancel)
    cv.removeEventListener('lostpointercapture', onPointerCancel)
    cv.removeEventListener('wheel', onWheel)
    cv.removeEventListener('dblclick', resetView)
    cv.removeEventListener('webglcontextlost', onContextLost)
    cv.removeEventListener('webglcontextrestored', onContextRestored)
  }

  disposeGL()
  gl = null
})
</script>

<template>
  <div ref="rootRef" class="atlas-stage relative h-full w-full select-none bg-[#010419]">
    <canvas
      ref="canvasRef"
      tabindex="0"
      :aria-label="t('homeV2.atlas.canvasAria')"
      class="block h-full w-full cursor-grab touch-none outline-none active:cursor-grabbing focus-visible:ring-1 focus-visible:ring-cyan-400/50"
      @keydown="onKeyDown"
    />

    <!-- Fallback when WebGL 2 is unavailable -->
    <div
      v-if="webglFailed"
      class="absolute inset-0 flex items-center justify-center bg-[#010419] px-6 text-center text-sm text-[#9FB5D2]"
    >
      <p>{{ t('homeV2.atlas.webglFallback') }}</p>
    </div>

    <!-- Real 3D OmniAPI-Relay.glb satellite + single downlink beam to Hà Nội -->
    <RelaySatellite3D v-if="scrollyMode && !webglFailed" ref="relaySatRef" />

    <!-- Horizon region beacons pinned to exact 3D continent coordinates -->
    <div v-if="scrollyMode && !webglFailed" class="pointer-events-none absolute inset-0 z-10 hidden md:block" aria-hidden="true">
      <div
        v-for="b in HORIZON_BEACONS"
        :key="b.id"
        :ref="(el) => setBeaconEl(b.id, el)"
        class="absolute left-0 top-0 flex flex-col items-center transition-opacity duration-150 will-change-transform"
        style="opacity: 0"
      >
        <span class="relative flex h-2.5 w-2.5">
          <span
            class="absolute inline-flex h-full w-full animate-ping rounded-full opacity-55"
            :style="{ backgroundColor: b.accent }"
          ></span>
          <span
            class="relative inline-flex h-2.5 w-2.5 rounded-full"
            :style="{ backgroundColor: b.accent, boxShadow: `0 0 16px ${b.accent}` }"
          ></span>
        </span>
        <span class="mt-2 whitespace-nowrap rounded-full border border-white/15 bg-[#060A0D]/75 px-2.5 py-0.5 font-mono text-[10px] tracking-wide text-[#E2EAEB] backdrop-blur-md">
          {{ b.name }}
        </span>
      </div>
    </div>

    <!-- Compact Interactive Atlas Controls anchored below the globe on desktop -->
    <div
      v-if="!webglFailed"
      class="pointer-events-none absolute inset-x-3 z-20 flex flex-col items-center gap-2 transition-opacity duration-300 lg:inset-x-auto lg:right-10 lg:items-end xl:right-16"
      :style="scrollyMode ? { opacity: Math.max(0, 1 - scrollProgress * 2.4), pointerEvents: scrollProgress > 0.35 ? 'none' : undefined } : undefined"
      :class="
        hideProviderBar
          ? 'bottom-5 sm:bottom-6 lg:bottom-7'
          : 'bottom-6 sm:bottom-7 lg:bottom-7'
      "
    >
      <!-- Status + compact icon toolbar -->
      <div class="flex flex-wrap items-center justify-center gap-2 lg:justify-end">
        <div
          class="pointer-events-auto flex items-center gap-2 rounded-full border border-[#92C3EC]/25 bg-[#071226]/70 px-3.5 py-1.5 text-[11px] font-medium whitespace-nowrap text-[#F2F5FF] backdrop-blur-xl"
          aria-live="polite"
        >
          <span class="h-1.5 w-1.5 rounded-full bg-[#FFD186] shadow-[0_0_10px_#ffba3a]"></span>
          <span>{{ routeLabel }}</span>
          <span class="font-light text-[#6895C2]">/</span>
          <span class="text-[#83DDFC]">{{ captionLabel }}</span>
          <span class="hidden pl-1 font-mono text-[9px] tracking-[0.14em] uppercase text-[#9FB5D2] sm:inline">
            {{ t('homeV2.atlas.simulation') }}
          </span>
        </div>

        <div
          class="pointer-events-auto flex items-center gap-0.5 rounded-full border border-[#92C3EC]/25 bg-[#071226]/70 p-1 backdrop-blur-xl"
          role="toolbar"
          :aria-label="t('homeV2.atlas.toolbarAria')"
        >
          <button
            type="button"
            class="atlas-icon-btn"
            :title="paused ? t('homeV2.atlas.play') : t('homeV2.atlas.pause')"
            :aria-label="paused ? t('homeV2.atlas.play') : t('homeV2.atlas.pause')"
            @click="togglePlay"
          >
            <svg viewBox="0 0 24 24" class="h-3.5 w-3.5">
              <path v-if="paused" d="M7 4L20 12L7 20Z" fill="currentColor" stroke="none" />
              <path v-else d="M8 5v14M16 5v14" stroke-width="2.6" />
            </svg>
          </button>

          <button
            type="button"
            class="atlas-icon-btn"
            :aria-pressed="orbitEnabled"
            :title="t('homeV2.atlas.autoOrbit')"
            :aria-label="t('homeV2.atlas.autoOrbit')"
            @click="toggleOrbit"
          >
            <svg viewBox="0 0 24 24" class="h-3.5 w-3.5">
              <ellipse cx="12" cy="12" rx="10" ry="5" />
              <path d="m5 9-3 3-1-4m18 7 3-3 1 4M12 3v18" />
            </svg>
          </button>

          <button
            type="button"
            class="atlas-icon-btn"
            :aria-pressed="ambientEnabled"
            :title="t('homeV2.atlas.toggleSecondaryRoutes')"
            :aria-label="t('homeV2.atlas.secondaryRoutes')"
            @click="toggleAmbient"
          >
            <svg viewBox="0 0 24 24" class="h-3.5 w-3.5">
              <circle cx="5" cy="17" r="2.5" />
              <circle cx="19" cy="17" r="2.5" />
              <circle cx="12" cy="5" r="2.5" />
              <path d="m6 14.7 4.9-7.6m2.2 0 4.9 7.6M8 17h8" />
            </svg>
          </button>

          <button
            type="button"
            class="atlas-icon-btn"
            :aria-pressed="showLogos"
            :title="t('homeV2.atlas.toggleLogos')"
            :aria-label="t('homeV2.atlas.aiLogos')"
            @click="toggleLogos"
          >
            <svg viewBox="0 0 24 24" class="h-3.5 w-3.5">
              <path d="M12 21Q4 13 4 9a8 8 0 1 1 16 0q0 4-8 12Z" />
              <circle cx="12" cy="9" r="3" />
            </svg>
          </button>

          <button
            type="button"
            class="atlas-icon-btn"
            :title="t('homeV2.atlas.zoomOut')"
            :aria-label="t('homeV2.atlas.zoomOut')"
            @click="zoomBy(0.85)"
          >
            <svg viewBox="0 0 24 24" class="h-3.5 w-3.5">
              <path d="M5 12h14" />
            </svg>
          </button>

          <button
            type="button"
            class="atlas-icon-btn"
            :title="t('homeV2.atlas.zoomIn')"
            :aria-label="t('homeV2.atlas.zoomIn')"
            @click="zoomBy(1 / 0.85)"
          >
            <svg viewBox="0 0 24 24" class="h-3.5 w-3.5">
              <path d="M5 12h14M12 5v14" />
            </svg>
          </button>

          <button
            type="button"
            class="atlas-icon-btn"
            :title="t('homeV2.atlas.resetView')"
            :aria-label="t('homeV2.atlas.resetView')"
            @click="resetView"
          >
            <svg viewBox="0 0 24 24" class="h-3.5 w-3.5">
              <path d="M4 5v6h6M4 11a8 8 0 1 1 2 7" />
            </svg>
          </button>
        </div>
      </div>

      <!-- Provider route filter pills -->
      <div
        v-if="!hideProviderBar"
        class="pointer-events-auto flex max-w-full flex-wrap items-center justify-center gap-0.5 rounded-2xl border border-[#92C3EC]/25 bg-[#071226]/70 p-1 backdrop-blur-xl sm:rounded-full lg:justify-end"
      >
        <button
          v-for="id in PROVIDER_ORDER"
          :key="id"
          type="button"
          class="atlas-pill"
          :aria-pressed="selectedId === id"
          :title="getProviderTitle(id)"
          @click="chooseProvider(id)"
        >
          <span
            v-if="id >= 0"
            class="h-1.5 w-1.5 shrink-0 rounded-full"
            :style="{ backgroundColor: getProviderColor(id), boxShadow: `0 0 8px ${getProviderColor(id)}aa` }"
          ></span>
          <span>{{ getProviderName(id) }}</span>
        </button>
      </div>

      <p class="hidden font-mono text-[10px] tracking-wide text-[#91A8C6]/80 lg:block">
        {{ t('homeV2.atlas.hint') }}
      </p>
    </div>
  </div>
</template>

<style scoped>
.atlas-icon-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: 9999px;
  color: #b6c9e1;
  transition: background-color 0.18s ease, color 0.18s ease;
}

.atlas-icon-btn svg {
  stroke: currentColor;
  fill: none;
  stroke-width: 1.75;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.atlas-icon-btn:hover {
  background-color: rgba(201, 220, 255, 0.16);
  color: #f2f5ff;
}

.atlas-icon-btn[aria-pressed='true'] {
  background-color: rgba(96, 195, 255, 0.14);
  color: #74e5ff;
}

.atlas-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 28px;
  padding: 0 11px;
  border-radius: 9999px;
  font-size: 11px;
  font-weight: 500;
  white-space: nowrap;
  color: #b6c9e1;
  transition: background-color 0.18s ease, color 0.18s ease, box-shadow 0.18s ease;
}

.atlas-pill:hover {
  background-color: rgba(201, 220, 255, 0.15);
  color: #f2f5ff;
}

.atlas-pill[aria-pressed='true'] {
  background-color: #163d61;
  color: #cff8ff;
  box-shadow: inset 0 0 0 1px rgba(131, 217, 255, 0.35);
}

.atlas-icon-btn:focus-visible,
.atlas-pill:focus-visible {
  outline: 2px solid #477df0;
  outline-offset: 2px;
}

.sat-laser-dash {
  animation: satLaserFlow 0.7s linear infinite;
}

@keyframes satLaserFlow {
  from {
    stroke-dashoffset: 16;
  }
  to {
    stroke-dashoffset: 0;
  }
}

.sat-ripple {
  animation: satRipple 2.2s cubic-bezier(0.22, 1, 0.36, 1) infinite;
}

.sat-ripple-2 {
  animation-delay: 1.1s;
}

@keyframes satRipple {
  0% {
    transform: scale(0.22);
    opacity: 0.75;
  }
  100% {
    transform: scale(1.75);
    opacity: 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .sat-ripple,
  .sat-laser-dash {
    animation: none !important;
    opacity: 0.35;
  }
}
</style>
