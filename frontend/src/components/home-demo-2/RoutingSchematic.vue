<script setup lang="ts">
import { ref, reactive, computed, onMounted, onBeforeUnmount, nextTick } from 'vue'

type ScenarioId = 'steady' | 'rate-limit' | 'pre-token' | 'recovery'
type PoolId = 'A-1' | 'A-2' | 'B-1'
type PoolVisualState = 'active' | 'failover' | 'ready' | 'standby' | 'isolated' | 'error' | 'probe' | 'recovering'
type LaneMode = 'idle' | 'active' | 'handoff' | 'error' | 'isolated' | 'probe' | 'canary'

interface ScenarioTab {
  id: ScenarioId
  label: string
}

interface TraceStep {
  time: string
  text: string
  tone: 'neutral' | 'teal' | 'amber' | 'blue'
}

interface PoolView {
  id: PoolId
  name: string
  tier: string
  load: number
  latencyMs: number
  badge?: string
  badgeTone?: 'amber' | 'blue' | 'teal'
  status: string
  state: PoolVisualState
  lane: LaneMode
}

interface AnchorPoint {
  x: number
  y: number
}

interface CometDot {
  id: string
  x: number
  y: number
  r: number
  color: string
  opacity: number
}

interface HoverBurst {
  poolId: PoolId
  progress: number
  color: string
}

const props = withDefaults(
  defineProps<{
    siteLogo?: string
    siteName?: string
  }>(),
  {
    siteLogo: '/logo.svg',
    siteName: 'OmniAPI',
  }
)

const SCENARIOS: ScenarioTab[] = [
  { id: 'steady', label: 'Ổn định' },
  { id: 'rate-limit', label: 'Chạm 429' },
  { id: 'pre-token', label: 'Lỗi trước token' },
  { id: 'recovery', label: 'Tự hồi phục' },
]

const POOL_META: Array<{ id: PoolId; name: string; tier: string; latencyMs: number; targetScenario: ScenarioId }> = [
  { id: 'A-1', name: 'OAuth · Pool chính', tier: 'Ưu tiên 1', latencyMs: 18, targetScenario: 'steady' },
  { id: 'A-2', name: 'API Key · Dự phòng nóng', tier: 'Ưu tiên 2', latencyMs: 24, targetScenario: 'rate-limit' },
  { id: 'B-1', name: 'Endpoint · Vùng SG', tier: 'Ưu tiên 3', latencyMs: 31, targetScenario: 'pre-token' },
]

const AUTO_CYCLE_MS = 4800

const sectionRef = ref<HTMLElement | null>(null)
const stageRef = ref<HTMLElement | null>(null)
const clientPortRef = ref<HTMLElement | null>(null)
const routerInPortRef = ref<HTMLElement | null>(null)
const routerOutPortRef = ref<HTMLElement | null>(null)
const poolPortRefs = ref<Partial<Record<PoolId, HTMLElement | null>>>({})

// Hidden SVG path elements measured via getPointAtLength() for 60fps comet motion
const clientPathEl = ref<SVGPathElement | null>(null)
const lanePathEls = ref<Partial<Record<PoolId, SVGPathElement | null>>>({})
const returnFaultPathEl = ref<SVGPathElement | null>(null)

const activeScenario = ref<ScenarioId>('steady')
const beat = ref<0 | 1 | 2 | 3>(3)
const isPlaying = ref(false)
const autoCycle = ref(true)
const autoProgress = ref(0)
const isStageHovered = ref(false)
const isInViewport = ref(false)
const hasEntered = ref(false)
const hoveredPool = ref<PoolId | null>(null)
const hoveredNode = ref<'client' | 'router' | null>(null)
const faultShockwave = ref(0)
const cooldownSec = ref(60)
const prefersReducedMotion = ref(false)
const isTouchDevice = ref(false)

// Smooth 3D tilt + spotlight state
const targetTiltX = ref(0)
const targetTiltY = ref(0)
const tiltX = ref(0)
const tiltY = ref(0)
const stageSpotlight = reactive({ x: 50, y: 50, active: false })

const stageSize = ref({ width: 0, height: 0 })
const paths = ref<{
  clientToRouter: string
  lanes: Record<PoolId, string>
  returnFault: string
}>({
  clientToRouter: '',
  lanes: { 'A-1': '', 'A-2': '', 'B-1': '' },
  returnFault: '',
})

// Real-time 60fps animated comet particles
const comets = ref<CometDot[]>([])
const hoverBursts: HoverBurst[] = []
let simClock = 0
let lastFrameTime = 0
let cycleElapsed = 0
let faultAnim = -1
let rafId: number | null = null
let beatTimers: Array<ReturnType<typeof setTimeout>> = []
let cooldownTimer: ReturnType<typeof setInterval> | null = null
let resizeObserver: ResizeObserver | null = null
let visibilityObserver: IntersectionObserver | null = null

function setPoolPortRef(id: PoolId, el: unknown) {
  poolPortRefs.value[id] = el instanceof HTMLElement ? el : null
}

function setLanePathEl(id: PoolId, el: unknown) {
  lanePathEls.value[id] = el instanceof SVGPathElement ? el : null
}

function getRelativeCenter(el: HTMLElement | null, container: DOMRect): AnchorPoint | null {
  if (!el) return null
  const r = el.getBoundingClientRect()
  if (r.width === 0 && r.height === 0) return null
  return {
    x: r.left - container.left + r.width / 2,
    y: r.top - container.top + r.height / 2,
  }
}

function makeCurve(a: AnchorPoint, b: AnchorPoint): string {
  const dx = Math.max(48, (b.x - a.x) * 0.54)
  return `M ${a.x.toFixed(1)} ${a.y.toFixed(1)} C ${(a.x + dx).toFixed(1)} ${a.y.toFixed(1)}, ${(b.x - dx).toFixed(1)} ${b.y.toFixed(1)}, ${b.x.toFixed(1)} ${b.y.toFixed(1)}`
}

function makeReverseCurve(a: AnchorPoint, b: AnchorPoint): string {
  const dx = Math.max(48, (b.x - a.x) * 0.54)
  return `M ${b.x.toFixed(1)} ${b.y.toFixed(1)} C ${(b.x - dx).toFixed(1)} ${b.y.toFixed(1)}, ${(a.x + dx).toFixed(1)} ${a.y.toFixed(1)}, ${a.x.toFixed(1)} ${a.y.toFixed(1)}`
}

function updateConduitGeometry() {
  const stage = stageRef.value
  if (!stage) return
  const rect = stage.getBoundingClientRect()
  if (rect.width < 10 || rect.height < 10) return

  stageSize.value = { width: Math.round(rect.width), height: Math.round(rect.height) }

  const cOut = getRelativeCenter(clientPortRef.value, rect)
  const rIn = getRelativeCenter(routerInPortRef.value, rect)
  const rOut = getRelativeCenter(routerOutPortRef.value, rect)
  const pA1 = getRelativeCenter(poolPortRefs.value['A-1'] ?? null, rect)
  const pA2 = getRelativeCenter(poolPortRefs.value['A-2'] ?? null, rect)
  const pB1 = getRelativeCenter(poolPortRefs.value['B-1'] ?? null, rect)

  const clientToRouter =
    cOut && rIn ? `M ${cOut.x.toFixed(1)} ${cOut.y.toFixed(1)} L ${rIn.x.toFixed(1)} ${rIn.y.toFixed(1)}` : ''

  paths.value = {
    clientToRouter,
    lanes: {
      'A-1': rOut && pA1 ? makeCurve(rOut, pA1) : '',
      'A-2': rOut && pA2 ? makeCurve(rOut, pA2) : '',
      'B-1': rOut && pB1 ? makeCurve(rOut, pB1) : '',
    },
    returnFault: rOut && pA1 ? makeReverseCurve(rOut, pA1) : '',
  }
}

function clearTimers() {
  beatTimers.forEach((t) => clearTimeout(t))
  beatTimers = []
  if (cooldownTimer) {
    clearInterval(cooldownTimer)
    cooldownTimer = null
  }
}

function startCooldownTicker() {
  cooldownSec.value = 60
  if (cooldownTimer) clearInterval(cooldownTimer)
  cooldownTimer = setInterval(() => {
    cooldownSec.value = cooldownSec.value > 4 ? cooldownSec.value - 1 : 60
  }, 1000)
}

function runScenario(id: ScenarioId, userTriggered = false) {
  activeScenario.value = id
  cycleElapsed = 0
  autoProgress.value = 0
  faultAnim = -1
  clearTimers()

  if (userTriggered) {
    autoCycle.value = false
  }

  if (prefersReducedMotion.value || id === 'steady') {
    beat.value = 3
    isPlaying.value = false
    return
  }

  isPlaying.value = true
  beat.value = 0

  beatTimers.push(
    setTimeout(() => {
      beat.value = 1
      if (id === 'rate-limit' || id === 'pre-token') {
        faultAnim = 0
        faultShockwave.value += 1
      }
    }, 460),
    setTimeout(() => {
      beat.value = 2
      if (id === 'rate-limit' || id === 'pre-token') {
        startCooldownTicker()
      }
    }, 1080),
    setTimeout(() => {
      beat.value = 3
      isPlaying.value = false
    }, 1780)
  )
}

function selectScenario(id: ScenarioId) {
  runScenario(id, true)
}

function toggleAutoCycle() {
  autoCycle.value = !autoCycle.value
  cycleElapsed = 0
  autoProgress.value = 0
}

function replayScenario() {
  runScenario(activeScenario.value, false)
}

function onPoolEnter(id: PoolId) {
  hoveredPool.value = id
  if (prefersReducedMotion.value) return
  const color = id === 'B-1' ? '#93C5FD' : id === 'A-2' ? '#F2BA83' : '#5EEAD4'
  hoverBursts.push({ poolId: id, progress: 0, color })
}

function onPoolLeave() {
  hoveredPool.value = null
}

function onStagePointerMove(e: PointerEvent) {
  if (isTouchDevice.value || prefersReducedMotion.value) return
  const el = stageRef.value
  if (!el) return
  const r = el.getBoundingClientRect()
  const nx = (e.clientX - r.left) / Math.max(r.width, 1)
  const ny = (e.clientY - r.top) / Math.max(r.height, 1)
  stageSpotlight.x = Math.round(nx * 1000) / 10
  stageSpotlight.y = Math.round(ny * 1000) / 10
  stageSpotlight.active = true
  targetTiltY.value = (nx - 0.5) * 4.4
  targetTiltX.value = -(ny - 0.5) * 3.0
}

function onStagePointerEnter() {
  isStageHovered.value = true
}

function onStagePointerLeave() {
  isStageHovered.value = false
  stageSpotlight.active = false
  targetTiltX.value = 0
  targetTiltY.value = 0
}

function onCardPointerMove(e: PointerEvent) {
  if (isTouchDevice.value) return
  const el = e.currentTarget as HTMLElement | null
  if (!el) return
  const r = el.getBoundingClientRect()
  el.style.setProperty('--mx', `${(e.clientX - r.left).toFixed(0)}px`)
  el.style.setProperty('--my', `${(e.clientY - r.top).toFixed(0)}px`)
}

const pools = computed<PoolView[]>(() => {
  const s = activeScenario.value
  const b = beat.value

  if (s === 'steady') {
    return [
      { ...POOL_META[0], load: 72, badge: 'STICKY', badgeTone: 'teal', status: 'Đang nhận', state: 'active', lane: 'active' },
      { ...POOL_META[1], load: 18, status: 'Sẵn sàng', state: 'ready', lane: 'idle' },
      { ...POOL_META[2], load: 6, status: 'Chờ kích hoạt', state: 'standby', lane: 'idle' },
    ]
  }

  if (s === 'rate-limit') {
    if (b === 0) {
      return [
        { ...POOL_META[0], load: 78, badge: 'STICKY', badgeTone: 'teal', status: 'Đang gửi…', state: 'active', lane: 'active' },
        { ...POOL_META[1], load: 16, status: 'Sẵn sàng', state: 'ready', lane: 'idle' },
        { ...POOL_META[2], load: 6, status: 'Chờ kích hoạt', state: 'standby', lane: 'idle' },
      ]
    }
    if (b === 1) {
      return [
        { ...POOL_META[0], load: 100, badge: '429', badgeTone: 'amber', status: 'Quá giới hạn', state: 'error', lane: 'error' },
        { ...POOL_META[1], load: 24, status: 'Chuẩn bị nhận', state: 'ready', lane: 'idle' },
        { ...POOL_META[2], load: 6, status: 'Chờ kích hoạt', state: 'standby', lane: 'idle' },
      ]
    }
    if (b === 2) {
      return [
        { ...POOL_META[0], load: 0, badge: '429', badgeTone: 'amber', status: `Cô lập ${cooldownSec.value}s`, state: 'isolated', lane: 'isolated' },
        { ...POOL_META[1], load: 64, badge: 'RETRY', badgeTone: 'amber', status: 'Đang chuyển mạch', state: 'failover', lane: 'handoff' },
        { ...POOL_META[2], load: 6, status: 'Chờ kích hoạt', state: 'standby', lane: 'idle' },
      ]
    }
    return [
      { ...POOL_META[0], load: 0, badge: '429', badgeTone: 'amber', status: `Cô lập ${cooldownSec.value}s`, state: 'isolated', lane: 'isolated' },
      { ...POOL_META[1], load: 80, badge: '200 OK', badgeTone: 'teal', status: 'Đang gánh luồng', state: 'active', lane: 'active' },
      { ...POOL_META[2], load: 8, status: 'Chờ kích hoạt', state: 'standby', lane: 'idle' },
    ]
  }

  if (s === 'pre-token') {
    if (b === 0) {
      return [
        { ...POOL_META[0], load: 66, badge: 'STICKY', badgeTone: 'teal', status: 'Mở luồng SSE…', state: 'active', lane: 'active' },
        { ...POOL_META[1], load: 12, status: 'Tạm nghẽn', state: 'standby', lane: 'idle' },
        { ...POOL_META[2], load: 10, status: 'Sẵn sàng', state: 'ready', lane: 'idle' },
      ]
    }
    if (b === 1) {
      return [
        { ...POOL_META[0], load: 0, badge: 'RST', badgeTone: 'amber', status: 'Ngắt 0 token', state: 'error', lane: 'error' },
        { ...POOL_META[1], load: 0, badge: 'FULL', badgeTone: 'amber', status: 'Đầy tải', state: 'isolated', lane: 'isolated' },
        { ...POOL_META[2], load: 18, status: 'Đang chọn…', state: 'ready', lane: 'idle' },
      ]
    }
    if (b === 2) {
      return [
        { ...POOL_META[0], load: 0, badge: 'RST', badgeTone: 'amber', status: `Cô lập ${cooldownSec.value}s`, state: 'isolated', lane: 'isolated' },
        { ...POOL_META[1], load: 0, badge: 'FULL', badgeTone: 'amber', status: 'Bỏ qua', state: 'isolated', lane: 'isolated' },
        { ...POOL_META[2], load: 68, badge: 'RETRY', badgeTone: 'amber', status: 'Nối lại luồng', state: 'failover', lane: 'handoff' },
      ]
    }
    return [
      { ...POOL_META[0], load: 0, badge: 'RST', badgeTone: 'amber', status: `Cô lập ${cooldownSec.value}s`, state: 'isolated', lane: 'isolated' },
      { ...POOL_META[1], load: 0, badge: 'FULL', badgeTone: 'amber', status: 'Bỏ qua', state: 'isolated', lane: 'isolated' },
      { ...POOL_META[2], load: 84, badge: '200 OK', badgeTone: 'teal', status: 'Đang gánh luồng', state: 'active', lane: 'active' },
    ]
  }

  if (b === 0) {
    return [
      { ...POOL_META[0], load: 0, badge: 'WAIT', badgeTone: 'blue', status: 'Hết cooldown', state: 'isolated', lane: 'isolated' },
      { ...POOL_META[1], load: 82, badge: '200 OK', badgeTone: 'teal', status: 'Đang gánh luồng', state: 'active', lane: 'active' },
      { ...POOL_META[2], load: 10, status: 'Chờ kích hoạt', state: 'standby', lane: 'idle' },
    ]
  }
  if (b === 1) {
    return [
      { ...POOL_META[0], load: 4, badge: 'PROBE', badgeTone: 'blue', status: 'Kiểm tra sức khỏe', state: 'probe', lane: 'probe' },
      { ...POOL_META[1], load: 78, badge: '200 OK', badgeTone: 'teal', status: 'Đang gánh luồng', state: 'active', lane: 'active' },
      { ...POOL_META[2], load: 10, status: 'Chờ kích hoạt', state: 'standby', lane: 'idle' },
    ]
  }
  if (b === 2) {
    return [
      { ...POOL_META[0], load: 10, badge: '200 OK', badgeTone: 'blue', status: 'Mở lại 10% tải', state: 'recovering', lane: 'canary' },
      { ...POOL_META[1], load: 72, badge: '200 OK', badgeTone: 'teal', status: 'Đang gánh luồng', state: 'active', lane: 'active' },
      { ...POOL_META[2], load: 8, status: 'Chờ kích hoạt', state: 'standby', lane: 'idle' },
    ]
  }
  return [
    { ...POOL_META[0], load: 15, badge: 'CANARY', badgeTone: 'blue', status: 'Hồi tải 15%', state: 'recovering', lane: 'canary' },
    { ...POOL_META[1], load: 67, badge: '200 OK', badgeTone: 'teal', status: 'Đang gánh chính', state: 'active', lane: 'active' },
    { ...POOL_META[2], load: 8, status: 'Chờ kích hoạt', state: 'standby', lane: 'idle' },
  ]
})

const routerStatus = computed(() => {
  const s = activeScenario.value
  const b = beat.value
  if (s === 'steady') return { text: 'STICKY → A-1', tone: 'teal' as const, stage: 3 }
  if (s === 'rate-limit') {
    if (b === 0) return { text: 'KIỂM TRA A-1', tone: 'teal' as const, stage: 1 }
    if (b === 1) return { text: 'NHẬN 429', tone: 'amber' as const, stage: 2 }
    if (b === 2) return { text: 'RẼ → A-2', tone: 'amber' as const, stage: 3 }
    return { text: 'ỔN ĐỊNH · A-2', tone: 'teal' as const, stage: 3 }
  }
  if (s === 'pre-token') {
    if (b === 0) return { text: 'STREAM → A-1', tone: 'teal' as const, stage: 1 }
    if (b === 1) return { text: 'RST · 0 TOKEN', tone: 'amber' as const, stage: 2 }
    if (b === 2) return { text: 'RẼ → B-1', tone: 'amber' as const, stage: 3 }
    return { text: 'ỔN ĐỊNH · B-1', tone: 'teal' as const, stage: 3 }
  }
  if (b === 0) return { text: 'COOLDOWN HẾT', tone: 'blue' as const, stage: 1 }
  if (b === 1) return { text: 'PROBE → A-1', tone: 'blue' as const, stage: 2 }
  if (b === 2) return { text: 'MỞ 10% · A-1', tone: 'blue' as const, stage: 3 }
  return { text: 'CANARY 15 / 67', tone: 'teal' as const, stage: 3 }
})

const clientState = computed(() => {
  const s = activeScenario.value
  const b = beat.value
  if (s === 'steady') return { label: 'SSE · 200 OK', tone: 'teal' as const }
  if (s === 'recovery') return { label: 'SSE · Không gián đoạn', tone: 'teal' as const }
  if (b === 1) return { label: 'Đang giữ kết nối…', tone: 'amber' as const }
  if (b === 2) return { label: 'Retry âm thầm…', tone: 'amber' as const }
  return { label: 'SSE · 200 OK', tone: 'teal' as const }
})

const accentMode = computed<'teal' | 'amber' | 'blue'>(() => {
  if (clientState.value.tone === 'amber' || routerStatus.value.tone === 'amber') return 'amber'
  if (activeScenario.value === 'recovery') return 'blue'
  return 'teal'
})

const stageTiltStyle = computed(() => {
  if (prefersReducedMotion.value || isTouchDevice.value) return {}
  return {
    transform: `perspective(1500px) rotateX(${tiltX.value.toFixed(2)}deg) rotateY(${tiltY.value.toFixed(2)}deg)`,
  }
})

const traceSteps = computed<TraceStep[]>(() => {
  const s = activeScenario.value
  if (s === 'steady') {
    return [
      { time: '0ms', text: 'POST /v1/messages', tone: 'neutral' },
      { time: '4ms', text: 'Khớp sticky → A-1', tone: 'teal' },
      { time: '18ms', text: '200 OK · TTFT · Cache HIT', tone: 'teal' },
    ]
  }
  if (s === 'rate-limit') {
    return [
      { time: '0ms', text: 'POST /v1/messages', tone: 'neutral' },
      { time: '11ms', text: 'A-1 trả 429', tone: 'amber' },
      { time: '12ms', text: 'Tạm cô lập 60s', tone: 'amber' },
      { time: '14ms', text: 'Chuyển sang A-2', tone: 'amber' },
      { time: '31ms', text: '200 OK · TTFT', tone: 'teal' },
    ]
  }
  if (s === 'pre-token') {
    return [
      { time: '0ms', text: 'POST /v1/messages', tone: 'neutral' },
      { time: '9ms', text: 'A-1 ngắt (0 token)', tone: 'amber' },
      { time: '11ms', text: 'A-2 đầy · chọn B-1', tone: 'amber' },
      { time: '13ms', text: 'Retry trên B-1', tone: 'amber' },
      { time: '34ms', text: '200 OK · SSE', tone: 'teal' },
    ]
  }
  return [
    { time: '0ms', text: 'A-1 hết cooldown', tone: 'blue' },
    { time: '12ms', text: 'Health probe 200 OK', tone: 'blue' },
    { time: '18ms', text: 'Trả lại 15% tải', tone: 'blue' },
    { time: 'OK', text: 'A-2 giữ 67% · Không spike', tone: 'teal' },
  ]
})

function isTraceStepLit(idx: number): boolean {
  if (prefersReducedMotion.value || activeScenario.value === 'steady') return true
  if (beat.value === 0) return idx === 0
  if (beat.value === 1) return idx <= 1
  if (beat.value === 2) return idx <= traceSteps.value.length - 2
  return true
}

function getEffectiveLane(pool: PoolView): LaneMode {
  if (hoveredNode.value === 'router' && pool.lane === 'idle') return 'probe'
  if (hoveredPool.value === pool.id && pool.lane === 'idle') return 'canary'
  return pool.lane
}

function getLaneStroke(pool: PoolView): string {
  const isHovered = hoveredPool.value === pool.id || hoveredNode.value === 'router'
  const lane = pool.lane
  if (lane === 'active') return '#2DD4BF'
  if (lane === 'handoff' || lane === 'error') return '#E2954B'
  if (lane === 'probe' || lane === 'canary') return '#93C5FD'
  if (lane === 'isolated') return isHovered ? 'rgba(242, 186, 131, 0.7)' : 'rgba(226, 149, 75, 0.32)'
  if (hoveredPool.value === pool.id) return 'rgba(94, 234, 212, 0.65)'
  if (hoveredNode.value === 'router') return 'rgba(147, 197, 253, 0.36)'
  return 'rgba(255, 255, 255, 0.09)'
}

function getLaneDash(pool: PoolView): string | undefined {
  if (pool.lane === 'isolated') return '5 7'
  if (pool.lane === 'handoff') return '8 6'
  if (pool.lane === 'probe' || pool.lane === 'canary') return '6 7'
  return undefined
}

function sampleCometTrail(
  pathEl: SVGPathElement,
  headRatio: number,
  color: string,
  baseRadius: number,
  baseOpacity: number,
  prefix: string,
  out: CometDot[]
) {
  if (!pathEl.getAttribute('d')) return
  const len = pathEl.getTotalLength()
  if (!Number.isFinite(len) || len <= 0) return
  const tailSteps = [
    { offset: 0, r: baseRadius, op: baseOpacity },
    { offset: 0.032, r: baseRadius * 0.76, op: baseOpacity * 0.62 },
    { offset: 0.068, r: baseRadius * 0.54, op: baseOpacity * 0.32 },
    { offset: 0.106, r: baseRadius * 0.36, op: baseOpacity * 0.14 },
  ]
  for (let i = 0; i < tailSteps.length; i++) {
    const t = headRatio - tailSteps[i].offset
    if (t < 0 || t > 1) continue
    const pt = pathEl.getPointAtLength(t * len)
    out.push({
      id: `${prefix}-${i}`,
      x: pt.x,
      y: pt.y,
      r: tailSteps[i].r,
      color,
      opacity: tailSteps[i].op,
    })
  }
}

function tick(now: number) {
  if (lastFrameTime === 0) lastFrameTime = now
  const dt = Math.min((now - lastFrameTime) / 1000, 0.05)
  lastFrameTime = now

  // Smooth damped 3D perspective tilt
  tiltX.value += (targetTiltX.value - tiltX.value) * 0.08
  tiltY.value += (targetTiltY.value - tiltY.value) * 0.08

  if (!prefersReducedMotion.value && isInViewport.value) {
    simClock += dt

    // Auto-cycle showcase scenarios when idle & not hovered
    if (autoCycle.value && !isStageHovered.value && !isPlaying.value) {
      cycleElapsed += dt * 1000
      autoProgress.value = Math.min(cycleElapsed / AUTO_CYCLE_MS, 1)
      if (cycleElapsed >= AUTO_CYCLE_MS) {
        const idx = SCENARIOS.findIndex((s) => s.id === activeScenario.value)
        const next = SCENARIOS[(idx + 1) % SCENARIOS.length]
        runScenario(next.id, false)
      }
    }

    const nextComets: CometDot[] = []

    // Client -> Router energetic stream (2 staggered comets)
    if (clientPathEl.value) {
      const cColor = clientState.value.tone === 'amber' ? '#F2BA83' : '#5EEAD4'
      const speed = hoveredNode.value === 'client' ? 1.15 : 0.72
      for (let i = 0; i < 2; i++) {
        const head = (simClock * speed + i * 0.5) % 1
        sampleCometTrail(clientPathEl.value, head, cColor, 3.6, 0.98, `c2r-${i}`, nextComets)
      }
    }

    // Router -> Pool live lanes
    for (const pool of pools.value) {
      const el = lanePathEls.value[pool.id]
      if (!el) continue
      const lane = pool.lane
      if (lane === 'active') {
        const count = hoveredPool.value === pool.id ? 4 : 3
        const spd = hoveredPool.value === pool.id ? 0.85 : 0.58
        for (let i = 0; i < count; i++) {
          const head = (simClock * spd + i / count) % 1
          sampleCometTrail(el, head, '#5EEAD4', 3.5, 0.96, `${pool.id}-a-${i}`, nextComets)
        }
      } else if (lane === 'handoff') {
        for (let i = 0; i < 2; i++) {
          const head = (simClock * 0.98 + i * 0.5) % 1
          sampleCometTrail(el, head, '#F2BA83', 3.8, 1, `${pool.id}-h-${i}`, nextComets)
        }
      } else if (lane === 'probe') {
        const head = (simClock * 0.9) % 1
        sampleCometTrail(el, head, '#93C5FD', 3.5, 0.95, `${pool.id}-p`, nextComets)
      } else if (lane === 'canary') {
        const head = (simClock * 0.42) % 1
        sampleCometTrail(el, head, '#BFDBFE', 3.0, 0.9, `${pool.id}-c`, nextComets)
      }
    }

    // Fault spark bouncing back A-1 -> Router on 429 / RST
    if (faultAnim >= 0 && returnFaultPathEl.value) {
      faultAnim += dt * 1.9
      if (faultAnim <= 1) {
        sampleCometTrail(returnFaultPathEl.value, faultAnim, '#F2BA83', 4.4, 1, 'fault', nextComets)
      } else {
        faultAnim = -1
      }
    }

    // Interactive hover probe packets on any hovered pool row
    for (let i = hoverBursts.length - 1; i >= 0; i--) {
      const b = hoverBursts[i]
      b.progress += dt * 1.45
      if (b.progress > 1.05) {
        hoverBursts.splice(i, 1)
        continue
      }
      const el = lanePathEls.value[b.poolId]
      if (el) {
        sampleCometTrail(el, Math.min(b.progress, 1), b.color, 3.6, 0.95, `hb-${b.poolId}-${i}`, nextComets)
      }
    }

    comets.value = nextComets
  }

  rafId = requestAnimationFrame(tick)
}

const poolRowClass = (pool: PoolView): string => {
  const hovered = hoveredPool.value === pool.id
  switch (pool.state) {
    case 'active':
      return hovered
        ? 'border-primary-300/70 bg-primary-500/[0.14] shadow-[0_14px_40px_-14px_rgba(20,184,166,0.45)]'
        : 'border-primary-400/40 bg-[#0A171A]/75 shadow-[0_10px_32px_-16px_rgba(20,184,166,0.3)]'
    case 'failover':
    case 'error':
      return 'border-[#E2954B]/65 bg-[#1B1209]/80 shadow-[0_12px_36px_-14px_rgba(226,149,75,0.45)]'
    case 'probe':
    case 'recovering':
      return hovered
        ? 'border-[#93C5FD]/70 bg-[#101C2C]/85 shadow-[0_12px_36px_-14px_rgba(147,197,253,0.4)]'
        : 'border-[#93C5FD]/40 bg-[#0C1520]/75'
    case 'isolated':
      return hovered
        ? 'border-dashed border-[#E2954B]/45 bg-[#100D0B]/75 opacity-95'
        : 'border-dashed border-white/[0.12] bg-[#080E12]/50 opacity-70'
    default:
      return hovered
        ? 'border-primary-400/45 bg-[#0C171C]/85 shadow-[0_12px_34px_-16px_rgba(20,184,166,0.3)]'
        : 'border-white/[0.09] bg-[#0A1217]/65'
  }
}

const badgeClass = (tone?: 'amber' | 'blue' | 'teal'): string => {
  if (tone === 'amber') return 'border-[#E2954B]/45 bg-[#E2954B]/15 text-[#F6CFA6]'
  if (tone === 'blue') return 'border-[#93C5FD]/40 bg-[#93C5FD]/15 text-[#DCEBFF]'
  return 'border-primary-400/40 bg-primary-500/15 text-primary-200'
}

const gaugeBarClass = (state: PoolVisualState): string => {
  if (state === 'active') return 'bg-gradient-to-r from-primary-500 to-primary-300'
  if (state === 'failover' || state === 'error') return 'bg-gradient-to-r from-[#D97706] to-[#F2BA83]'
  if (state === 'probe' || state === 'recovering') return 'bg-gradient-to-r from-[#60A5FA] to-[#BFDBFE]'
  return 'bg-white/25'
}

const statusTextClass = (state: PoolVisualState): string => {
  if (state === 'active') return 'text-primary-300'
  if (state === 'failover' || state === 'error') return 'text-[#F2BA83]'
  if (state === 'probe' || state === 'recovering') return 'text-[#BFDBFE]'
  if (state === 'isolated') return 'text-[#D69B63]'
  return 'text-[#8FA5AA]'
}

const portDotClass = (pool: PoolView): string => {
  const effective = getEffectiveLane(pool)
  if (effective === 'active') return 'border-primary-200 bg-primary-400 shadow-[0_0_16px_rgba(45,212,191,0.9)]'
  if (effective === 'handoff' || effective === 'error') return 'border-[#F6CFA6] bg-[#E2954B] shadow-[0_0_16px_rgba(226,149,75,0.85)]'
  if (effective === 'probe' || effective === 'canary') return 'border-[#DCEBFF] bg-[#93C5FD] shadow-[0_0_14px_rgba(147,197,253,0.85)]'
  if (effective === 'isolated') return 'border-[#E2954B]/55 bg-[#060A0D]'
  return 'border-white/30 bg-[#0A1318]'
}

onMounted(async () => {
  prefersReducedMotion.value = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
  isTouchDevice.value = window.matchMedia?.('(hover: none) and (pointer: coarse)').matches ?? false
  if (prefersReducedMotion.value) {
    autoCycle.value = false
    hasEntered.value = true
  }

  await nextTick()
  updateConduitGeometry()
  requestAnimationFrame(updateConduitGeometry)

  if (typeof ResizeObserver !== 'undefined' && stageRef.value) {
    resizeObserver = new ResizeObserver(updateConduitGeometry)
    resizeObserver.observe(stageRef.value)
  }

  if (typeof IntersectionObserver !== 'undefined' && sectionRef.value) {
    visibilityObserver = new IntersectionObserver(
      (entries) => {
        const visible = entries.some((e) => e.isIntersecting)
        isInViewport.value = visible
        if (visible) hasEntered.value = true
      },
      { threshold: 0.16 }
    )
    visibilityObserver.observe(sectionRef.value)
  } else {
    isInViewport.value = true
    hasEntered.value = true
  }

  window.addEventListener('resize', updateConduitGeometry, { passive: true })
  document.fonts?.ready?.then(() => updateConduitGeometry())

  rafId = requestAnimationFrame(tick)
})

onBeforeUnmount(() => {
  clearTimers()
  if (rafId !== null) cancelAnimationFrame(rafId)
  resizeObserver?.disconnect()
  visibilityObserver?.disconnect()
  window.removeEventListener('resize', updateConduitGeometry)
})
</script>

<template>
  <section
    id="routing"
    ref="sectionRef"
    class="relative w-full overflow-hidden bg-[#060A0D] py-24 lg:py-32"
  >
    <!-- Seamless ambient dark-glass atmosphere matching Chapters 1, 3, and 6 -->
    <div class="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <div
        class="aurora-orb aurora-a absolute left-[8%] top-[12%] h-[520px] w-[520px] rounded-full blur-[120px] transition-colors duration-1000"
        :class="
          accentMode === 'amber'
            ? 'bg-[#E2954B]/[0.14]'
            : accentMode === 'blue'
              ? 'bg-[#60A5FA]/[0.14]'
              : 'bg-primary-500/[0.15]'
        "
      ></div>
      <div
        class="aurora-orb aurora-b absolute right-[6%] bottom-[6%] h-[480px] w-[580px] rounded-full blur-[130px] transition-colors duration-1000"
        :class="
          accentMode === 'amber'
            ? 'bg-[#B45309]/[0.14]'
            : accentMode === 'blue'
              ? 'bg-[#2563EB]/[0.12]'
              : 'bg-[#0891B2]/[0.14]'
        "
      ></div>
      <!-- Soft vertical optical fade so edges melt invisibly into adjacent chapters -->
      <div
        class="absolute inset-0"
        style="background: linear-gradient(180deg, #060A0D 0%, transparent 18%, transparent 82%, #060A0D 100%)"
      ></div>
      <!-- Subtle horizontal horizon beam matching the site's optical motif -->
      <div
        class="absolute inset-x-0 top-[56%] h-px opacity-25 transition-colors duration-700"
        :class="
          accentMode === 'amber'
            ? 'bg-gradient-to-r from-transparent via-[#E2954B]/70 to-transparent'
            : accentMode === 'blue'
              ? 'bg-gradient-to-r from-transparent via-[#93C5FD]/60 to-transparent'
              : 'bg-gradient-to-r from-transparent via-primary-400/60 to-transparent'
        "
      ></div>
    </div>

    <div
      class="relative z-10 mx-auto w-full max-w-[1440px] px-6 transition-all duration-700 ease-out sm:px-8 xl:px-14"
      :class="hasEntered ? 'translate-y-0 opacity-100' : 'translate-y-7 opacity-0'"
    >
      <!-- Tier 1: Editorial Header + Auto-Cycling Scenario Tabs -->
      <div class="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
        <div class="max-w-2xl">
          <p class="mb-3.5 font-mono text-[11px] uppercase tracking-[0.2em] text-teal-300/90">
            Pool tài khoản &amp; chuyển mạch tự động
          </p>
          <h2 class="text-[clamp(2rem,3.6vw,3.3rem)] font-semibold leading-[1.09] tracking-[-0.032em] text-[#F1F5F4]">
            Một tài khoản chạm giới hạn.<br class="hidden sm:inline" />
            Luồng của bạn vẫn chạy tiếp.
          </h2>
          <p class="mt-4 max-w-[60ch] text-[15.5px] leading-[1.7] text-[#A2B6BC]">
            Gom tài khoản OAuth, API Key và endpoint đa vùng vào chung một nhóm model. Khi gặp 429, hết quota hoặc đứt luồng trước token đầu, hệ thống tạm cô lập kênh lỗi và chuyển sang tài khoản khỏe ngay trong phiên.
          </p>
        </div>

        <!-- Scenario Tablist with live auto-cycle progress hairline -->
        <div class="flex flex-col items-start gap-2.5 lg:items-end">
          <div
            role="tablist"
            aria-label="Chọn kịch bản định tuyến"
            class="flex flex-wrap items-center gap-1.5"
          >
            <button
              v-for="tab in SCENARIOS"
              :key="tab.id"
              role="tab"
              type="button"
              :aria-selected="activeScenario === tab.id"
              class="group relative overflow-hidden rounded-full border px-4 py-2 text-[12.5px] font-medium backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400/70"
              :class="
                activeScenario === tab.id
                  ? tab.id === 'rate-limit' || tab.id === 'pre-token'
                    ? 'border-[#E2954B]/60 bg-[#E2954B]/15 text-[#F8D8B6] shadow-[0_8px_28px_-10px_rgba(226,149,75,0.55)]'
                    : tab.id === 'recovery'
                      ? 'border-[#93C5FD]/60 bg-[#93C5FD]/15 text-[#E5F0FF] shadow-[0_8px_28px_-10px_rgba(147,197,253,0.5)]'
                      : 'border-primary-400/60 bg-primary-500/15 text-primary-200 shadow-[0_8px_28px_-10px_rgba(20,184,166,0.5)]'
                  : 'border-white/10 bg-[#0C1419]/60 text-[#9AAFB4] hover:border-white/30 hover:bg-[#101C23]/80 hover:text-[#F1F5F4]'
              "
              @click="selectScenario(tab.id)"
            >
              <span class="relative z-10">{{ tab.label }}</span>
              <span
                v-if="activeScenario === tab.id && autoCycle && !prefersReducedMotion"
                class="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] origin-left transition-none"
                :class="
                  tab.id === 'rate-limit' || tab.id === 'pre-token'
                    ? 'bg-[#F2BA83]'
                    : tab.id === 'recovery'
                      ? 'bg-[#93C5FD]'
                      : 'bg-primary-300'
                "
                :style="{ transform: `scaleX(${autoProgress})` }"
                aria-hidden="true"
              ></span>
            </button>
          </div>

          <button
            type="button"
            class="inline-flex items-center gap-2 font-mono text-[10.5px] text-[#7E949A] transition-colors hover:text-[#DCE6E8]"
            @click="toggleAutoCycle"
          >
            <span
              class="h-1.5 w-1.5 rounded-full transition-colors"
              :class="autoCycle && !isStageHovered ? 'animate-pulse bg-primary-300' : 'bg-white/25'"
              aria-hidden="true"
            ></span>
            <span>
              {{ autoCycle ? (isStageHovered ? 'Tạm dừng khi đang rê chuột' : 'Đang tự trình diễn · bấm để dừng') : 'Đã dừng tự động · bấm để bật' }}
            </span>
          </button>
        </div>
      </div>

      <!-- Tier 2: Glass-Atmospheric Interactive Routing Stage with 3D Tilt -->
      <div
        class="mt-10 lg:mt-12"
        @pointermove="onStagePointerMove"
        @pointerenter="onStagePointerEnter"
        @pointerleave="onStagePointerLeave"
      >
        <div
          ref="stageRef"
          class="relative rounded-3xl px-2 py-8 transition-shadow duration-500 will-change-transform sm:px-4 lg:py-12"
          :style="stageTiltStyle"
        >
          <!-- Cursor-following ambient radial glow over the stage -->
          <div
            class="pointer-events-none absolute inset-0 rounded-3xl transition-opacity duration-500"
            :class="stageSpotlight.active ? 'opacity-100' : 'opacity-0'"
            :style="{
              background:
                accentMode === 'amber'
                  ? `radial-gradient(460px circle at ${stageSpotlight.x}% ${stageSpotlight.y}%, rgba(226,149,75,0.11), transparent 70%)`
                  : accentMode === 'blue'
                    ? `radial-gradient(460px circle at ${stageSpotlight.x}% ${stageSpotlight.y}%, rgba(147,197,253,0.1), transparent 70%)`
                    : `radial-gradient(460px circle at ${stageSpotlight.x}% ${stageSpotlight.y}%, rgba(45,212,191,0.1), transparent 70%)`,
            }"
            aria-hidden="true"
          ></div>

          <!-- Desktop Layered Vector Conduit SVG (60fps rAF comet trails) -->
          <svg
            v-if="stageSize.width > 0 && stageSize.height > 0"
            class="pointer-events-none absolute inset-0 hidden h-full w-full overflow-visible lg:block"
            :viewBox="`0 0 ${stageSize.width} ${stageSize.height}`"
            aria-hidden="true"
          >
            <defs>
              <filter id="routing-bloom" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="3.4" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            <!-- Measurement & base guide paths -->
            <path
              ref="clientPathEl"
              :d="paths.clientToRouter"
              fill="none"
              stroke="rgba(255,255,255,0.12)"
              stroke-width="1.5"
            />
            <path
              v-for="pool in pools"
              :key="`base-${pool.id}`"
              :ref="(el) => setLanePathEl(pool.id, el)"
              :d="paths.lanes[pool.id]"
              fill="none"
              :stroke="getLaneStroke(pool)"
              :stroke-width="hoveredPool === pool.id ? 2 : 1.4"
              :stroke-dasharray="getLaneDash(pool)"
              class="transition-[stroke,stroke-width] duration-300"
            />
            <path
              ref="returnFaultPathEl"
              :d="paths.returnFault"
              fill="none"
              stroke="transparent"
              stroke-width="1"
            />

            <!-- Wide volumetric bloom halo + crisp core for Client -> Router -->
            <path
              v-if="paths.clientToRouter"
              :d="paths.clientToRouter"
              fill="none"
              :stroke="clientState.tone === 'amber' ? '#E2954B' : '#2DD4BF'"
              :stroke-width="hoveredNode === 'client' ? 12 : 8"
              stroke-linecap="round"
              opacity="0.16"
              filter="url(#routing-bloom)"
              class="transition-all duration-500"
            />
            <path
              v-if="paths.clientToRouter"
              :d="paths.clientToRouter"
              fill="none"
              :stroke="clientState.tone === 'amber' ? '#F2BA83' : '#5EEAD4'"
              :stroke-width="hoveredNode === 'client' ? 2.6 : 2"
              stroke-linecap="round"
              class="transition-all duration-500"
            />
            <path
              v-if="paths.clientToRouter && !prefersReducedMotion"
              :d="paths.clientToRouter"
              fill="none"
              :stroke="clientState.tone === 'amber' ? '#FFE4C4' : '#CCFBF1'"
              stroke-width="1.6"
              stroke-dasharray="10 18"
              stroke-linecap="round"
              opacity="0.7"
              class="conduit-flow"
            />

            <!-- Wide bloom halo + crisp energized stroke per active/hovered lane -->
            <g v-for="pool in pools" :key="`glow-${pool.id}`">
              <template v-if="paths.lanes[pool.id] && (pool.lane !== 'idle' || hoveredPool === pool.id)">
                <path
                  :d="paths.lanes[pool.id]"
                  fill="none"
                  :stroke="getLaneStroke(pool)"
                  :stroke-width="hoveredPool === pool.id ? 12 : pool.lane === 'active' || pool.lane === 'handoff' ? 9 : 6"
                  stroke-linecap="round"
                  :opacity="pool.lane === 'isolated' ? 0.08 : 0.16"
                  filter="url(#routing-bloom)"
                  class="transition-all duration-300"
                />
                <path
                  v-if="pool.lane !== 'isolated'"
                  :d="paths.lanes[pool.id]"
                  fill="none"
                  :stroke="getLaneStroke(pool)"
                  :stroke-width="hoveredPool === pool.id ? 2.6 : pool.lane === 'active' || pool.lane === 'handoff' ? 2.2 : 1.7"
                  :stroke-dasharray="getLaneDash(pool)"
                  stroke-linecap="round"
                  :class="!prefersReducedMotion ? 'conduit-flow' : ''"
                  class="transition-all duration-300"
                />
              </template>
            </g>

            <!-- 60fps comet particles with fading tails -->
            <circle
              v-for="dot in comets"
              :key="dot.id"
              :cx="dot.x"
              :cy="dot.y"
              :r="dot.r"
              :fill="dot.color"
              :opacity="dot.opacity"
              :filter="dot.r >= 3.2 ? 'url(#routing-bloom)' : undefined"
            />
          </svg>

          <!-- 3-Column Frosted-Glass Schematic Grid -->
          <div class="relative z-10 grid grid-cols-1 items-center gap-6 lg:grid-cols-[216px_1fr_minmax(420px,500px)] lg:gap-0 xl:grid-cols-[256px_1fr_560px]">
            <!-- Column 1: Client / SDK Glass Card -->
            <div
              class="glass-node group relative rounded-2xl border border-white/[0.11] bg-[#0C1419]/75 p-5 backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-primary-300/50 hover:shadow-[0_18px_46px_-18px_rgba(20,184,166,0.45)]"
              @pointermove="onCardPointerMove"
              @pointerenter="hoveredNode = 'client'"
              @pointerleave="hoveredNode = null"
            >
              <div class="flex items-center justify-between gap-2">
                <span class="font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#8FA5AA]">Client / SDK</span>
                <span class="relative flex h-2 w-2" aria-hidden="true">
                  <span
                    class="absolute inline-flex h-full w-full animate-ping rounded-full opacity-60"
                    :class="clientState.tone === 'amber' ? 'bg-[#E2954B]' : 'bg-primary-300'"
                  ></span>
                  <span
                    class="relative inline-flex h-2 w-2 rounded-full"
                    :class="clientState.tone === 'amber' ? 'bg-[#E2954B]' : 'bg-primary-400'"
                  ></span>
                </span>
              </div>

              <div class="mt-3 font-mono text-[13.5px] font-medium text-[#F1F5F4] transition-colors group-hover:text-white">
                POST /v1/messages
              </div>
              <div class="mt-1.5 font-mono text-[11px] text-[#839A9F]">
                model: <span class="text-[#DCE6E8]">claude-opus-5-6</span>
              </div>

              <div class="mt-4 flex items-center gap-2 border-t border-white/[0.08] pt-3 font-mono text-[11px]">
                <span
                  class="h-1.5 w-1.5 shrink-0 rounded-full transition-colors duration-300"
                  :class="clientState.tone === 'amber' ? 'bg-[#E2954B]' : 'bg-primary-400'"
                  aria-hidden="true"
                ></span>
                <span
                  class="transition-colors duration-300"
                  :class="clientState.tone === 'amber' ? 'text-[#F2BA83]' : 'text-primary-300'"
                >
                  {{ clientState.label }}
                </span>
              </div>

              <span
                ref="clientPortRef"
                class="absolute -right-[6px] top-1/2 hidden h-3 w-3 -translate-y-1/2 rounded-full border-2 transition-all duration-300 lg:block"
                :class="
                  clientState.tone === 'amber'
                    ? 'border-[#FFE4C4] bg-[#E2954B] shadow-[0_0_16px_rgba(226,149,75,0.9)]'
                    : 'border-primary-100 bg-primary-400 shadow-[0_0_16px_rgba(45,212,191,0.9)]'
                "
                aria-hidden="true"
              ></span>
            </div>

            <!-- Column 2: Center OmniAPI Router Glass Hub -->
            <div class="flex flex-col items-center justify-center lg:px-6 xl:px-8">
              <div class="h-6 w-px bg-gradient-to-b from-primary-400/70 to-primary-400/15 lg:hidden" aria-hidden="true"></div>

              <div
                class="glass-node group relative w-full max-w-[216px] rounded-2xl border bg-[#0B141A]/80 px-5 py-6 text-center backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 xl:max-w-[248px]"
                :class="
                  routerStatus.tone === 'amber'
                    ? 'border-[#E2954B]/55 shadow-[0_0_55px_-18px_rgba(226,149,75,0.55)] hover:border-[#F2BA83]/80'
                    : routerStatus.tone === 'blue'
                      ? 'border-[#93C5FD]/50 shadow-[0_0_55px_-18px_rgba(147,197,253,0.48)] hover:border-[#BFDBFE]/80'
                      : 'border-white/[0.15] shadow-[0_0_55px_-18px_rgba(20,184,166,0.42)] hover:border-primary-300/65'
                "
                @pointermove="onCardPointerMove"
                @pointerenter="hoveredNode = 'router'"
                @pointerleave="hoveredNode = null"
              >
                <span
                  ref="routerInPortRef"
                  class="absolute -left-[6px] top-1/2 hidden h-3 w-3 -translate-y-1/2 rounded-full border-2 bg-[#0A1318] transition-colors duration-300 lg:block"
                  :class="clientState.tone === 'amber' ? 'border-[#F2BA83]' : 'border-primary-300'"
                  aria-hidden="true"
                ></span>
                <span
                  ref="routerOutPortRef"
                  class="absolute -right-[6px] top-1/2 hidden h-3 w-3 -translate-y-1/2 rounded-full border-2 transition-all duration-300 lg:block"
                  :class="
                    routerStatus.tone === 'amber'
                      ? 'border-[#FFE4C4] bg-[#E2954B] shadow-[0_0_18px_rgba(226,149,75,0.95)]'
                      : routerStatus.tone === 'blue'
                        ? 'border-[#E5F0FF] bg-[#93C5FD] shadow-[0_0_18px_rgba(147,197,253,0.9)]'
                        : 'border-primary-100 bg-primary-400 shadow-[0_0_18px_rgba(45,212,191,0.95)]'
                  "
                  aria-hidden="true"
                ></span>

                <!-- Concentric orbital halo around logo -->
                <div class="relative mx-auto flex h-14 w-14 items-center justify-center">
                  <span
                    class="router-orbit absolute inset-0 rounded-full border border-dashed transition-colors duration-500"
                    :class="
                      routerStatus.tone === 'amber'
                        ? 'border-[#E2954B]/50'
                        : routerStatus.tone === 'blue'
                          ? 'border-[#93C5FD]/45'
                          : 'border-primary-300/40'
                    "
                    aria-hidden="true"
                  ></span>
                  <div class="relative flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-[#060C10]/90 p-2 shadow-inner transition-transform duration-300 group-hover:scale-110">
                    <img :src="props.siteLogo || '/logo.svg'" :alt="props.siteName" class="h-full w-full object-contain" />
                  </div>
                </div>

                <div class="mt-3 text-[14px] font-semibold text-[#F1F5F4]">{{ props.siteName }} Router</div>
                <div
                  class="mt-1 font-mono text-[11px] font-medium tracking-wide transition-colors duration-300"
                  :class="
                    routerStatus.tone === 'amber'
                      ? 'text-[#F2BA83]'
                      : routerStatus.tone === 'blue'
                        ? 'text-[#BFDBFE]'
                        : 'text-primary-300'
                  "
                >
                  {{ routerStatus.text }}
                </div>

                <div class="mt-4 grid grid-cols-3 gap-1.5 font-mono text-[9.5px] uppercase tracking-wider">
                  <div
                    class="rounded-md border py-1 transition-all duration-300"
                    :class="
                      routerStatus.stage >= 1 || hoveredNode === 'router'
                        ? 'border-white/25 bg-white/[0.08] text-[#EEF4FC]'
                        : 'border-white/[0.06] text-[#5B7075]'
                    "
                  >
                    Sticky
                  </div>
                  <div
                    class="rounded-md border py-1 transition-all duration-300"
                    :class="
                      routerStatus.stage >= 2 || hoveredNode === 'router'
                        ? routerStatus.tone === 'amber'
                          ? 'border-[#E2954B]/50 bg-[#E2954B]/18 text-[#F8D8B6]'
                          : routerStatus.tone === 'blue'
                            ? 'border-[#93C5FD]/50 bg-[#93C5FD]/18 text-[#DCEBFF]'
                            : 'border-primary-400/40 bg-primary-500/12 text-primary-200'
                        : 'border-white/[0.06] text-[#5B7075]'
                    "
                  >
                    Health
                  </div>
                  <div
                    class="rounded-md border py-1 transition-all duration-300"
                    :class="
                      routerStatus.stage >= 3 || hoveredNode === 'router'
                        ? routerStatus.tone === 'amber'
                          ? 'border-[#E2954B]/50 bg-[#E2954B]/18 text-[#F8D8B6]'
                          : routerStatus.tone === 'blue'
                            ? 'border-[#93C5FD]/50 bg-[#93C5FD]/18 text-[#DCEBFF]'
                            : 'border-primary-400/40 bg-primary-500/12 text-primary-200'
                        : 'border-white/[0.06] text-[#5B7075]'
                    "
                  >
                    Route
                  </div>
                </div>
              </div>

              <div class="h-6 w-px bg-gradient-to-b from-white/25 to-white/5 lg:hidden" aria-hidden="true"></div>
            </div>

            <!-- Column 3: Upstream Pool Frosted-Glass Rows -->
            <div class="flex flex-col gap-3.5">
              <div class="flex items-center justify-between px-1 font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#7E949A]">
                <span>Nhóm · claude-opus-5-6</span>
                <div class="hidden items-center gap-4 sm:flex">
                  <span class="w-10 text-right">Tải</span>
                  <span class="w-12 text-right">TTFT</span>
                  <span class="w-[108px] text-right">Trạng thái</span>
                </div>
              </div>

              <button
                v-for="pool in pools"
                :key="pool.id"
                type="button"
                class="glass-node group relative flex w-full items-center gap-3 overflow-visible rounded-2xl border px-4 py-4 text-left backdrop-blur-xl transition-all duration-300 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400/70 sm:gap-4"
                :class="poolRowClass(pool)"
                :aria-pressed="pool.state === 'active' || pool.state === 'failover'"
                @pointermove="onCardPointerMove"
                @pointerenter="onPoolEnter(pool.id)"
                @pointerleave="onPoolLeave"
                @click="selectScenario(POOL_META.find((m) => m.id === pool.id)?.targetScenario || 'steady')"
              >
                <!-- Socket port dot + live sonar / fault shockwave ring -->
                <span
                  :ref="(el) => setPoolPortRef(pool.id, el)"
                  class="absolute -left-[6px] top-1/2 hidden h-3 w-3 -translate-y-1/2 rounded-full border-2 transition-all duration-300 lg:block"
                  :class="portDotClass(pool)"
                  aria-hidden="true"
                >
                  <span
                    v-if="!prefersReducedMotion && (pool.lane === 'active' || pool.lane === 'handoff' || pool.lane === 'probe')"
                    class="port-sonar absolute -inset-1 rounded-full"
                    :class="
                      pool.lane === 'handoff'
                        ? 'bg-[#E2954B]/60'
                        : pool.lane === 'probe'
                          ? 'bg-[#93C5FD]/60'
                          : 'bg-primary-300/60'
                    "
                  ></span>
                  <span
                    v-if="!prefersReducedMotion && pool.id === 'A-1' && pool.lane === 'error'"
                    :key="`shock-${faultShockwave}`"
                    class="fault-shockwave absolute -inset-1 rounded-full border-2 border-[#F2BA83]"
                  ></span>
                </span>

                <!-- Bottom-edge precision load strip -->
                <span class="pointer-events-none absolute inset-x-4 bottom-0 h-[2px] overflow-hidden rounded-full bg-white/[0.06]" aria-hidden="true">
                  <span
                    class="block h-full rounded-full transition-all duration-500"
                    :class="gaugeBarClass(pool.state)"
                    :style="{ width: `${pool.load}%` }"
                  ></span>
                </span>

                <span class="w-7 shrink-0 font-mono text-[11.5px] tabular-nums text-[#839A9F]">
                  {{ pool.id }}
                </span>

                <div class="min-w-0 flex-1">
                  <div class="flex flex-wrap items-center gap-2">
                    <span
                      class="text-[13.5px] font-medium transition-colors"
                      :class="pool.state === 'isolated' || pool.state === 'error' ? 'text-[#9BAAB0]' : 'text-[#F1F5F4] group-hover:text-white'"
                    >
                      {{ pool.name }}
                    </span>
                    <span
                      v-if="pool.badge"
                      class="inline-flex shrink-0 items-center rounded-md border px-1.5 py-0.5 font-mono text-[9.5px] font-semibold tracking-wider transition-transform duration-200 group-hover:scale-105"
                      :class="badgeClass(pool.badgeTone)"
                    >
                      {{ pool.badge }}
                    </span>
                  </div>
                  <div class="mt-0.5 font-mono text-[10.5px] text-[#7A9096]">
                    {{ pool.tier }}
                  </div>
                </div>

                <span class="hidden w-10 shrink-0 text-right font-mono text-[11px] tabular-nums text-[#8FA5AA] sm:inline-block">
                  {{ pool.load }}%
                </span>

                <span class="w-12 shrink-0 text-right font-mono text-[12px] tabular-nums text-[#DCE6E8]">
                  {{ pool.latencyMs }} ms
                </span>

                <span
                  class="hidden w-[108px] shrink-0 text-right font-mono text-[11px] sm:inline-block"
                  :class="statusTextClass(pool.state)"
                >
                  {{ pool.status }}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Tier 3: Quiet Hairline Event Trace + Replay -->
      <div class="mt-6 flex flex-col gap-3 border-t border-white/[0.08] pt-5 sm:flex-row sm:items-center sm:justify-between">
        <div class="flex flex-wrap items-center gap-x-2.5 gap-y-2 font-mono text-[11.5px]">
          <template v-for="(step, idx) in traceSteps" :key="`${activeScenario}-${idx}`">
            <span
              class="inline-flex items-center gap-1.5 transition-all duration-300"
              :class="isTraceStepLit(idx) ? 'translate-y-0 opacity-100' : 'translate-y-1 opacity-25'"
            >
              <span
                class="tabular-nums"
                :class="
                  step.tone === 'amber'
                    ? 'text-[#F2BA83]'
                    : step.tone === 'blue'
                      ? 'text-[#BFDBFE]'
                      : step.tone === 'teal'
                        ? 'text-primary-300'
                        : 'text-[#839A9F]'
                "
              >
                {{ step.time }}
              </span>
              <span class="text-[#C7D6D9]">{{ step.text }}</span>
            </span>
            <span v-if="idx < traceSteps.length - 1" class="text-[#4D6369]" aria-hidden="true">→</span>
          </template>
        </div>

        <button
          type="button"
          :disabled="isPlaying"
          class="group inline-flex shrink-0 items-center gap-1.5 self-start rounded-full border border-white/15 bg-[#0C1419]/70 px-3.5 py-1.5 font-mono text-[11px] text-[#DCE6E8] backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-primary-400/50 hover:text-white disabled:opacity-50 sm:self-auto"
          @click="replayScenario"
        >
          <span class="inline-block transition-transform duration-500 group-hover:rotate-180" aria-hidden="true">↻</span>
          <span>{{ isPlaying ? 'Đang chạy…' : 'Phát lại' }}</span>
        </button>
      </div>
    </div>
  </section>
</template>

<style scoped>
/* Cursor-following glass card specular highlight */
.glass-node {
  background-image: radial-gradient(
    260px circle at var(--mx, 50%) var(--my, 50%),
    rgba(94, 234, 212, 0.085),
    transparent 65%
  );
}

.aurora-orb {
  will-change: transform;
}

.aurora-a {
  animation: auroraDriftA 14s ease-in-out infinite alternate;
}

.aurora-b {
  animation: auroraDriftB 18s ease-in-out infinite alternate;
}

@keyframes auroraDriftA {
  from {
    transform: translate3d(-24px, -16px, 0) scale(1);
  }
  to {
    transform: translate3d(38px, 24px, 0) scale(1.12);
  }
}

@keyframes auroraDriftB {
  from {
    transform: translate3d(20px, 18px, 0) scale(1.06);
  }
  to {
    transform: translate3d(-34px, -22px, 0) scale(0.95);
  }
}

.conduit-flow {
  animation: conduitDash 1.05s linear infinite;
}

@keyframes conduitDash {
  from {
    stroke-dashoffset: 56;
  }
  to {
    stroke-dashoffset: 0;
  }
}

.router-orbit {
  animation: routerSpin 22s linear infinite;
}

.group:hover .router-orbit {
  animation-duration: 7s;
}

@keyframes routerSpin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

.port-sonar {
  animation: sonarPulse 1.8s cubic-bezier(0.215, 0.61, 0.355, 1) infinite;
}

@keyframes sonarPulse {
  0% {
    transform: scale(0.8);
    opacity: 0.7;
  }
  100% {
    transform: scale(2.8);
    opacity: 0;
  }
}

.fault-shockwave {
  animation: shockExpand 0.65s ease-out forwards;
}

@keyframes shockExpand {
  0% {
    transform: scale(0.8);
    opacity: 1;
  }
  100% {
    transform: scale(4.2);
    opacity: 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .aurora-a,
  .aurora-b,
  .conduit-flow,
  .router-orbit,
  .port-sonar,
  .fault-shockwave {
    animation: none !important;
  }
}
</style>
