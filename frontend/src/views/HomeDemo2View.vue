<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useAuthStore, useAppStore } from '@/stores'
import { sanitizeUrl } from '@/utils/url'
import { FeatureFlags, isFeatureFlagEnabled } from '@/utils/featureFlags'
import OmniAtlas3D from '@/components/home-demo-2/OmniAtlas3D.vue'
import RoutingSchematic from '@/components/home-demo-2/RoutingSchematic.vue'
import CacheMorphStage from '@/components/home-demo-3/CacheMorphStage.vue'
import ModelCoverflowGlass from '@/components/home-demo/ModelCoverflowGlass.vue'

const props = withDefaults(
  defineProps<{
    variant?: 'demo2' | 'demo3'
  }>(),
  {
    variant: 'demo2',
  }
)

const authStore = useAuthStore()
const appStore = useAppStore()

const siteName = computed(() => appStore.cachedPublicSettings?.site_name || appStore.siteName || 'OmniAPI')
const siteLogo = computed(() =>
  sanitizeUrl(appStore.cachedPublicSettings?.site_logo || appStore.siteLogo || '', {
    allowRelative: true,
    allowDataUrl: true,
  })
)
const docUrl = computed(() => sanitizeUrl(appStore.cachedPublicSettings?.doc_url || appStore.docUrl || ''))
const apiBaseUrl = computed(() => {
  const configured = appStore.cachedPublicSettings?.api_base_url || appStore.apiBaseUrl || ''
  if (configured.trim()) return configured.trim().replace(/\/+$/, '')
  return typeof window !== 'undefined' ? window.location.origin : 'https://api.omniapi.local'
})

const isAuthenticated = computed(() => authStore.isAuthenticated)
const isAdmin = computed(() => authStore.isAdmin)
const dashboardPath = computed(() => (isAdmin.value ? '/admin/dashboard' : '/dashboard'))
const modelPlazaEnabled = computed(() => isFeatureFlagEnabled(FeatureFlags.modelPlaza))
const modelPlazaRequiresAuth = computed(
  () => appStore.cachedPublicSettings?.model_plaza_require_auth === true
)
const showModelPlazaEntry = computed(
  () => modelPlazaEnabled.value && (isAuthenticated.value || !modelPlazaRequiresAuth.value)
)
const currentYear = computed(() => new Date().getFullYear())

// ==================== Scroll & Pointer 3D Motion Rig ====================
const rootRef = ref<HTMLElement | null>(null)
const navScrolled = ref(false)
const pointerX = ref(0)
const pointerY = ref(0)
const scrollY = ref(0)
const smoothPtrX = ref(0)
const smoothPtrY = ref(0)
const smoothScroll = ref(0)
const prefersReducedMotion = ref(false)
const isTouchDevice = ref(false)

let motionRaf: number | null = null
let revealObserver: IntersectionObserver | null = null
let viewportHeight = 900

function onPointerMove(e: PointerEvent) {
  if (isTouchDevice.value || prefersReducedMotion.value) return
  const vw = Math.max(window.innerWidth, 1)
  const vh = Math.max(window.innerHeight, 1)
  pointerX.value = (e.clientX / vw) * 2 - 1
  pointerY.value = (e.clientY / vh) * 2 - 1
}

function onPointerLeaveWindow() {
  pointerX.value = 0
  pointerY.value = 0
}

function onScroll() {
  scrollY.value = window.scrollY || 0
  navScrolled.value = scrollY.value > 36
  updateStackCards()
}

function onResize() {
  viewportHeight = Math.max(window.innerHeight, 1)
  updateStackCards()
}

function tickMotion() {
  smoothPtrX.value += (pointerX.value - smoothPtrX.value) * 0.065
  smoothPtrY.value += (pointerY.value - smoothPtrY.value) * 0.065
  smoothScroll.value += (scrollY.value - smoothScroll.value) * 0.09
  motionRaf = requestAnimationFrame(tickMotion)
}

const heroProgress = computed(() => Math.min(Math.max(smoothScroll.value / Math.max(viewportHeight, 1), 0), 1.4))

const heroCopyStyle = computed(() => {
  if (prefersReducedMotion.value) return {}
  const ty = smoothScroll.value * 0.12
  const opacity = Math.max(0, 1 - heroProgress.value * 1.15)
  return {
    transform: `translate3d(0, ${ty.toFixed(1)}px, 0)`,
    opacity: opacity.toFixed(3),
  }
})

// ==================== Demo 3 Scrollytelling Globe + Relay GLB + Cache Morph + Network Horizon ====================
const atlasScrollProgress = computed(() => {
  if (props.variant !== 'demo3') return 0
  return Math.min(Math.max(smoothScroll.value / Math.max(viewportHeight * 0.98, 1), 0), 6.6)
})

const cacheMorphProgress = computed(() => {
  if (props.variant !== 'demo3') return 0
  const sp = atlasScrollProgress.value
  // Unfold 0 -> 1 over [1.0, 3.4], hold Beat 04 briefly, then fold cleanly back 1 -> 0 over [3.7, 4.28]
  if (sp <= 3.7) return Math.min(Math.max((sp - 1.0) / 2.4, 0), 1)
  return Math.min(Math.max(1 - (sp - 3.7) / 0.58, 0), 1)
})

const networkHorizonOpacity = computed(() => {
  if (props.variant !== 'demo3') return 0
  const t = Math.min(Math.max((atlasScrollProgress.value - 5.42) / 0.52, 0), 1)
  return t * t * (3 - 2 * t)
})

const CACHE_BEATS = [
  {
    step: '01',
    title: 'Giữ cố định một phiên',
    desc: 'Mọi lượt gọi trong cùng cuộc hội thoại được ghim về đúng tài khoản upstream, tránh mất ngữ cảnh giữa chừng.',
    accent: '#4fffe8',
  },
  {
    step: '02',
    title: 'Tách riêng phần lặp',
    desc: 'System prompt, danh sách công cụ và tài liệu dự án được nhận diện tách biệt với câu hỏi mới nhất của bạn.',
    accent: '#5ab6ff',
  },
  {
    step: '03',
    title: 'Tái sử dụng Prompt Cache',
    desc: 'Bảo toàn TTL 5 phút hoặc 1 giờ trên Anthropic, Responses và Chat Completions để đọc lại ngữ cảnh sẵn có.',
    accent: '#63d8ff',
  },
  {
    step: '04',
    title: 'Nhanh hơn, tiết kiệm hơn',
    desc: 'Phần token đọc lại từ cache chỉ tốn khoảng 10% giá input gốc — tối ưu rõ rệt cho Claude Code, Cursor và Cline.',
    accent: '#ffcf6e',
  },
] as const

const activeCacheBeatIdx = computed(() => {
  if (atlasScrollProgress.value > 3.4) return 3
  const p = cacheMorphProgress.value
  return p < 0.42 ? 0 : p < 0.58 ? 1 : p < 0.8 ? 2 : 3
})
const currentCacheBeat = computed(() => CACHE_BEATS[activeCacheBeatIdx.value])

const DEMO3_PILLARS = [
  {
    title: 'Điều phối tài khoản tự động',
    desc: 'Khi một tài khoản chạm giới hạn hoặc lỗi tạm thời, yêu cầu tự chuyển sang tài khoản còn hạn mức trong cùng nhóm.',
    accent: '#4fffe8',
  },
  {
    title: 'Giữ phiên & tối ưu Prompt Cache',
    desc: 'Sticky session giữ cố định hội thoại dài trên đúng upstream để giảm chi phí token đọc lặp.',
    accent: '#5ab6ff',
  },
  {
    title: 'Một chuẩn API, quản lý tập trung',
    desc: 'Cấp API Key, theo dõi token và giới hạn chi phí cho Claude Code, Cursor, Cline ngay trên một dashboard.',
    accent: '#b08cff',
  },
] as const

const cacheParallaxStyle = computed(() => {
  if (prefersReducedMotion.value) return {}
  const rx = -smoothPtrY.value * 2.6
  const ty = Math.max(-45, Math.min(45, (smoothScroll.value - viewportHeight * 1.75) * -0.06))
  return {
    transform: `perspective(1400px) translate3d(0, ${ty.toFixed(1)}px, 0) rotateX(${rx.toFixed(2)}deg) scale(1.05)`,
  }
})

const globeParallaxStyle = computed(() => {
  if (prefersReducedMotion.value) return {}
  const ty = Math.max(-50, Math.min(50, (smoothScroll.value - viewportHeight * 3.1) * -0.065))
  return {
    transform: `translate3d(0, ${ty.toFixed(1)}px, 0) scale(1.08)`,
  }
})

// ==================== Provider Marquee ====================
const ECOSYSTEM_LOGOS = [
  { name: 'Claude', src: '/model-icons/claude.svg', mono: false },
  { name: 'OpenAI', src: '/model-icons/openai.svg', mono: true },
  { name: 'Gemini', src: '/model-icons/gemini.svg', mono: false },
  { name: 'DeepSeek', src: '/model-icons/deepseek.svg', mono: false },
  { name: 'Grok', src: '/model-icons/grok.svg', mono: true },
  { name: 'Qwen', src: '/model-icons/qwen.svg', mono: false },
  { name: 'Meta Llama', src: '/model-icons/meta.svg', mono: false },
  { name: 'Mistral', src: '/model-icons/mistral.svg', mono: false },
  { name: 'Perplexity', src: '/model-icons/perplexity.svg', mono: true },
  { name: 'Cohere', src: '/model-icons/cohere.svg', mono: false },
]

// ==================== Chapter 3: Interactive Cache Savings Slider ====================
const contextTokensK = ref(400)
const cacheHitPct = 80
const estimatedMonthlyRequests = 1000
const baseInputPricePerM = 5 // USD illustrative estimate
const cachedMultiplier = 0.2

const costWithoutCache = computed(() => {
  const totalM = (contextTokensK.value / 1000) * estimatedMonthlyRequests
  return totalM * baseInputPricePerM
})

const costWithCache = computed(() => {
  const uncachedRatio = 1 - cacheHitPct / 100
  const effectivePrice = baseInputPricePerM * (uncachedRatio + (cacheHitPct / 100) * cachedMultiplier)
  const totalM = (contextTokensK.value / 1000) * estimatedMonthlyRequests
  return totalM * effectivePrice
})

const savingsPercent = computed(() => {
  if (costWithoutCache.value <= 0) return 0
  return Math.round(((costWithoutCache.value - costWithCache.value) / costWithoutCache.value) * 100)
})

const formattedContextLabel = computed(() =>
  contextTokensK.value >= 1000 ? `${(contextTokensK.value / 1000).toFixed(1)}M` : `${contextTokensK.value}K`
)

// ==================== Chapter 5: Subtle Region Beacons ====================
const REGION_BEACONS = [
  { id: 'us', name: 'US-East', latency: '24ms', left: '22%', top: '58%' },
  { id: 'eu', name: 'Frankfurt', latency: '31ms', left: '47%', top: '49%' },
  { id: 'sg', name: 'Singapore', latency: '18ms', left: '72%', top: '63%' },
  { id: 'jp', name: 'Tokyo', latency: '26ms', left: '81%', top: '53%' },
]

// ==================== Chapter 6: Floating Code Stage ====================
const codeTabs = computed(() => [
  {
    id: 'claude-code',
    label: 'Claude Code',
    code: `export ANTHROPIC_BASE_URL="${apiBaseUrl.value}/v1"
export ANTHROPIC_AUTH_TOKEN="sk-omniapi-your-key"

claude -p "Tối ưu pipeline định tuyến streaming SSE"`,
  },
  {
    id: 'python',
    label: 'Python SDK',
    code: `from openai import OpenAI

client = OpenAI(
    base_url="${apiBaseUrl.value}/v1",
    api_key="sk-omniapi-your-key"
)

stream = client.chat.completions.create(
    model="gpt-6.3-astra",
    messages=[{"role": "user", "content": "Xin chào OmniAPI!"}],
    stream=True
)
for chunk in stream:
    print(chunk.choices[0].delta.content or "", end="")`,
  },
  {
    id: 'cursor',
    label: 'Cursor / Cline',
    code: `{
  "api_endpoint": "${apiBaseUrl.value}/v1",
  "api_key": "sk-omniapi-your-key",
  "model": "claude-opus-5-6",
  "sticky_session": true,
  "prompt_cache": "auto"
}`,
  },
  {
    id: 'curl',
    label: 'cURL',
    code: `curl -X POST "${apiBaseUrl.value}/v1/messages" \\
  -H "Authorization: Bearer sk-omniapi-your-key" \\
  -H "anthropic-version: 2023-06-01" \\
  -H "Content-Type: application/json" \\
  -d '{
    "model": "claude-opus-5-6",
    "max_tokens": 1024,
    "stream": true,
    "messages": [{"role": "user", "content": "Ping gateway"}]
  }'`,
  },
])

// ==================== Atlas Live Route Switcher (synced with 3D globe) ====================
const selectedAtlasRoute = ref(-1)

const ATLAS_ROUTES = [
  { id: 4, name: 'OpenAI', city: 'San Francisco', color: '#63ffe4', icon: '/model-icons/openai.svg', mono: true },
  { id: 3, name: 'Anthropic', city: 'Dubai', color: '#ffd294', icon: '/model-icons/claude.svg', mono: false },
  { id: 2, name: 'Google', city: 'Sydney', color: '#45caff', icon: '/model-icons/gemini.svg', mono: false },
  { id: 0, name: 'DeepSeek', city: 'Bắc Kinh', color: '#6ce9ff', icon: '/model-icons/deepseek.svg', mono: false },
  { id: 1, name: 'Meta', city: 'Johannesburg', color: '#a092ff', icon: '/model-icons/meta.svg', mono: false },
  { id: 5, name: 'xAI', city: 'Paris', color: '#92b7ff', icon: '/model-icons/grok.svg', mono: true },
] as const

function selectAtlasRoute(id: number) {
  selectedAtlasRoute.value = selectedAtlasRoute.value === id && id !== -1 ? -1 : id
}

const activeCodeTab = ref('claude-code')
const codeCopied = ref(false)
const copiedCardId = ref<string | null>(null)
const activeStackIdx = ref(0)
const integrateUrlCopied = ref(false)
const isSimulating = ref(false)
const simLines = ref<string[]>([])
const simTabId = ref('claude-code')
let simTimer: ReturnType<typeof setInterval> | null = null
const stackCardRefs: Array<HTMLElement | null> = []
const stackCardProgress = ref([0, 0, 0, 0])

const STACK_ACCENTS = ['#4fffe8', '#5ab6ff', '#b08cff', '#ffcf6e'] as const

function setStackCardRef(idx: number, el: unknown) {
  stackCardRefs[idx] = el instanceof HTMLElement ? el : null
}

function updateStackCards() {
  if (props.variant !== 'demo3' || typeof window === 'undefined' || window.innerWidth < 1024) {
    stackCardProgress.value = [0, 0, 0, 0]
    return
  }
  const vh = Math.max(window.innerHeight, 1)
  let topActive = 0
  const next = [0, 0, 0, 0]
  for (let i = 0; i < 4; i++) {
    const el = stackCardRefs[i]
    if (!el) continue
    const rect = el.getBoundingClientRect()
    if (rect.top <= vh * 0.56) topActive = i
    // Measure how far the NEXT card has risen over card i
    const nextEl = stackCardRefs[i + 1]
    if (nextEl) {
      const nRect = nextEl.getBoundingClientRect()
      const start = vh * 0.88
      const end = 112 + (i + 1) * 24
      next[i] = Math.min(Math.max((start - nRect.top) / Math.max(start - end, 1), 0), 1)
    }
  }
  stackCardProgress.value = next
  activeStackIdx.value = topActive
}

function scrollToStackCard(idx: number) {
  const el = stackCardRefs[idx]
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' })
}

const integrateBaseUrl = computed(() => `${apiBaseUrl.value}/v1`)

const CODE_TAB_META: Record<string, string> = {
  'claude-code': 'env.sh',
  python: 'client.py',
  cursor: 'config.json',
  curl: 'request.sh',
}

interface CodeToken {
  text: string
  cls: string
}

const currentCodeSnippet = computed(
  () => codeTabs.value.find((t) => t.id === activeCodeTab.value)?.code || ''
)

const currentCodeMeta = computed(() => CODE_TAB_META[activeCodeTab.value] || 'code')

function tokenizeCodeLine(line: string): CodeToken[] {
  if (!line.length) return [{ text: ' ', cls: 'text-transparent' }]
  const tokens: CodeToken[] = []
  const pattern =
    /("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\b(?:export|from|import|for|in|curl|claude|print|true|false|POST)\b|-[XHdp]\b|\b(?:base_url|api_key|model|messages|stream|end)\b)/g
  let lastIndex = 0
  let match: RegExpExecArray | null
  while ((match = pattern.exec(line)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({ text: line.slice(lastIndex, match.index), cls: 'text-[#D7E4E7]' })
    }
    const tok = match[0]
    let cls = 'text-[#D7E4E7]'
    if (tok.startsWith('"') || tok.startsWith("'")) {
      cls = 'text-[#E8D5A8]'
    } else if (tok.startsWith('-') || /^(?:base_url|api_key|model|messages|stream|end)$/.test(tok)) {
      cls = 'text-[#93C5FD]'
    } else {
      cls = 'text-primary-300'
    }
    tokens.push({ text: tok, cls })
    lastIndex = pattern.lastIndex
  }
  if (lastIndex < line.length) {
    tokens.push({ text: line.slice(lastIndex), cls: 'text-[#D7E4E7]' })
  }
  return tokens
}

const highlightedCodeLines = computed(() =>
  currentCodeSnippet.value.split('\n').map((line) => tokenizeCodeLine(line))
)

async function copyIntegrateBaseUrl() {
  try {
    await navigator.clipboard.writeText(integrateBaseUrl.value)
    integrateUrlCopied.value = true
    setTimeout(() => {
      integrateUrlCopied.value = false
    }, 1800)
  } catch {
    integrateUrlCopied.value = false
  }
}

async function copyCodeSnippet() {
  try {
    await navigator.clipboard.writeText(currentCodeSnippet.value)
    codeCopied.value = true
    setTimeout(() => {
      codeCopied.value = false
    }, 1800)
  } catch {
    codeCopied.value = false
  }
}

async function copyCardSnippet(id: string, code: string) {
  try {
    await navigator.clipboard.writeText(code)
    copiedCardId.value = id
    setTimeout(() => {
      if (copiedCardId.value === id) copiedCardId.value = null
    }, 1800)
  } catch {
    copiedCardId.value = null
  }
}

function getSimLineClass(line: string): string {
  if (line.startsWith('✓')) return 'text-teal-300'
  if (line.trimStart().startsWith('"')) return 'text-[#F1F5F4]'
  return 'text-[#8DA0A6]'
}

function runStreamDemo(tabId?: string) {
  if (isSimulating.value) return
  if (simTimer) clearInterval(simTimer)
  simTabId.value = tabId || activeCodeTab.value
  isSimulating.value = true
  simLines.value = []

  const frames = [
    `→ POST ${apiBaseUrl.value}/v1/messages  [model: claude-opus-5-6]`,
    `· AUTH   key sk-omniapi… hợp lệ  |  sticky-session: locked`,
    `· ROUTE  Pool A (#02) · TTFT 19ms · cache_read_ratio: 0.82`,
    `  200 OK — streaming SSE tokens…`,
    `  "Chào bạn — OmniAPI đã kết nối thành công qua luồng quang học ổn định."`,
    `✓ DONE   142 tokens · 82% prompt cache hit · failover sẵn sàng`,
  ]

  let i = 0
  simTimer = setInterval(() => {
    if (i < frames.length) {
      simLines.value.push(frames[i])
      i++
    } else {
      if (simTimer) clearInterval(simTimer)
      simTimer = null
      isSimulating.value = false
    }
  }, 340)
}

function ensureDemoFonts() {
  if (typeof document === 'undefined') return
  const baseId = 'omni-demo-google-fonts'
  if (!document.getElementById(baseId)) {
    const link = document.createElement('link')
    link.id = baseId
    link.rel = 'stylesheet'
    link.href =
      'https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap'
    document.head.appendChild(link)
  }
}

function setupScrollReveals() {
  const root = rootRef.value
  if (!root) return
  const targets = root.querySelectorAll<HTMLElement>('[data-reveal]')
  if (prefersReducedMotion.value || typeof IntersectionObserver === 'undefined') {
    targets.forEach((el) => el.classList.add('is-revealed'))
    return
  }

  revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed')
          revealObserver?.unobserve(entry.target)
        }
      })
    },
    { threshold: 0.14, rootMargin: '0px 0px -48px 0px' }
  )

  targets.forEach((el) => revealObserver?.observe(el))
}

onMounted(() => {
  ensureDemoFonts()
  authStore.checkAuth()
  if (!appStore.publicSettingsLoaded) {
    appStore.fetchPublicSettings()
  }

  prefersReducedMotion.value = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
  isTouchDevice.value = window.matchMedia?.('(hover: none) and (pointer: coarse)').matches ?? false
  viewportHeight = Math.max(window.innerHeight, 1)
  scrollY.value = window.scrollY || 0
  smoothScroll.value = scrollY.value
  navScrolled.value = scrollY.value > 36

  window.addEventListener('pointermove', onPointerMove, { passive: true })
  document.addEventListener('pointerleave', onPointerLeaveWindow)
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', onResize, { passive: true })

  if (!prefersReducedMotion.value) {
    motionRaf = requestAnimationFrame(tickMotion)
  }

  setupScrollReveals()
})

onBeforeUnmount(() => {
  if (motionRaf !== null) cancelAnimationFrame(motionRaf)
  if (simTimer) clearInterval(simTimer)
  revealObserver?.disconnect()
  window.removeEventListener('pointermove', onPointerMove)
  document.removeEventListener('pointerleave', onPointerLeaveWindow)
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('resize', onResize)
})
</script>

<template>
  <div ref="rootRef" class="demo-cinema relative min-h-screen w-full overflow-x-clip bg-[#060A0D] text-[#F1F5F4]">
    <!-- ================================================================ -->
    <!-- FLOATING MINIMAL GLASS HEADER                                    -->
    <!-- ================================================================ -->
    <header
      class="fixed inset-x-0 top-0 z-50 w-full transition-all duration-500"
      :class="
        navScrolled
          ? 'border-b border-white/10 bg-[#060A0D]/80 backdrop-blur-2xl'
          : 'border-b border-transparent bg-gradient-to-b from-[#060A0D]/75 to-transparent'
      "
    >
      <nav class="flex w-full items-center justify-between gap-4 px-5 py-4 sm:px-8 lg:px-14">
        <!-- Brand -->
        <router-link :to="props.variant === 'demo3' ? '/home-demo-3' : '/home-demo-2'" class="flex shrink-0 items-center gap-3 group">
          <div class="flex h-9 w-9 items-center justify-center overflow-hidden rounded-xl border border-white/15 bg-[#0C1419]/80 p-1.5 backdrop-blur-md transition-colors group-hover:border-teal-400/50">
            <img :src="siteLogo || '/logo.svg'" alt="OmniAPI" class="h-full w-full object-contain" />
          </div>
          <div class="flex items-center gap-2.5">
            <span class="text-base font-semibold tracking-tight text-[#EEF4FC]">{{ siteName }}</span>
            <span class="hidden rounded-md border border-primary-400/30 bg-primary-500/10 px-2 py-0.5 font-mono text-[10px] tracking-wider uppercase text-primary-300 sm:inline-block">
              {{ props.variant === 'demo3' ? 'Demo 3 · Satellite' : 'Demo 2 · Atlas' }}
            </span>
          </div>
        </router-link>

        <!-- Chapter Links (Desktop) -->
        <div class="hidden items-center gap-7 text-xs font-medium tracking-wide text-[#93A3A8] lg:flex">
          <a :href="props.variant === 'demo3' ? '#satellite' : '#routing'" class="transition-colors hover:text-[#F1F5F4]">Định tuyến</a>
          <a href="#cache" class="transition-colors hover:text-[#F1F5F4]">Cache</a>
          <a href="#models" class="transition-colors hover:text-[#F1F5F4]">Mô hình</a>
          <a href="#network" class="transition-colors hover:text-[#F1F5F4]">Mạng lưới</a>
          <a href="#integrate" class="transition-colors hover:text-[#F1F5F4]">Tích hợp</a>
        </div>

        <!-- Actions -->
        <div class="flex shrink-0 items-center gap-2.5 sm:gap-3">
          <router-link
            :to="props.variant === 'demo3' ? '/home-demo-2#routing' : '/home-demo-3#satellite'"
            class="hidden items-center gap-1.5 rounded-full border border-primary-400/35 bg-primary-500/10 px-3.5 py-1.5 text-xs font-medium text-primary-200 transition-all hover:border-primary-300/60 hover:text-white sm:inline-flex"
          >
            <span>{{ props.variant === 'demo3' ? 'So với Demo 2' : 'Demo 3' }}</span>
          </router-link>
          <router-link
            to="/home-demo"
            class="hidden items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-[#CBD5E1] transition-all hover:border-white/30 hover:text-white sm:inline-flex"
          >
            <span>Demo 1</span>
          </router-link>
          <router-link
            to="/home"
            class="hidden items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-[#CBD5E1] transition-all hover:border-white/30 hover:text-white sm:inline-flex"
          >
            <span>Bản gốc</span>
          </router-link>
          <router-link
            v-if="showModelPlazaEntry"
            to="/model-plaza"
            class="hidden rounded-full px-3 py-1.5 text-xs font-medium text-[#93A3A8] transition-colors hover:text-white md:inline-block"
          >
            Bảng giá
          </router-link>
          <router-link
            :to="isAuthenticated ? dashboardPath : '/login'"
            class="inline-flex items-center gap-2 rounded-lg bg-[#EEF4FC] px-4 py-2 text-xs font-medium text-[#030816] transition-colors duration-200 hover:bg-primary-300"
          >
            <span>{{ isAuthenticated ? 'Dashboard' : 'Đăng nhập' }}</span>
          </router-link>
        </div>
      </nav>
    </header>

    <!-- ================================================================ -->
    <!-- DEMO 3: OLD ATLAS 3D GLOBE + RELAY GLB + HALO 3D OPTICAL ROUTER  -->
    <!-- ================================================================ -->
    <template v-if="props.variant === 'demo3'">
      <div id="sky" class="relative w-full bg-[#010419]">
        <!-- Single persistent WebGL 2 OmniAtlas3D globe + real 3D OmniAPI-Relay.glb overlay -->
        <div class="sticky top-0 z-0 h-screen w-full overflow-hidden">
          <OmniAtlas3D
            v-model:selected-route="selectedAtlasRoute"
            scrolly-mode
            :scroll-progress="atlasScrollProgress"
            hide-provider-bar
          />
          <!-- 7-layer glass cache stack (Context_globe hidden so our OmniAtlas3D globe morphs into it!) -->
          <CacheMorphStage :progress="cacheMorphProgress" />
          <div
            class="pointer-events-none absolute inset-0 transition-opacity duration-500"
            :style="{
              opacity: Math.max(0, 1 - atlasScrollProgress * 1.4),
              background:
                'linear-gradient(90deg, rgba(2,7,20,0.84) 0%, rgba(2,7,20,0.48) 36%, rgba(2,7,20,0.04) 58%, transparent 100%)',
            }"
          ></div>
          <div
            class="pointer-events-none absolute inset-0 transition-opacity duration-500"
            :style="{
              opacity:
                atlasScrollProgress <= 1
                  ? Math.min(1, Math.max(0, (atlasScrollProgress - 0.35) * 1.6))
                  : Math.max(0, 1 - (atlasScrollProgress - 1) * 2.5),
              background:
                'linear-gradient(270deg, rgba(6,10,13,0.9) 0%, rgba(6,10,13,0.68) 36%, rgba(6,10,13,0.06) 60%, transparent 100%)',
            }"
          ></div>
          <div
            class="pointer-events-none absolute inset-0 transition-opacity duration-500"
            :style="{
              opacity:
                atlasScrollProgress <= 3.7
                  ? Math.min(1, Math.max(0, (atlasScrollProgress - 1.05) * 2.2))
                  : Math.max(0, 1 - (atlasScrollProgress - 3.7) / 0.55),
              background:
                'linear-gradient(90deg, rgba(2,7,20,0.9) 0%, rgba(2,7,20,0.62) 34%, rgba(2,7,20,0.04) 56%, transparent 100%)',
            }"
          ></div>
          <div
            class="pointer-events-none absolute inset-0 transition-opacity duration-500"
            :style="{
              opacity: Math.min(1, Math.max(0, (atlasScrollProgress - 5.05) / 0.7)),
              background:
                'linear-gradient(180deg, rgba(2,6,18,0.92) 0%, rgba(2,6,18,0.68) 28%, rgba(2,6,18,0.16) 52%, rgba(4,8,14,0.9) 100%)',
            }"
          ></div>
          <div
            class="pointer-events-none absolute inset-0"
            style="background: linear-gradient(180deg, rgba(2,7,20,0.38) 0%, transparent 18%, transparent 82%, rgba(5,9,12,0.96) 100%)"
          ></div>
        </div>

        <!-- Overlaid Scroll Chapters (let pointer pass through to draggable 3D globe) -->
        <div class="pointer-events-none relative z-10 -mt-[100vh]">
          <!-- Chapter 1: Original Atlas Hero -->
          <section class="flex min-h-screen w-full flex-col justify-between">
            <div class="h-20 shrink-0"></div>

            <div
              class="my-auto w-full px-6 pt-6 pb-24 sm:px-10 sm:pb-20 lg:px-14 lg:py-10 xl:px-20 will-change-transform"
              :style="heroCopyStyle"
            >
              <div class="atlas-hero-copy pointer-events-auto max-w-[540px]">
                <h1 class="text-[clamp(2.35rem,3.9vw,3.6rem)] font-semibold leading-[1.09] tracking-[-0.035em] text-[#F1F5F4]">
                  Điều phối mọi mô hình AI qua một cổng duy nhất.
                </h1>
                <p class="mt-4 max-w-[460px] text-[15px] leading-[1.68] text-[#9AAFB4]">
                  Cuộn xuống để xem địa cầu lăn theo và vệ tinh OmniAPI Relay truyền sóng trực tiếp xuống hub Hà Nội.
                </p>

                <div class="mt-7 flex flex-wrap items-center gap-5">
                  <router-link
                    :to="isAuthenticated ? dashboardPath : '/register'"
                    class="inline-flex items-center justify-center rounded-lg bg-primary-500 px-5 py-2.5 text-[13.5px] font-semibold text-[#031211] transition-colors duration-200 hover:bg-primary-400"
                  >
                    {{ isAuthenticated ? 'Mở Dashboard' : 'Tạo API key' }}
                  </router-link>
                  <a
                    href="#satellite"
                    class="group inline-flex items-center gap-1.5 text-[13.5px] font-medium text-[#C7D6D9] transition-colors duration-200 hover:text-primary-300"
                  >
                    <span>Xem vệ tinh truyền sóng</span>
                    <span class="transition-transform duration-200 group-hover:translate-y-0.5" aria-hidden="true">&darr;</span>
                  </a>
                </div>

                <div class="mt-9 border-t border-white/10 pt-5">
                  <div class="mb-3 flex items-center justify-between gap-4">
                    <span class="font-mono text-[11px] tracking-wide text-[#7E949A]">Tuyến trực tiếp từ Hà Nội</span>
                    <button
                      type="button"
                      class="font-mono text-[11px] transition-colors"
                      :class="selectedAtlasRoute === -1 ? 'text-primary-300' : 'text-[#7E949A] hover:text-[#F1F5F4]'"
                      @click="selectAtlasRoute(-1)"
                    >
                      {{ selectedAtlasRoute === -1 ? 'Đang xem tất cả (6)' : 'Xem tất cả (6)' }}
                    </button>
                  </div>

                  <div class="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    <button
                      v-for="route in ATLAS_ROUTES"
                      :key="route.id"
                      type="button"
                      class="group flex flex-col items-start rounded-lg border px-3 py-2.5 text-left backdrop-blur-md transition-all duration-200"
                      :class="
                        selectedAtlasRoute === route.id
                          ? 'border-primary-400/70 bg-primary-500/15'
                          : 'border-white/10 bg-[#060D17]/65 hover:border-white/25 hover:bg-[#0A1522]/80'
                      "
                      :aria-pressed="selectedAtlasRoute === route.id"
                      @click="selectAtlasRoute(route.id)"
                    >
                      <div class="flex w-full items-center justify-between gap-2">
                        <div class="flex min-w-0 items-center gap-2">
                          <img
                            :src="route.icon"
                            :alt="route.name"
                            class="h-4 w-4 shrink-0 object-contain opacity-90"
                            :class="{ 'brightness-0 invert': route.mono }"
                          />
                          <span class="truncate text-[12.5px] font-medium text-[#D4E0E3] group-hover:text-white">
                            {{ route.name }}
                          </span>
                        </div>
                        <span class="h-1.5 w-1.5 shrink-0 rounded-full" :style="{ backgroundColor: route.color }" aria-hidden="true"></span>
                      </div>
                      <span class="mt-1.5 font-mono text-[10.5px] text-[#7E949A]">{{ route.city }}</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <!-- Chapter 2: Real OmniAPI Product Capabilities -->
          <section id="satellite" class="flex min-h-screen w-full items-end px-6 pb-20 pt-24 sm:px-10 lg:items-center lg:justify-end lg:px-10 lg:pb-16 xl:px-12">
            <div class="pointer-events-auto w-full max-w-[500px] lg:w-[42vw] lg:max-w-[540px]">
              <p class="font-mono text-[11px] uppercase tracking-[0.22em] text-[#7DD3D8]">
                Cổng AI hợp nhất
              </p>
              <h2 class="mt-3 text-[clamp(2rem,2.9vw,2.85rem)] font-semibold leading-[1.1] tracking-[-0.034em] text-[#F1F5F4]">
                <span class="block">Một API Key.</span>
                <span class="block sm:whitespace-nowrap">Kết nối mọi mô hình.</span>
              </h2>
              <p class="mt-4 text-[14.5px] leading-[1.68] text-[#96ABB1]">
                Gom tài khoản Claude, OpenAI, Gemini và DeepSeek về cùng một endpoint — cắm thẳng vào Claude Code, Cursor, Cline hay SDK hiện có.
              </p>

              <!-- 3 real OmniAPI product pillars (clean hairline list, zero fake metrics) -->
              <div class="mt-8 divide-y divide-white/[0.08] border-y border-white/[0.08]">
                <div
                  v-for="item in DEMO3_PILLARS"
                  :key="item.title"
                  class="flex items-start gap-3.5 py-4"
                >
                  <span
                    class="mt-2 h-1.5 w-1.5 shrink-0 rounded-full"
                    :style="{ backgroundColor: item.accent, boxShadow: `0 0 10px ${item.accent}aa` }"
                    aria-hidden="true"
                  ></span>
                  <div>
                    <h3 class="text-[14.5px] font-semibold text-[#EEF4F4]">
                      {{ item.title }}
                    </h3>
                    <p class="mt-1 text-[13px] leading-[1.6] text-[#8DA3A9]">
                      {{ item.desc }}
                    </p>
                  </div>
                </div>
              </div>

              <!-- Real product actions -->
              <div class="mt-7 flex flex-wrap items-center gap-5">
                <router-link
                  :to="isAuthenticated ? dashboardPath : '/register'"
                  class="inline-flex items-center justify-center rounded-lg bg-[#4FFFE8] px-5 py-2.5 text-[13.5px] font-semibold text-[#031614] transition-colors hover:bg-[#82fff0]"
                >
                  {{ isAuthenticated ? 'Mở Dashboard' : 'Tạo API key' }}
                </router-link>
                <a
                  href="#cache"
                  class="group inline-flex items-center gap-1.5 text-[13.5px] font-medium text-[#C7D6D9] transition-colors hover:text-[#4FFFE8]"
                >
                  <span>Xem Prompt Cache 3D</span>
                  <span class="transition-transform duration-200 group-hover:translate-y-0.5" aria-hidden="true">&darr;</span>
                </a>
              </div>
            </div>
          </section>

          <!-- Chapter 3: Prompt Cache & Sticky Session narrative synced with 3D morph -->
          <section
            id="cache"
            class="flex min-h-[280vh] w-full items-start px-6 pb-32 pt-[24vh] sm:px-10 lg:px-14 xl:px-20"
          >
            <div class="pointer-events-auto sticky top-[30vh] w-full max-w-[460px] lg:ml-[6%] xl:ml-[9%]">
              <p class="font-mono text-[11px] uppercase tracking-[0.22em] text-[#5CE4FF]/90">
                Sticky Session &amp; Prompt Cache · {{ currentCacheBeat.step }}/04
              </p>
              <h2 class="mt-3 text-[clamp(1.9rem,2.7vw,2.65rem)] font-semibold leading-[1.12] tracking-[-0.032em] text-[#F1F5F4]">
                {{ currentCacheBeat.title }}
              </h2>
              <p class="mt-4 text-[14.5px] leading-[1.7] text-[#9FB4BA]">
                {{ currentCacheBeat.desc }}
              </p>
              <div class="mt-7 flex items-center gap-2" aria-hidden="true">
                <span
                  v-for="(beat, idx) in CACHE_BEATS"
                  :key="beat.step"
                  class="block h-[3px] rounded-full transition-all duration-300"
                  :class="activeCacheBeatIdx === idx ? 'w-11' : 'w-6 bg-white/20'"
                  :style="
                    activeCacheBeatIdx === idx
                      ? { backgroundColor: beat.accent, boxShadow: `0 0 12px ${beat.accent}88` }
                      : undefined
                  "
                ></span>
              </div>
              <p class="mt-6 font-mono text-[11px] text-[#7E949A]">
                {{ cacheMorphProgress > 0.8 ? 'Cuộn xuống để gom lại thành mạng lưới toàn cầu ↓' : 'Cuộn xuống để xem tiếp ↓' }}
              </p>
            </div>
          </section>

          <!-- Chapter 4: First reassemble into complete globe & hold, THEN zoom into panoramic horizon -->
          <section class="relative min-h-[260vh] w-full">
            <!-- Anchor placed right where the horizon zoom finishes so navbar #network lands on the headline -->
            <span id="network" class="pointer-events-none absolute left-0 top-[100vh] h-px w-px" aria-hidden="true"></span>
            <div
              class="sticky top-0 flex h-screen w-full flex-col justify-between px-6 pb-10 pt-20 transition-opacity duration-200 sm:px-10 lg:pb-12 lg:pt-[11vh]"
              :style="{ opacity: networkHorizonOpacity }"
            >
              <div class="relative mx-auto max-w-4xl text-center">
                <div
                  class="pointer-events-none absolute -inset-x-12 -inset-y-8 -z-10"
                  style="background: radial-gradient(ellipse at center, rgba(2,6,18,0.88) 0%, rgba(2,6,18,0.58) 48%, transparent 78%)"
                  aria-hidden="true"
                ></div>
                <p
                  class="mb-3 font-mono text-[11px] font-medium tracking-[0.22em] uppercase text-[#8EF4FF]"
                  style="text-shadow: 0 2px 14px rgba(1,4,16,0.95)"
                >
                  Mạng lưới đa vùng
                </p>
                <h2
                  class="text-[clamp(1.95rem,3.6vw,3.15rem)] font-semibold leading-[1.12] tracking-[-0.03em] text-white"
                  style="text-shadow: 0 2px 24px rgba(1,4,16,0.92)"
                >
                  Luôn chọn đường đi nhanh nhất.
                </h2>
                <p
                  class="mx-auto mt-4 max-w-2xl text-[15px] leading-[1.7] text-[#E2EDF4]"
                  style="text-shadow: 0 1px 16px rgba(1,4,16,0.95)"
                >
                  Hỗ trợ triển khai đa vùng, streaming HTTP/SSE, WebSocket Responses và cô lập tài khoản tự động theo sức khỏe upstream.
                </p>
              </div>

              <div class="mx-auto mt-auto grid w-full max-w-6xl grid-cols-2 gap-8 border-t border-white/20 pt-7 text-center sm:grid-cols-4">
                <div>
                  <div class="font-mono text-3xl font-semibold tracking-tight text-white tabular-nums">&lt; 30ms</div>
                  <div class="mt-1 text-xs text-[#C8D6DC]">Chuyển mạch dự phòng</div>
                </div>
                <div>
                  <div class="font-mono text-3xl font-semibold tracking-tight text-white tabular-nums">99.99%</div>
                  <div class="mt-1 text-xs text-[#C8D6DC]">Sẵn sàng vận hành</div>
                </div>
                <div>
                  <div class="font-mono text-3xl font-semibold tracking-tight text-white tabular-nums">50+</div>
                  <div class="mt-1 text-xs text-[#C8D6DC]">Mô hình AI hàng đầu</div>
                </div>
                <div>
                  <div class="font-mono text-3xl font-semibold tracking-tight text-white tabular-nums">0-Log</div>
                  <div class="mt-1 text-xs text-[#C8D6DC]">Bảo mật dữ liệu gốc</div>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </template>

    <!-- ================================================================ -->
    <!-- DEMO 2: STANDARD HERO + MARQUEE + SCHEMATIC                      -->
    <!-- ================================================================ -->
    <template v-else>
      <section class="relative flex min-h-screen w-full flex-col justify-between overflow-hidden bg-[#010419]">
        <!-- Edge-to-edge interactive WebGL 2 OmniAPI Atlas 3D globe -->
        <div class="absolute inset-0 overflow-hidden">
          <OmniAtlas3D v-model:selected-route="selectedAtlasRoute" hide-provider-bar />
          <!-- Atmospheric left fade for contrast (keeps globe crisp & draggable) -->
          <div
            class="pointer-events-none absolute inset-0"
            style="background: linear-gradient(90deg, rgba(2,7,20,0.86) 0%, rgba(2,7,20,0.52) 34%, rgba(2,7,20,0.05) 56%, transparent 100%)"
          ></div>
          <div
            class="pointer-events-none absolute inset-0"
            style="background: linear-gradient(180deg, rgba(2,7,20,0.42) 0%, transparent 20%, transparent 78%, #060A0D 100%)"
          ></div>
        </div>

        <!-- Spacer for fixed header -->
        <div class="pointer-events-none h-20 shrink-0"></div>

        <!-- Integrated Hero Copy + Live Interactive Atlas Route Matrix -->
        <div
          class="pointer-events-none relative z-10 my-auto w-full px-6 pt-6 pb-24 sm:px-10 sm:pb-20 lg:px-14 lg:py-10 xl:px-20 will-change-transform"
          :style="heroCopyStyle"
        >
          <div class="atlas-hero-copy pointer-events-auto max-w-[540px]">
            <h1
              class="text-[clamp(2.35rem,3.9vw,3.6rem)] font-semibold leading-[1.09] tracking-[-0.035em] text-[#F1F5F4]"
            >
              Điều phối mọi mô hình AI qua một cổng duy nhất.
            </h1>

            <p class="mt-4 max-w-[460px] text-[15px] leading-[1.68] text-[#9AAFB4]">
              Tập trung khóa API, cân bằng tải tài khoản và giữ ngữ cảnh cache xuyên suốt. Bấm vào từng nhà cung cấp bên dưới để xoay trực tiếp tuyến kết nối trên địa cầu.
            </p>

            <div class="mt-7 flex flex-wrap items-center gap-5">
              <router-link
                :to="isAuthenticated ? dashboardPath : '/register'"
                class="inline-flex items-center justify-center rounded-lg bg-primary-500 px-5 py-2.5 text-[13.5px] font-semibold text-[#031211] transition-colors duration-200 hover:bg-primary-400"
              >
                {{ isAuthenticated ? 'Mở Dashboard' : 'Tạo API key' }}
              </router-link>

              <a
                href="#routing"
                class="group inline-flex items-center gap-1.5 text-[13.5px] font-medium text-[#C7D6D9] transition-colors duration-200 hover:text-primary-300"
              >
                <span>Xem kiến trúc</span>
                <span class="transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true">&rarr;</span>
              </a>
            </div>

            <!-- Interactive 2×3 Live Route Switcher (bi-directionally synced with Atlas 3D globe) -->
            <div class="mt-9 border-t border-white/10 pt-5">
              <div class="mb-3 flex items-center justify-between gap-4">
                <span class="font-mono text-[11px] tracking-wide text-[#7E949A]">
                  Tuyến trực tiếp từ Hà Nội
                </span>
                <button
                  type="button"
                  class="font-mono text-[11px] transition-colors"
                  :class="
                    selectedAtlasRoute === -1
                      ? 'text-primary-300'
                      : 'text-[#7E949A] hover:text-[#F1F5F4]'
                  "
                  @click="selectAtlasRoute(-1)"
                >
                  {{ selectedAtlasRoute === -1 ? 'Đang xem tất cả (6)' : 'Xem tất cả (6)' }}
                </button>
              </div>

              <div class="grid grid-cols-2 gap-2 sm:grid-cols-3">
                <button
                  v-for="route in ATLAS_ROUTES"
                  :key="route.id"
                  type="button"
                  class="group flex flex-col items-start rounded-lg border px-3 py-2.5 text-left backdrop-blur-md transition-all duration-200"
                  :class="
                    selectedAtlasRoute === route.id
                      ? 'border-primary-400/70 bg-primary-500/15'
                      : 'border-white/10 bg-[#060D17]/65 hover:border-white/25 hover:bg-[#0A1522]/80'
                  "
                  :aria-pressed="selectedAtlasRoute === route.id"
                  :title="`Hà Nội → ${route.city}`"
                  @click="selectAtlasRoute(route.id)"
                >
                  <div class="flex w-full items-center justify-between gap-2">
                    <div class="flex min-w-0 items-center gap-2">
                      <img
                        :src="route.icon"
                        :alt="route.name"
                        class="h-4 w-4 shrink-0 object-contain opacity-90"
                        :class="{ 'brightness-0 invert': route.mono }"
                      />
                      <span
                        class="truncate text-[12.5px] font-medium transition-colors"
                        :class="
                          selectedAtlasRoute === route.id
                            ? 'text-[#F1F5F4]'
                            : 'text-[#D4E0E3] group-hover:text-white'
                        "
                      >
                        {{ route.name }}
                      </span>
                    </div>
                    <span
                      class="h-1.5 w-1.5 shrink-0 rounded-full"
                      :style="{ backgroundColor: route.color }"
                      aria-hidden="true"
                    ></span>
                  </div>
                  <span class="mt-1.5 font-mono text-[10.5px] text-[#7E949A]">
                    {{ route.city }}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </template>

    <!-- ================================================================ -->
    <!-- FULL-BLEED INFINITE PROVIDER MARQUEE                             -->
    <!-- ================================================================ -->
    <section
      v-if="props.variant !== 'demo3'"
      id="ecosystem"
      class="relative w-full overflow-hidden border-y border-white/10 bg-[#080E12] py-7"
    >
      <div class="pointer-events-none absolute inset-y-0 left-0 z-10 w-24 bg-gradient-to-r from-[#080E12] to-transparent sm:w-44"></div>
      <div class="pointer-events-none absolute inset-y-0 right-0 z-10 w-24 bg-gradient-to-l from-[#080E12] to-transparent sm:w-44"></div>

      <div class="marquee-track flex w-max items-center gap-12 sm:gap-16">
        <template v-for="loop in 2" :key="`loop-${loop}`">
          <div
            v-for="item in ECOSYSTEM_LOGOS"
            :key="`${loop}-${item.name}`"
            class="flex shrink-0 items-center gap-3 opacity-60 transition-opacity duration-300 hover:opacity-100"
          >
            <img
              :src="item.src"
              :alt="item.name"
              class="h-6 w-6 object-contain"
              :class="{ 'brightness-0 invert': item.mono }"
            />
            <span class="text-sm font-medium tracking-wide text-[#CBD5E1]">{{ item.name }}</span>
          </div>
        </template>
      </div>
    </section>

    <!-- Demo 2 routing section -->
    <RoutingSchematic
      v-if="props.variant !== 'demo3'"
      :site-logo="siteLogo || '/logo.svg'"
      :site-name="siteName"
    />

    <!-- ================================================================ -->
    <!-- CHAPTER 3: CACHE VAULT (Demo 2 only; Demo 3 uses horizon stage)  -->
    <!-- ================================================================ -->
    <section
      v-if="props.variant !== 'demo3'"
      id="cache"
      class="relative flex min-h-[700px] w-full items-center overflow-hidden bg-[#060A0D] py-24 lg:min-h-[760px]"
    >
      <!-- Edge-to-edge 3D glass plates artwork anchored right -->
      <div class="pointer-events-none absolute inset-0 overflow-hidden">
        <img
          src="/home-demo/chapter-cache-vault.jpg"
          alt="Các lớp kính thạch anh mô phỏng bộ nhớ đệm Prompt Cache 3D"
          class="h-full w-full object-cover object-right opacity-75 will-change-transform lg:opacity-95"
          :style="cacheParallaxStyle"
          loading="lazy"
        />
        <div
          class="absolute inset-0"
          style="background: linear-gradient(270deg, rgba(6,10,13,0.08) 0%, rgba(6,10,13,0.45) 45%, rgba(6,10,13,0.92) 74%, rgba(6,10,13,0.98) 100%)"
        ></div>
        <div
          class="absolute inset-0"
          style="background: linear-gradient(180deg, #060A0D 0%, transparent 18%, transparent 82%, #060A0D 100%)"
        ></div>
      </div>

      <div class="relative z-10 w-full px-6 sm:px-10 lg:px-16 xl:px-24">
        <div class="max-w-xl" data-reveal>
          <p class="mb-4 font-mono text-[11px] tracking-[0.2em] uppercase text-teal-300/90">
            Sticky Session &amp; Prompt Cache
          </p>
          <h2 class="text-3xl font-semibold leading-[1.12] tracking-[-0.03em] text-[#F1F5F4] sm:text-5xl">
            Lưu giữ ngữ cảnh.<br />Cắt giảm tới 80% chi phí.
          </h2>
          <p class="mt-5 text-base leading-[1.7] text-[#A8B7BC]">
            Các tầng ngữ cảnh lớn luôn được ghim đúng phiên, bảo toàn TTL bộ nhớ đệm 5m / 1h xuyên suốt cả Anthropic, Responses và Chat Completions mà không mất dữ liệu token.
          </p>

          <!-- Interactive Cache Savings Estimator -->
          <div class="mt-9 rounded-2xl border border-white/10 bg-[#0C1419]/75 p-6 backdrop-blur-xl">
            <div class="mb-4 flex items-center justify-between font-mono text-xs">
              <span class="text-[#93A3A8]">Kích thước ngữ cảnh / request</span>
              <span class="text-sm font-semibold text-teal-300 tabular-nums">{{ formattedContextLabel }} tokens</span>
            </div>

            <input
              v-model.number="contextTokensK"
              type="range"
              min="100"
              max="1000"
              step="50"
              aria-label="Chọn số lượng tokens ngữ cảnh"
              class="demo-range w-full cursor-pointer"
            />

            <div class="mt-6 grid grid-cols-3 gap-4 border-t border-white/10 pt-5 font-mono tabular-nums">
              <div>
                <div class="text-[10px] uppercase tracking-wider text-[#93A3A8]">Không cache</div>
                <div class="mt-1 text-lg text-[#93A3A8] line-through decoration-white/30">
                  ${{ costWithoutCache.toFixed(0) }}
                </div>
              </div>
              <div>
                <div class="text-[10px] uppercase tracking-wider text-teal-300/90">Với OmniAPI</div>
                <div class="mt-1 text-lg font-semibold text-[#F1F5F4]">
                  ${{ costWithCache.toFixed(0) }}
                </div>
              </div>
              <div class="text-right">
                <div class="text-[10px] uppercase tracking-wider text-[#93A3A8]">Tiết kiệm</div>
                <div class="mt-1 text-lg font-semibold text-teal-300">−{{ savingsPercent }}%</div>
              </div>
            </div>
            <p class="mt-3 text-[11px] text-[#7F9096]">
              * Ước tính minh họa cho 1.000 lượt gọi với tỷ lệ cache hit 80% trên mô hình 1M context.
            </p>
          </div>
        </div>
      </div>
    </section>

    <!-- ================================================================ -->
    <!-- CHAPTER 4: INTERACTIVE 3D MODEL COVERFLOW GALLERY                -->
    <!-- ================================================================ -->
    <section
      id="models"
      class="relative w-full overflow-hidden py-24 lg:py-28"
      :style="
        props.variant === 'demo3'
          ? {
              background:
                'radial-gradient(ellipse 70% 44% at 50% 58%, rgba(22,82,148,0.22) 0%, transparent 72%), linear-gradient(180deg, #020612 0%, #030a1a 38%, #040b16 74%, #060a0d 100%)',
            }
          : undefined
      "
      :class="props.variant === 'demo3' ? '' : 'bg-[#060A0D]'"
    >
      <div class="mx-auto max-w-4xl px-6 text-center">
        <p class="mb-4 font-mono text-[11px] tracking-[0.22em] uppercase text-[#7BE8FF]/90">
          Hệ sinh thái mô hình
        </p>
        <h2 class="text-[clamp(2rem,3.4vw,3.1rem)] font-semibold leading-[1.12] tracking-[-0.03em] text-white">
          Lựa chọn chiều sâu theo từng tác vụ.
        </h2>
        <p class="mx-auto mt-4 max-w-2xl text-[15px] leading-[1.7] text-[#AFC0CC]">
          Kéo ngang, bấm mũi tên hoặc nhấn phím điều hướng để xoay qua các mô hình flagship đang hỗ trợ sẵn.
        </p>
      </div>

      <div class="mt-10" data-reveal>
        <ModelCoverflowGlass
          :show-model-plaza-entry="showModelPlazaEntry"
          card-backdrop-url="/home-demo/silk-glass-wave.jpg"
        />
      </div>
    </section>

    <!-- ================================================================ -->
    <!-- CHAPTER 5: FULL-BLEED PANORAMIC GLOBAL NETWORK (Demo 2 only)     -->
    <!-- ================================================================ -->
    <section
      v-if="props.variant !== 'demo3'"
      id="network"
      class="relative flex min-h-[640px] w-full flex-col justify-between overflow-hidden bg-[#060A0D] py-20 lg:min-h-[720px]"
    >
      <!-- Edge-to-edge planetary horizon -->
      <div class="pointer-events-none absolute inset-0 overflow-hidden">
        <img
          src="/home-demo/chapter-global-network.jpg"
          alt="Đường chân trời mạng lưới AI toàn cầu 3D"
          class="h-full w-full object-cover object-center opacity-85 will-change-transform"
          :style="globeParallaxStyle"
          loading="lazy"
        />
        <div
          class="absolute inset-0"
          style="background: linear-gradient(180deg, #060A0D 0%, rgba(6,10,13,0.45) 28%, rgba(6,10,13,0.08) 55%, rgba(6,10,13,0.88) 100%)"
        ></div>
      </div>

      <!-- Subtle glowing region beacons positioned across the horizon -->
      <div class="pointer-events-none absolute inset-0 hidden md:block" aria-hidden="true">
        <div
          v-for="node in REGION_BEACONS"
          :key="node.id"
          class="absolute -translate-x-1/2 -translate-y-1/2"
          :style="{ left: node.left, top: node.top }"
        >
          <span class="relative flex h-2.5 w-2.5">
            <span class="absolute inline-flex h-full w-full animate-ping rounded-full bg-teal-300 opacity-60"></span>
            <span class="relative inline-flex h-2.5 w-2.5 rounded-full bg-teal-300 shadow-[0_0_16px_#5eead4]"></span>
          </span>
          <div class="mt-2 whitespace-nowrap rounded-full border border-white/15 bg-[#060A0D]/70 px-2.5 py-0.5 font-mono text-[10px] text-[#E2EAEB] backdrop-blur-md">
            {{ node.name }} <span class="text-teal-300">{{ node.latency }}</span>
          </div>
        </div>
      </div>

      <!-- Top Header Floating Openly Over Space -->
      <div class="relative z-10 mx-auto max-w-3xl px-6 text-center" data-reveal>
        <p class="mb-4 font-mono text-[11px] tracking-[0.2em] uppercase text-teal-300/90">
          Mạng lưới đa vùng
        </p>
        <h2 class="text-3xl font-semibold leading-[1.12] tracking-[-0.03em] text-[#F1F5F4] sm:text-5xl">
          Luôn chọn đường đi nhanh nhất.
        </h2>
        <p class="mt-4 text-base leading-[1.7] text-[#A8B7BC]">
          Hỗ trợ triển khai đa vùng, streaming HTTP/SSE, WebSocket Responses và cô lập tài khoản tự động theo sức khỏe upstream.
        </p>
      </div>

      <!-- Bottom open-air hairline specs -->
      <div
        class="relative z-10 mx-auto mt-auto grid w-full max-w-6xl grid-cols-2 gap-8 border-t border-white/15 px-6 pt-8 text-center sm:grid-cols-4 sm:px-10"
        data-reveal
      >
        <div>
          <div class="font-mono text-3xl font-semibold tracking-tight text-[#F1F5F4] tabular-nums">&lt; 30ms</div>
          <div class="mt-1 text-xs text-[#93A3A8]">Chuyển mạch dự phòng</div>
        </div>
        <div>
          <div class="font-mono text-3xl font-semibold tracking-tight text-[#F1F5F4] tabular-nums">99.99%</div>
          <div class="mt-1 text-xs text-[#93A3A8]">Sẵn sàng vận hành</div>
        </div>
        <div>
          <div class="font-mono text-3xl font-semibold tracking-tight text-[#F1F5F4] tabular-nums">50+</div>
          <div class="mt-1 text-xs text-[#93A3A8]">Mô hình AI hàng đầu</div>
        </div>
        <div>
          <div class="font-mono text-3xl font-semibold tracking-tight text-[#F1F5F4] tabular-nums">0-Log</div>
          <div class="mt-1 text-xs text-[#93A3A8]">Bảo mật dữ liệu gốc</div>
        </div>
      </div>
    </section>

    <!-- ================================================================ -->
    <!-- CHAPTER 6: INTEGRATION WORKBENCH (Demo 3 sticky stack / Demo 2)  -->
    <!-- ================================================================ -->
    <section
      id="integrate"
      class="relative w-full border-t border-white/[0.06] bg-[#060A0D] py-24 lg:py-28"
      :class="props.variant === 'demo3' ? 'overflow-x-clip' : 'overflow-hidden'"
    >
      <!-- Subtle fluted-glass ambient backdrop filling viewport width -->
      <div class="pointer-events-none absolute inset-0 overflow-hidden">
        <img
          src="/home-demo/ecosystem-glass-macro.jpg"
          alt=""
          class="h-full w-full scale-105 object-cover opacity-20 blur-md"
          loading="lazy"
        />
        <div
          class="absolute inset-0"
          style="background: linear-gradient(180deg, #060A0D 0%, rgba(6,10,13,0.62) 50%, #060A0D 100%)"
        ></div>
      </div>

      <!-- Demo 3: Split Sticky Left + Sticky Stacking Code Cards Right -->
      <div v-if="props.variant === 'demo3'" class="relative z-10 w-full px-6 sm:px-10 lg:px-14 xl:px-20">
        <div class="grid w-full grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-14">
          <!-- Left: Sticky guide + Endpoint copy + interactive steps -->
          <div class="lg:sticky lg:top-28 lg:col-span-5">
            <h2 class="text-[clamp(2.1rem,3.4vw,3.15rem)] font-semibold leading-[1.1] tracking-[-0.03em] text-[#F1F5F4]">
              Thay đúng một dòng <span class="whitespace-nowrap">Base URL.</span>
            </h2>
            <p class="mt-4 max-w-[460px] text-[15px] leading-[1.68] text-[#9AAFB4]">
              Giữ nguyên Claude Code, Cursor, Cline, OpenAI SDK hay lệnh cURL hiện tại — chỉ đổi địa chỉ đích và dán khóa API của bạn.
            </p>

            <!-- Live Base URL copy row -->
            <div class="mt-8">
              <div class="mb-2 font-mono text-[11px] text-[#7E949A]">Endpoint dùng chung</div>
              <div class="flex items-center justify-between gap-3 rounded-lg border border-white/10 bg-[#070E16]/85 px-4 py-3 backdrop-blur-md">
                <code class="min-w-0 truncate font-mono text-[13px] text-[#E6F0EF]">
                  {{ integrateBaseUrl }}
                </code>
                <button
                  type="button"
                  class="shrink-0 font-mono text-[11.5px] font-medium transition-colors"
                  :class="integrateUrlCopied ? 'text-primary-300' : 'text-[#9AAFB4] hover:text-primary-200'"
                  @click="copyIntegrateBaseUrl"
                >
                  {{ integrateUrlCopied ? 'Đã sao chép' : 'Sao chép' }}
                </button>
              </div>
            </div>

            <!-- Interactive 3-step checklist synced to stacked cards -->
            <div class="mt-8 divide-y divide-white/[0.08] border-y border-white/[0.08]">
              <button
                type="button"
                class="flex w-full items-baseline gap-4 py-3.5 text-left text-[14px] transition-colors"
                :class="activeStackIdx === 0 ? 'text-white' : 'text-[#93A6AC] hover:text-[#D4E0E3]'"
                @click="scrollToStackCard(0)"
              >
                <span class="w-4 shrink-0 font-mono text-[11.5px] tabular-nums" :style="{ color: activeStackIdx === 0 ? '#4fffe8' : '#5e737a' }">1</span>
                <span>Trỏ biến môi trường hoặc <code class="font-mono text-[12.5px] text-[#E8D5A8]">base_url</code> về OmniAPI</span>
              </button>
              <button
                type="button"
                class="flex w-full items-baseline gap-4 py-3.5 text-left text-[14px] transition-colors"
                :class="activeStackIdx === 1 ? 'text-white' : 'text-[#93A6AC] hover:text-[#D4E0E3]'"
                @click="scrollToStackCard(1)"
              >
                <span class="w-4 shrink-0 font-mono text-[11.5px] tabular-nums" :style="{ color: activeStackIdx === 1 ? '#5ab6ff' : '#5e737a' }">2</span>
                <span>Dán khóa <code class="font-mono text-[12.5px] text-[#93C5FD]">sk-omniapi-…</code> từ Dashboard</span>
              </button>
              <button
                type="button"
                class="flex w-full items-baseline gap-4 py-3.5 text-left text-[14px] transition-colors"
                :class="activeStackIdx >= 2 ? 'text-white' : 'text-[#93A6AC] hover:text-[#D4E0E3]'"
                @click="scrollToStackCard(2)"
              >
                <span class="w-4 shrink-0 font-mono text-[11.5px] tabular-nums" :style="{ color: activeStackIdx >= 2 ? '#b08cff' : '#5e737a' }">3</span>
                <span>Gọi Claude, OpenAI, Gemini qua cùng chuẩn REST / SSE</span>
              </button>
            </div>

            <!-- Compact card jumper pills -->
            <div class="mt-6 flex flex-wrap gap-2">
              <button
                v-for="(tab, idx) in codeTabs"
                :key="`jump-${tab.id}`"
                type="button"
                class="rounded-full border px-3 py-1 font-mono text-[11px] transition-all"
                :class="
                  activeStackIdx === idx
                    ? 'border-white/25 bg-white/10 text-white'
                    : 'border-white/10 bg-white/[0.02] text-[#839A9F] hover:border-white/20 hover:text-[#D4E0E3]'
                "
                @click="scrollToStackCard(idx)"
              >
                0{{ idx + 1 }} · {{ tab.label }}
              </button>
            </div>
          </div>

          <!-- Right: Sticky Stacking Code Cards -->
          <div class="flex flex-col gap-6 lg:col-span-7 lg:gap-0 lg:pb-4">
            <div
              v-for="(tab, idx) in codeTabs"
              :key="`stack-${tab.id}`"
              :ref="(el) => setStackCardRef(idx, el)"
              class="lg:sticky lg:mb-10 lg:last:mb-0"
              :style="{
                top: `calc(7rem + ${idx * 26}px)`,
                zIndex: 10 + idx * 10,
              }"
            >
              <article
                class="overflow-hidden rounded-2xl border border-white/12 bg-[#060C15]/95 shadow-[0_-18px_48px_rgba(1,4,16,0.78)] backdrop-blur-xl transition-transform duration-150 will-change-transform"
                :style="{
                  transformOrigin: 'top center',
                  transform: `scale(${(1 - (stackCardProgress[idx] || 0) * 0.055).toFixed(4)})`,
                  filter: `brightness(${(1 - (stackCardProgress[idx] || 0) * 0.34).toFixed(3)})`,
                }"
              >
                <div
                  class="h-px w-full opacity-80"
                  :style="{ background: `linear-gradient(90deg, ${STACK_ACCENTS[idx]}, transparent 65%)` }"
                ></div>

                <!-- Card header -->
                <div class="flex items-center justify-between gap-4 border-b border-white/10 bg-[#08111E]/90 px-4 py-3.5 sm:px-6">
                  <div class="flex items-center gap-3">
                    <span
                      class="font-mono text-[11px] font-semibold tabular-nums"
                      :style="{ color: STACK_ACCENTS[idx] }"
                    >
                      0{{ idx + 1 }}
                    </span>
                    <h3 class="text-[13.5px] font-semibold text-[#F1F5F4]">{{ tab.label }}</h3>
                  </div>
                  <span class="font-mono text-[11px] text-[#728890]">
                    {{ CODE_TAB_META[tab.id] || 'code' }}
                  </span>
                </div>

                <!-- Syntax-highlighted code -->
                <div class="overflow-x-auto px-4 py-6 font-mono text-[13px] leading-[1.82] sm:px-6 sm:py-7">
                  <div
                    v-for="(line, lineIdx) in tab.code.split('\n')"
                    :key="`${tab.id}-l-${lineIdx}`"
                    class="flex min-w-max gap-5"
                  >
                    <span class="w-5 shrink-0 select-none text-right text-[11.5px] text-[#4C6066] tabular-nums">
                      {{ lineIdx + 1 }}
                    </span>
                    <span class="whitespace-pre"><span
                      v-for="(tok, tokIdx) in tokenizeCodeLine(line)"
                      :key="tokIdx"
                      :class="tok.cls"
                    >{{ tok.text }}</span></span>
                  </div>
                </div>

                <!-- Footer action bar -->
                <div class="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 bg-[#040910]/95 px-4 py-3 sm:px-6">
                  <div class="flex items-center gap-2 font-mono text-[11.5px] text-[#839A9F]">
                    <span
                      class="h-1.5 w-1.5 rounded-full"
                      :class="simTabId === tab.id && (isSimulating || simLines.length) ? 'bg-primary-400' : 'bg-[#4C6066]'"
                    ></span>
                    <span>
                      {{
                        simTabId === tab.id && isSimulating
                          ? 'Đang stream phản hồi SSE…'
                          : simTabId === tab.id && simLines.length
                            ? '200 OK · Hoàn tất mô phỏng'
                            : 'Sẵn sàng chạy thử'
                      }}
                    </span>
                  </div>

                  <div class="flex items-center gap-2.5">
                    <button
                      type="button"
                      class="rounded-lg border border-white/10 bg-white/[0.03] px-3.5 py-1.5 font-mono text-[11.5px] text-[#C7D6D9] transition-colors hover:border-white/25 hover:text-white"
                      @click="copyCardSnippet(tab.id, tab.code)"
                    >
                      {{ copiedCardId === tab.id ? 'Đã sao chép' : 'Sao chép' }}
                    </button>
                    <button
                      type="button"
                      :disabled="isSimulating"
                      class="rounded-lg bg-primary-500 px-4 py-1.5 text-xs font-semibold text-[#031211] transition-colors hover:bg-primary-400 disabled:opacity-60"
                      @click="runStreamDemo(tab.id)"
                    >
                      {{ simTabId === tab.id && isSimulating ? 'Đang chạy…' : 'Chạy thử' }}
                    </button>
                  </div>
                </div>

                <!-- Live Simulated Stream Output -->
                <div
                  v-if="simTabId === tab.id && simLines.length"
                  class="border-t border-white/[0.08] bg-[#03060B] px-4 py-4 font-mono text-[12px] leading-7 sm:px-6"
                >
                  <div
                    v-for="(line, i) in simLines"
                    :key="i"
                    class="sim-line"
                    :class="getSimLineClass(line)"
                  >
                    {{ line }}
                  </div>
                </div>
              </article>
            </div>
          </div>
        </div>
      </div>

      <!-- Demo 2: Original flat tabbed workbench (unchanged) -->
      <div v-else class="relative z-10 w-full px-6 sm:px-10 lg:px-14 xl:px-20">
        <div class="grid w-full grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-14" data-reveal>
          <!-- Left: Headline + real Base URL + 3-step guide -->
          <div class="lg:col-span-5">
            <h2 class="text-[clamp(2.15rem,3.6vw,3.35rem)] font-semibold leading-[1.09] tracking-[-0.03em] text-[#F1F5F4]">
              Thay đúng một dòng Base URL.
            </h2>
            <p class="mt-4 max-w-[460px] text-[15.5px] leading-[1.68] text-[#9AAFB4]">
              Giữ nguyên Claude Code, Cursor, Cline, OpenAI SDK hay lệnh cURL hiện tại — chỉ đổi địa chỉ đích và dán khóa API của bạn.
            </p>

            <!-- Live Base URL copy row -->
            <div class="mt-8">
              <div class="mb-2 font-mono text-[11px] text-[#7E949A]">Endpoint dùng chung</div>
              <div class="flex items-center justify-between gap-3 rounded-lg border border-white/10 bg-[#070E12]/85 px-4 py-3 backdrop-blur-md">
                <code class="min-w-0 truncate font-mono text-[13px] text-[#E6F0EF]">
                  {{ integrateBaseUrl }}
                </code>
                <button
                  type="button"
                  class="shrink-0 font-mono text-[11.5px] font-medium transition-colors"
                  :class="integrateUrlCopied ? 'text-primary-300' : 'text-[#9AAFB4] hover:text-primary-200'"
                  @click="copyIntegrateBaseUrl"
                >
                  {{ integrateUrlCopied ? 'Đã sao chép' : 'Sao chép' }}
                </button>
              </div>
            </div>

            <!-- Sequential 3-step checklist -->
            <div class="mt-8 divide-y divide-white/[0.08] border-y border-white/[0.08]">
              <div class="flex items-baseline gap-4 py-3.5 text-[14px] text-[#C7D6D9]">
                <span class="w-4 shrink-0 font-mono text-[11.5px] text-primary-300 tabular-nums">1</span>
                <span>Trỏ biến môi trường hoặc <code class="font-mono text-[12.5px] text-[#E8D5A8]">base_url</code> về OmniAPI</span>
              </div>
              <div class="flex items-baseline gap-4 py-3.5 text-[14px] text-[#C7D6D9]">
                <span class="w-4 shrink-0 font-mono text-[11.5px] text-primary-300 tabular-nums">2</span>
                <span>Dán khóa <code class="font-mono text-[12.5px] text-[#93C5FD]">sk-omniapi-…</code> từ Dashboard</span>
              </div>
              <div class="flex items-baseline gap-4 py-3.5 text-[14px] text-[#C7D6D9]">
                <span class="w-4 shrink-0 font-mono text-[11.5px] text-primary-300 tabular-nums">3</span>
                <span>Gọi Claude, OpenAI, Gemini qua cùng chuẩn REST / SSE</span>
              </div>
            </div>
          </div>

          <!-- Right: Sleek flat IDE code workbench -->
          <div class="overflow-hidden rounded-xl border border-white/10 bg-[#070E12]/90 backdrop-blur-xl lg:col-span-7">
            <!-- Underline tab bar -->
            <div class="flex items-center justify-between gap-4 overflow-x-auto border-b border-white/10 px-4 sm:px-6">
              <div class="flex items-center gap-5">
                <button
                  v-for="tab in codeTabs"
                  :key="tab.id"
                  type="button"
                  class="-mb-px shrink-0 border-b-2 py-3.5 text-[13px] font-medium transition-colors"
                  :class="
                    activeCodeTab === tab.id
                      ? 'border-primary-400 text-[#F1F5F4]'
                      : 'border-transparent text-[#839A9F] hover:text-[#D4E0E3]'
                  "
                  @click="activeCodeTab = tab.id"
                >
                  {{ tab.label }}
                </button>
              </div>
              <span class="hidden shrink-0 font-mono text-[11px] text-[#60757B] sm:inline">
                {{ currentCodeMeta }}
              </span>
            </div>

            <!-- Syntax-highlighted code with line numbers -->
            <div class="overflow-x-auto px-4 py-6 font-mono text-[13px] leading-[1.8] sm:px-6 sm:py-7">
              <div
                v-for="(tokens, lineIdx) in highlightedCodeLines"
                :key="`${activeCodeTab}-${lineIdx}`"
                class="flex min-w-max gap-5"
              >
                <span class="w-5 shrink-0 select-none text-right text-[11.5px] text-[#4C6066] tabular-nums">
                  {{ lineIdx + 1 }}
                </span>
                <span class="whitespace-pre"><span
                  v-for="(tok, tokIdx) in tokens"
                  :key="tokIdx"
                  :class="tok.cls"
                >{{ tok.text }}</span></span>
              </div>
            </div>

            <!-- Footer action bar -->
            <div class="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 bg-[#05090C]/90 px-4 py-3 sm:px-6">
              <div class="flex items-center gap-2 font-mono text-[11.5px] text-[#839A9F]">
                <span
                  class="h-1.5 w-1.5 rounded-full"
                  :class="
                    isSimulating
                      ? 'bg-primary-400'
                      : simLines.length
                        ? 'bg-primary-400'
                        : 'bg-[#4C6066]'
                  "
                ></span>
                <span>
                  {{
                    isSimulating
                      ? 'Đang stream phản hồi SSE…'
                      : simLines.length
                        ? '200 OK · Hoàn tất mô phỏng'
                        : 'Sẵn sàng chạy thử'
                  }}
                </span>
              </div>

              <div class="flex items-center gap-2.5">
                <button
                  type="button"
                  class="rounded-lg border border-white/10 bg-white/[0.03] px-3.5 py-1.5 font-mono text-[11.5px] text-[#C7D6D9] transition-colors hover:border-white/25 hover:text-white"
                  @click="copyCodeSnippet"
                >
                  {{ codeCopied ? 'Đã sao chép' : 'Sao chép' }}
                </button>
                <button
                  type="button"
                  :disabled="isSimulating"
                  class="rounded-lg bg-primary-500 px-4 py-1.5 text-xs font-semibold text-[#031211] transition-colors hover:bg-primary-400 disabled:opacity-60"
                  @click="runStreamDemo()"
                >
                  {{ isSimulating ? 'Đang chạy…' : 'Chạy thử' }}
                </button>
              </div>
            </div>

            <!-- Live Simulated Stream Output -->
            <div v-if="simLines.length" class="border-t border-white/[0.08] bg-[#04070A] px-4 py-4 font-mono text-[12px] leading-7 sm:px-6">
              <div
                v-for="(line, i) in simLines"
                :key="i"
                class="sim-line"
                :class="getSimLineClass(line)"
              >
                {{ line }}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ================================================================ -->
    <!-- CHAPTER 7: FULL-BLEED OPTICAL PORTAL CLOSING CTA                 -->
    <!-- ================================================================ -->
    <section class="relative flex min-h-[620px] w-full items-center justify-center overflow-hidden bg-[#060A0D] py-28">
      <!-- Symmetrical 3D optical aperture rings -->
      <div class="pointer-events-none absolute inset-0 overflow-hidden">
        <img
          src="/home-demo/cta-optical-portal.jpg"
          alt="Cổng quang học 3D OmniAPI"
          class="h-full w-full object-cover object-center opacity-80"
          loading="lazy"
        />
        <div
          class="absolute inset-0"
          style="background: radial-gradient(circle at center, rgba(6,10,13,0.45) 0%, rgba(6,10,13,0.82) 72%, #060A0D 100%)"
        ></div>
        <div
          class="absolute inset-0"
          style="background: linear-gradient(180deg, #060A0D 0%, transparent 25%, transparent 75%, #060A0D 100%)"
        ></div>
      </div>

      <div class="relative z-10 mx-auto max-w-2xl px-6 text-center" data-reveal>
        <p class="mb-4 font-mono text-[11px] tracking-[0.22em] uppercase text-teal-300/90">
          Sẵn sàng triển khai
        </p>
        <h2 class="text-4xl font-semibold leading-[1.08] tracking-[-0.035em] text-[#F1F5F4] sm:text-6xl">
          Bắt đầu với {{ siteName }}.
        </h2>
        <p class="mx-auto mt-5 max-w-lg text-base leading-[1.7] text-[#A8B7BC]">
          Tạo API Key đầu tiên trong chưa đầy một phút và điều phối toàn bộ mô hình AI của bạn qua một kiến trúc duy nhất.
        </p>

        <div class="mt-9 flex flex-wrap items-center justify-center gap-4">
          <router-link
            :to="isAuthenticated ? dashboardPath : '/register'"
            class="inline-flex items-center gap-2.5 rounded-full bg-teal-400 px-8 py-4 text-sm font-semibold text-[#041010] shadow-[0_14px_45px_-8px_rgba(20,184,166,0.55)] transition-all duration-300 hover:bg-teal-300"
          >
            <span>{{ isAuthenticated ? 'Vào Dashboard' : 'Tạo tài khoản ngay' }}</span>
          </router-link>
          <router-link
            v-if="showModelPlazaEntry"
            to="/model-plaza"
            class="inline-flex items-center gap-2 rounded-full border border-white/20 bg-[#060A0D]/55 px-7 py-4 text-sm font-medium text-[#E2EAEB] backdrop-blur-md transition-colors hover:border-white/40 hover:text-white"
          >
            <span>Khám phá Model Plaza</span>
          </router-link>
        </div>
      </div>
    </section>

    <!-- ================================================================ -->
    <!-- MINIMAL FULL-BLEED FOOTER                                        -->
    <!-- ================================================================ -->
    <footer class="w-full border-t border-white/10 bg-[#05080B] px-6 py-10 sm:px-10 lg:px-16 xl:px-24">
      <div class="flex flex-col items-center justify-between gap-6 sm:flex-row">
        <div class="flex items-center gap-3">
          <img :src="siteLogo || '/logo.svg'" alt="OmniAPI" class="h-7 w-7 object-contain" />
          <span class="text-sm font-semibold text-[#F1F5F4]">{{ siteName }}</span>
          <span class="font-mono text-xs text-[#7F9096]">&copy; {{ currentYear }}</span>
        </div>

        <div class="flex flex-wrap items-center justify-center gap-6 text-xs text-[#93A3A8]">
          <router-link to="/home" class="transition-colors hover:text-teal-300">
            So sánh với bản gốc (/home)
          </router-link>
          <a
            v-if="docUrl"
            :href="docUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="transition-colors hover:text-white"
          >
            Tài liệu API
          </a>
          <router-link :to="isAuthenticated ? dashboardPath : '/login'" class="transition-colors hover:text-white">
            {{ isAuthenticated ? 'Dashboard' : 'Đăng nhập' }}
          </router-link>
        </div>
      </div>
    </footer>
  </div>
</template>

<style scoped>
.demo-cinema {
  font-family: 'Be Vietnam Pro', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
}

.demo-cinema :deep(.font-mono) {
  font-family: 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
}

/* Atlas Hero quiet single-motion entrance */
.atlas-hero-copy {
  opacity: 0;
  transform: translate3d(0, 10px, 0);
  animation: atlasHeroSettle 0.6s ease-out forwards;
}

@keyframes atlasHeroSettle {
  to {
    opacity: 1;
    transform: translate3d(0, 0, 0);
  }
}

/* Hero orchestrated entrance */
.hero-stagger {
  opacity: 0;
  transform: translate3d(0, 22px, 0);
  animation: heroEnter 0.85s cubic-bezier(0.22, 1, 0.36, 1) forwards;
}

.hero-s1 { animation-delay: 0.08s; }
.hero-s2 { animation-delay: 0.18s; }
.hero-s3 { animation-delay: 0.3s; }
.hero-s4 { animation-delay: 0.42s; }

@keyframes heroEnter {
  to {
    opacity: 1;
    transform: translate3d(0, 0, 0);
  }
}

/* Scroll reveal */
[data-reveal] {
  opacity: 0;
  transform: translate3d(0, 28px, 0);
  transition:
    opacity 0.85s cubic-bezier(0.22, 1, 0.36, 1),
    transform 0.9s cubic-bezier(0.22, 1, 0.36, 1);
}

[data-reveal].is-revealed {
  opacity: 1;
  transform: translate3d(0, 0, 0);
}

/* Infinite seamless logo marquee */
.marquee-track {
  animation: marqueeFlow 36s linear infinite;
}

.marquee-track:hover {
  animation-play-state: paused;
}

@keyframes marqueeFlow {
  0% { transform: translate3d(0, 0, 0); }
  100% { transform: translate3d(-50%, 0, 0); }
}

/* Subtle breathing cue */
.scroll-cue-line {
  transform-origin: left center;
  animation: cuePulse 2.4s ease-in-out infinite;
}

@keyframes cuePulse {
  0%, 100% { transform: scaleX(0.65); opacity: 0.45; }
  50% { transform: scaleX(1.1); opacity: 1; }
}

/* Custom optical range slider */
.demo-range {
  -webkit-appearance: none;
  appearance: none;
  height: 3px;
  border-radius: 9999px;
  background: linear-gradient(90deg, rgba(20, 184, 166, 0.65), rgba(255, 255, 255, 0.16));
  outline: none;
}

.demo-range::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 16px;
  height: 16px;
  border-radius: 9999px;
  background: #5eead4;
  border: 2px solid #060a0d;
  box-shadow: 0 0 18px rgba(94, 234, 212, 0.65);
  transition: transform 0.2s ease;
}

.demo-range::-webkit-slider-thumb:hover {
  transform: scale(1.2);
}

.demo-range::-moz-range-thumb {
  width: 16px;
  height: 16px;
  border-radius: 9999px;
  background: #5eead4;
  border: 2px solid #060a0d;
  box-shadow: 0 0 18px rgba(94, 234, 212, 0.65);
}

.sim-line {
  animation: simFade 0.28s ease-out forwards;
}

@keyframes simFade {
  from { opacity: 0; transform: translateY(4px); }
  to { opacity: 1; transform: translateY(0); }
}

@media (prefers-reduced-motion: reduce) {
  .atlas-hero-copy,
  .hero-stagger,
  [data-reveal] {
    opacity: 1 !important;
    transform: none !important;
    animation: none !important;
    transition: none !important;
  }

  .marquee-track,
  .scroll-cue-line {
    animation: none !important;
  }
}
</style>
