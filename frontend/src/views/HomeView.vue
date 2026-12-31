<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useI18n } from 'vue-i18n'
import { useAuthStore, useAppStore } from '@/stores'
import LocaleSwitcher from '@/components/common/LocaleSwitcher.vue'
import Icon from '@/components/icons/Icon.vue'
import { sanitizeUrl } from '@/utils/url'
import { FeatureFlags, isFeatureFlagEnabled } from '@/utils/featureFlags'
import OmniAtlas3D from '@/components/home-demo-2/OmniAtlas3D.vue'
import CacheMorphStage from '@/components/home-demo-3/CacheMorphStage.vue'
import ModelCoverflowGlass from '@/components/home-demo/ModelCoverflowGlass.vue'

const { t } = useI18n()

const authStore = useAuthStore()
const appStore = useAppStore()

const siteName = computed(() => appStore.cachedPublicSettings?.site_name || appStore.siteName || 'OmniAPI')
const siteLogo = computed(() =>
  sanitizeUrl(appStore.cachedPublicSettings?.site_logo || appStore.siteLogo || '', {
    allowRelative: true,
    allowDataUrl: true,
  })
)
const siteSubtitle = computed(() => appStore.cachedPublicSettings?.site_subtitle || 'AI API Gateway Platform')
const docUrl = computed(() => sanitizeUrl(appStore.cachedPublicSettings?.doc_url || appStore.docUrl || ''))
const homeContent = computed(() => appStore.cachedPublicSettings?.home_content || '')
const hasHomeContent = computed(() => homeContent.value.trim().length > 0)
const compactHomeEnabled = computed(() => appStore.cachedPublicSettings?.compact_home_enabled === true)
const isHomeContentUrl = computed(() => {
  const content = homeContent.value.trim()
  return content.startsWith('http://') || content.startsWith('https://')
})
const isDark = ref(document.documentElement.classList.contains('dark'))

function toggleTheme() {
  isDark.value = !isDark.value
  document.documentElement.classList.toggle('dark', isDark.value)
  localStorage.setItem('theme', isDark.value ? 'dark' : 'light')
}

function initTheme() {
  const savedTheme = localStorage.getItem('theme')
  const shouldUseDark = savedTheme !== 'light'
  isDark.value = shouldUseDark
  document.documentElement.classList.toggle('dark', shouldUseDark)
}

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

// ==================== Scroll Rig ====================
const rootRef = ref<HTMLElement | null>(null)
const navScrolled = ref(false)
const scrollY = ref(0)
const smoothScroll = ref(0)
const prefersReducedMotion = ref(false)

let motionRaf: number | null = null
let revealObserver: IntersectionObserver | null = null
let viewportHeight = 900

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

// ==================== Scrollytelling Globe + Relay GLB + Cache Morph + Network Horizon ====================
const atlasScrollProgress = computed(() =>
  Math.min(Math.max(smoothScroll.value / Math.max(viewportHeight * 0.98, 1), 0), 6.6)
)

const cacheMorphProgress = computed(() => {
  const sp = atlasScrollProgress.value
  // Unfold 0 -> 1 over [1.0, 3.4], hold Beat 04 briefly, then fold cleanly back 1 -> 0 over [3.7, 4.28]
  if (sp <= 3.7) return Math.min(Math.max((sp - 1.0) / 2.4, 0), 1)
  return Math.min(Math.max(1 - (sp - 3.7) / 0.58, 0), 1)
})

const networkHorizonOpacity = computed(() => {
  const tVal = Math.min(Math.max((atlasScrollProgress.value - 5.42) / 0.52, 0), 1)
  return tVal * tVal * (3 - 2 * tVal)
})

const CACHE_BEATS = computed(() => [
  {
    step: '01',
    title: t('homeV2.demo3.cacheMorph.beats.b1.title'),
    desc: t('homeV2.demo3.cacheMorph.beats.b1.desc'),
    accent: '#4fffe8',
  },
  {
    step: '02',
    title: t('homeV2.demo3.cacheMorph.beats.b2.title'),
    desc: t('homeV2.demo3.cacheMorph.beats.b2.desc'),
    accent: '#5ab6ff',
  },
  {
    step: '03',
    title: t('homeV2.demo3.cacheMorph.beats.b3.title'),
    desc: t('homeV2.demo3.cacheMorph.beats.b3.desc'),
    accent: '#63d8ff',
  },
  {
    step: '04',
    title: t('homeV2.demo3.cacheMorph.beats.b4.title'),
    desc: t('homeV2.demo3.cacheMorph.beats.b4.desc'),
    accent: '#ffcf6e',
  },
])

const activeCacheBeatIdx = computed(() => {
  if (atlasScrollProgress.value > 3.4) return 3
  const p = cacheMorphProgress.value
  return p < 0.42 ? 0 : p < 0.58 ? 1 : p < 0.8 ? 2 : 3
})
const currentCacheBeat = computed(() => CACHE_BEATS.value[activeCacheBeatIdx.value])

const PRODUCT_PILLARS = computed(() => [
  {
    key: 'routing',
    title: t('homeV2.demo3.satellite.pillars.routing.title'),
    desc: t('homeV2.demo3.satellite.pillars.routing.desc'),
    accent: '#4fffe8',
  },
  {
    key: 'cache',
    title: t('homeV2.demo3.satellite.pillars.cache.title'),
    desc: t('homeV2.demo3.satellite.pillars.cache.desc'),
    accent: '#5ab6ff',
  },
  {
    key: 'unified',
    title: t('homeV2.demo3.satellite.pillars.unified.title'),
    desc: t('homeV2.demo3.satellite.pillars.unified.desc'),
    accent: '#b08cff',
  },
])

// ==================== Atlas Live Route Switcher (synced with 3D globe) ====================
const selectedAtlasRoute = ref(-1)

const ATLAS_ROUTES = computed(() => [
  { id: 4, name: 'OpenAI', city: t('homeV2.atlas.cities.sanFrancisco'), color: '#63ffe4', icon: '/model-icons/openai.svg', mono: true },
  { id: 3, name: 'Anthropic', city: t('homeV2.atlas.cities.dubai'), color: '#ffd294', icon: '/model-icons/claude.svg', mono: false },
  { id: 2, name: 'Google', city: t('homeV2.atlas.cities.sydney'), color: '#45caff', icon: '/model-icons/gemini.svg', mono: false },
  { id: 0, name: 'DeepSeek', city: t('homeV2.atlas.cities.beijing'), color: '#6ce9ff', icon: '/model-icons/deepseek.svg', mono: false },
  { id: 1, name: 'Meta', city: t('homeV2.atlas.cities.johannesburg'), color: '#a092ff', icon: '/model-icons/meta.svg', mono: false },
  { id: 5, name: 'xAI', city: t('homeV2.atlas.cities.paris'), color: '#92b7ff', icon: '/model-icons/grok.svg', mono: true },
])

function selectAtlasRoute(id: number) {
  selectedAtlasRoute.value = selectedAtlasRoute.value === id && id !== -1 ? -1 : id
}

// ==================== Sticky Stacking Integration Cards ====================
const codeTabs = computed(() => [
  {
    id: 'claude-code',
    label: 'Claude Code',
    code: `export ANTHROPIC_BASE_URL="${apiBaseUrl.value}/v1"
export ANTHROPIC_AUTH_TOKEN="sk-omniapi-your-key"

claude -p "${t('homeV2.integrate.claudePrompt')}"`,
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
    messages=[{"role": "user", "content": "${t('homeV2.integrate.pythonGreeting')}"}],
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

function setStackCardRef(idx: number, el: unknown) {
  stackCardRefs[idx] = el instanceof HTMLElement ? el : null
}

function updateStackCards() {
  if (typeof window === 'undefined' || window.innerWidth < 1024) {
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

function runStreamDemo(tabId: string) {
  if (isSimulating.value) return
  if (simTimer) clearInterval(simTimer)
  simTabId.value = tabId
  isSimulating.value = true
  simLines.value = []

  const frames = [
    `→ POST ${apiBaseUrl.value}/v1/messages  [model: claude-opus-5-6]`,
    t('homeV2.integrate.simAuth'),
    t('homeV2.integrate.simRoute'),
    t('homeV2.integrate.simStreaming'),
    t('homeV2.integrate.simReply'),
    t('homeV2.integrate.simDone'),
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
  initTheme()
  ensureDemoFonts()
  authStore.checkAuth()
  if (!appStore.publicSettingsLoaded) {
    appStore.fetchPublicSettings()
  }

  prefersReducedMotion.value = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
  viewportHeight = Math.max(window.innerHeight, 1)
  scrollY.value = window.scrollY || 0
  smoothScroll.value = scrollY.value
  navScrolled.value = scrollY.value > 36

  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', onResize, { passive: true })

  if (!prefersReducedMotion.value) {
    motionRaf = requestAnimationFrame(tickMotion)
  }

  updateStackCards()
  setupScrollReveals()
})

onBeforeUnmount(() => {
  if (motionRaf !== null) cancelAnimationFrame(motionRaf)
  if (simTimer) clearInterval(simTimer)
  revealObserver?.disconnect()
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('resize', onResize)
})
</script>

<template>
  <!-- Custom Home Content: Full Page Mode -->
  <div v-if="hasHomeContent" class="min-h-screen">
    <!-- iframe mode -->
    <iframe
      v-if="isHomeContentUrl"
      :src="homeContent.trim()"
      class="h-screen w-full border-0"
      allowfullscreen
    ></iframe>
    <!-- HTML mode - SECURITY: homeContent is admin-only setting, XSS risk is acceptable -->
    <div v-else v-html="homeContent"></div>
  </div>

  <!-- Compact Home Page -->
  <div
    v-else-if="compactHomeEnabled"
    data-testid="compact-home"
    class="flex min-h-screen flex-col bg-gray-50 text-gray-900 dark:bg-dark-950 dark:text-white"
  >
    <header class="border-b border-gray-200 px-4 py-4 sm:px-6 dark:border-dark-800">
      <nav class="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 sm:gap-4">
        <div class="flex min-w-0 flex-1 items-center gap-3">
          <img
            :src="siteLogo || '/logo.svg'"
            alt="Logo"
            class="h-9 w-9 shrink-0 rounded-lg object-contain"
          />
          <span class="min-w-0 truncate text-base font-semibold">{{ siteName }}</span>
        </div>
        <div class="flex max-w-full shrink-0 flex-wrap items-center justify-end gap-2">
          <LocaleSwitcher />
          <a
            v-if="docUrl"
            :href="docUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-gray-500 hover:bg-gray-100 dark:text-dark-400 dark:hover:bg-dark-800"
            :title="t('home.viewDocs')"
          >
            <Icon name="book" size="md" />
          </a>
          <router-link
            v-if="showModelPlazaEntry"
            to="/model-plaza"
            class="flex h-10 shrink-0 items-center gap-1.5 rounded-lg px-2.5 text-sm font-medium text-gray-500 hover:bg-gray-100 hover:text-gray-700 dark:text-dark-400 dark:hover:bg-dark-800 dark:hover:text-white"
            :title="t('nav.modelPlaza')"
          >
            <Icon name="grid" size="md" />
            <span class="hidden sm:inline">{{ t('nav.modelPlaza') }}</span>
          </router-link>
          <button
            class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-gray-500 hover:bg-gray-100 dark:text-dark-400 dark:hover:bg-dark-800"
            :title="isDark ? t('home.switchToLight') : t('home.switchToDark')"
            @click="toggleTheme"
          >
            <Icon v-if="isDark" name="sun" size="md" />
            <Icon v-else name="moon" size="md" />
          </button>
          <router-link
            :to="isAuthenticated ? dashboardPath : '/login'"
            class="inline-flex min-h-10 shrink-0 items-center justify-center rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800 dark:bg-white dark:text-gray-900 dark:hover:bg-gray-200"
          >
            {{ isAuthenticated ? t('home.dashboard') : t('home.login') }}
          </router-link>
        </div>
      </nav>
    </header>

    <main class="flex min-w-0 flex-1 items-center justify-center px-4 py-16 sm:px-6">
      <div class="min-w-0 max-w-2xl text-center">
        <img
          :src="siteLogo || '/logo.svg'"
          alt="Logo"
          class="mx-auto mb-6 h-20 w-20 rounded-2xl object-contain"
        />
        <h1 class="[overflow-wrap:anywhere] text-3xl font-bold md:text-4xl">{{ siteName }}</h1>
        <p class="mt-4 whitespace-pre-wrap [overflow-wrap:anywhere] text-base text-gray-600 dark:text-dark-300">{{ siteSubtitle }}</p>
        <router-link
          :to="isAuthenticated ? dashboardPath : '/login'"
          class="mt-8 inline-flex min-h-10 items-center justify-center rounded-lg bg-primary-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-primary-700"
        >
          {{ isAuthenticated ? t('home.goToDashboard') : t('home.login') }}
        </router-link>
      </div>
    </main>

    <footer class="min-w-0 border-t border-gray-200 px-4 py-5 text-center text-sm text-gray-500 [overflow-wrap:anywhere] sm:px-6 dark:border-dark-800 dark:text-dark-400">
      &copy; {{ currentYear }} {{ siteName }}
    </footer>
  </div>

  <!-- Default Home Page (Demo 3 Scrollytelling) -->
  <div
    v-else
    ref="rootRef"
    data-testid="default-home"
    class="demo-cinema relative min-h-screen w-full overflow-x-clip bg-[#060A0D] text-[#F1F5F4]"
  >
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
        <router-link to="/home" class="flex shrink-0 items-center gap-3 group">
          <div class="flex h-9 w-9 items-center justify-center overflow-hidden rounded-xl border border-white/15 bg-[#0C1419]/80 p-1.5 backdrop-blur-md transition-colors group-hover:border-primary-400/50">
            <img :src="siteLogo || '/logo.svg'" :alt="siteName" class="h-full w-full object-contain" />
          </div>
          <span class="text-base font-semibold tracking-tight text-[#EEF4FC]">{{ siteName }}</span>
        </router-link>

        <!-- Chapter Links (Desktop) -->
        <div class="hidden items-center gap-7 text-xs font-medium tracking-wide text-[#93A3A8] lg:flex">
          <a href="#satellite" class="transition-colors hover:text-[#F1F5F4]">{{ t('homeV2.nav.routing') }}</a>
          <a href="#cache" class="transition-colors hover:text-[#F1F5F4]">{{ t('homeV2.nav.cache') }}</a>
          <a href="#network" class="transition-colors hover:text-[#F1F5F4]">{{ t('homeV2.nav.network') }}</a>
          <a href="#models" class="transition-colors hover:text-[#F1F5F4]">{{ t('homeV2.nav.models') }}</a>
          <a href="#integrate" class="transition-colors hover:text-[#F1F5F4]">{{ t('homeV2.nav.integrate') }}</a>
        </div>

        <!-- Actions -->
        <div class="flex shrink-0 items-center gap-2.5 sm:gap-3">
          <LocaleSwitcher />
          <router-link
            v-if="showModelPlazaEntry"
            to="/model-plaza"
            class="hidden rounded-full px-3 py-1.5 text-xs font-medium text-[#93A3A8] transition-colors hover:text-white md:inline-block"
          >
            {{ t('homeV2.nav.pricing') }}
          </router-link>
          <router-link
            :to="isAuthenticated ? dashboardPath : '/login'"
            class="inline-flex items-center gap-2 rounded-lg bg-[#EEF4FC] px-4 py-2 text-xs font-medium text-[#030816] transition-colors duration-200 hover:bg-primary-300"
          >
            <span>{{ isAuthenticated ? t('homeV2.nav.dashboard') : t('homeV2.nav.login') }}</span>
          </router-link>
        </div>
      </nav>
    </header>

    <!-- ================================================================ -->
    <!-- SCROLLYTELLING SKY: GLOBE -> SATELLITE -> CACHE -> HORIZON       -->
    <!-- ================================================================ -->
    <div id="sky" class="relative w-full bg-[#010419]">
      <!-- Single persistent WebGL 2 OmniAtlas3D globe + 3D OmniAPI-Relay.glb overlay -->
      <div class="sticky top-0 z-0 h-screen w-full overflow-hidden">
        <OmniAtlas3D
          v-model:selected-route="selectedAtlasRoute"
          scrolly-mode
          :scroll-progress="atlasScrollProgress"
          hide-provider-bar
        />
        <!-- 7-layer glass cache stack -->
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
        <!-- Chapter 1: Atlas Hero -->
        <section class="flex min-h-screen w-full flex-col justify-between">
          <div class="h-20 shrink-0"></div>

          <div
            class="my-auto w-full px-6 pt-6 pb-24 sm:px-10 sm:pb-20 lg:px-14 lg:py-10 xl:px-20 will-change-transform"
            :style="heroCopyStyle"
          >
            <div class="atlas-hero-copy pointer-events-auto max-w-[540px]">
              <h1 class="text-[clamp(2.35rem,3.9vw,3.6rem)] font-semibold leading-[1.09] tracking-[-0.035em] text-[#F1F5F4]">
                {{ t('homeV2.hero.title') }}
              </h1>
              <p class="mt-4 max-w-[460px] text-[15px] leading-[1.68] text-[#9AAFB4]">
                {{ t('homeV2.demo3.heroDescription') }}
              </p>

              <div class="mt-7 flex flex-wrap items-center gap-5">
                <router-link
                  :to="isAuthenticated ? dashboardPath : '/register'"
                  class="inline-flex items-center justify-center rounded-lg bg-primary-500 px-5 py-2.5 text-[13.5px] font-semibold text-[#031211] transition-colors duration-200 hover:bg-primary-400"
                >
                  {{ isAuthenticated ? t('homeV2.hero.dashboardCta') : t('homeV2.hero.primaryCta') }}
                </router-link>
                <a
                  href="#satellite"
                  class="group inline-flex items-center gap-1.5 text-[13.5px] font-medium text-[#C7D6D9] transition-colors duration-200 hover:text-primary-300"
                >
                  <span>{{ t('homeV2.demo3.heroSecondaryCta') }}</span>
                  <span class="transition-transform duration-200 group-hover:translate-y-0.5" aria-hidden="true">&darr;</span>
                </a>
              </div>

              <div class="mt-9 border-t border-white/10 pt-5">
                <div class="mb-3 flex items-center justify-between gap-4">
                  <span class="font-mono text-[11px] tracking-wide text-[#7E949A]">{{ t('homeV2.hero.routesLabel') }}</span>
                  <button
                    type="button"
                    class="font-mono text-[11px] transition-colors"
                    :class="selectedAtlasRoute === -1 ? 'text-primary-300' : 'text-[#7E949A] hover:text-[#F1F5F4]'"
                    @click="selectAtlasRoute(-1)"
                  >
                    {{ selectedAtlasRoute === -1 ? t('homeV2.hero.viewingAll') : t('homeV2.hero.viewAll') }}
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
                    :title="`${t('homeV2.atlas.defaultOrigin')} → ${route.city}`"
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

        <!-- Chapter 2: Unified AI Gateway Capabilities -->
        <section id="satellite" class="flex min-h-screen w-full items-end px-6 pb-20 pt-24 sm:px-10 lg:items-center lg:justify-end lg:px-10 lg:pb-16 xl:px-12">
          <div class="pointer-events-auto w-full max-w-[500px] lg:w-[42vw] lg:max-w-[540px]">
            <p class="font-mono text-[11px] uppercase tracking-[0.22em] text-[#7DD3D8]">
              {{ t('homeV2.demo3.satellite.eyebrow') }}
            </p>
            <h2 class="mt-3 text-[clamp(2rem,2.9vw,2.85rem)] font-semibold leading-[1.1] tracking-[-0.034em] text-[#F1F5F4]">
              <span class="block">{{ t('homeV2.demo3.satellite.titleLine1') }}</span>
              <span class="block sm:whitespace-nowrap">{{ t('homeV2.demo3.satellite.titleLine2') }}</span>
            </h2>
            <p class="mt-4 text-[14.5px] leading-[1.68] text-[#96ABB1]">
              {{ t('homeV2.demo3.satellite.description') }}
            </p>

            <div class="mt-8 divide-y divide-white/[0.08] border-y border-white/[0.08]">
              <div
                v-for="item in PRODUCT_PILLARS"
                :key="item.key"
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

            <div class="mt-7 flex flex-wrap items-center gap-5">
              <router-link
                :to="isAuthenticated ? dashboardPath : '/register'"
                class="inline-flex items-center justify-center rounded-lg bg-[#4FFFE8] px-5 py-2.5 text-[13.5px] font-semibold text-[#031614] transition-colors hover:bg-[#82fff0]"
              >
                {{ isAuthenticated ? t('homeV2.hero.dashboardCta') : t('homeV2.hero.primaryCta') }}
              </router-link>
              <a
                href="#cache"
                class="group inline-flex items-center gap-1.5 text-[13.5px] font-medium text-[#C7D6D9] transition-colors hover:text-[#4FFFE8]"
              >
                <span>{{ t('homeV2.demo3.satellite.ctaSecondary') }}</span>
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
              {{ t('homeV2.demo3.cacheMorph.eyebrow') }} · {{ currentCacheBeat.step }}/04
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
              {{ cacheMorphProgress > 0.8 ? t('homeV2.demo3.cacheMorph.cueReassemble') : t('homeV2.demo3.cacheMorph.cueNext') }}
            </p>
          </div>
        </section>

        <!-- Chapter 4: First reassemble into complete globe & hold, THEN zoom into panoramic horizon -->
        <section class="relative min-h-[260vh] w-full">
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
                {{ t('homeV2.network.eyebrow') }}
              </p>
              <h2
                class="text-[clamp(1.95rem,3.6vw,3.15rem)] font-semibold leading-[1.12] tracking-[-0.03em] text-white"
                style="text-shadow: 0 2px 24px rgba(1,4,16,0.92)"
              >
                {{ t('homeV2.network.title') }}
              </h2>
              <p
                class="mx-auto mt-4 max-w-2xl text-[15px] leading-[1.7] text-[#E2EDF4]"
                style="text-shadow: 0 1px 16px rgba(1,4,16,0.95)"
              >
                {{ t('homeV2.network.description') }}
              </p>
            </div>

            <div class="mx-auto mt-auto grid w-full max-w-6xl grid-cols-2 gap-8 border-t border-white/20 pt-7 text-center sm:grid-cols-4">
              <div>
                <div class="font-mono text-3xl font-semibold tracking-tight text-white tabular-nums">&lt; 30ms</div>
                <div class="mt-1 text-xs text-[#C8D6DC]">{{ t('homeV2.network.failoverStat') }}</div>
              </div>
              <div>
                <div class="font-mono text-3xl font-semibold tracking-tight text-white tabular-nums">99.99%</div>
                <div class="mt-1 text-xs text-[#C8D6DC]">{{ t('homeV2.network.uptimeStat') }}</div>
              </div>
              <div>
                <div class="font-mono text-3xl font-semibold tracking-tight text-white tabular-nums">50+</div>
                <div class="mt-1 text-xs text-[#C8D6DC]">{{ t('homeV2.network.modelsStat') }}</div>
              </div>
              <div>
                <div class="font-mono text-3xl font-semibold tracking-tight text-white tabular-nums">0-Log</div>
                <div class="mt-1 text-xs text-[#C8D6DC]">{{ t('homeV2.network.zeroLogStat') }}</div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>

    <!-- ================================================================ -->
    <!-- CHAPTER 5: INTERACTIVE 3D MODEL COVERFLOW GALLERY                -->
    <!-- ================================================================ -->
    <section
      id="models"
      class="relative w-full overflow-hidden py-24 lg:py-28"
      style="background: radial-gradient(ellipse 70% 44% at 50% 58%, rgba(22,82,148,0.22) 0%, transparent 72%), linear-gradient(180deg, #020612 0%, #030a1a 38%, #040b16 74%, #060a0d 100%)"
    >
      <div class="mx-auto max-w-4xl px-6 text-center">
        <p class="mb-4 font-mono text-[11px] tracking-[0.22em] uppercase text-[#7BE8FF]/90">
          {{ t('homeV2.models.eyebrow') }}
        </p>
        <h2 class="text-[clamp(2rem,3.4vw,3.1rem)] font-semibold leading-[1.12] tracking-[-0.03em] text-white">
          {{ t('homeV2.models.title') }}
        </h2>
        <p class="mx-auto mt-4 max-w-2xl text-[15px] leading-[1.7] text-[#AFC0CC]">
          {{ t('homeV2.models.description') }}
        </p>
      </div>

      <div class="mt-10">
        <ModelCoverflowGlass
          :show-model-plaza-entry="showModelPlazaEntry"
          card-backdrop-url="/home-demo/silk-glass-wave.jpg"
        />
      </div>
    </section>

    <!-- ================================================================ -->
    <!-- CHAPTER 6: SPLIT STICKY + STACKING CODE CARDS WORKBENCH          -->
    <!-- ================================================================ -->
    <section
      id="integrate"
      class="relative w-full overflow-x-clip border-t border-white/[0.06] bg-[#060A0D] py-24 lg:py-28"
    >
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

      <div class="relative z-10 w-full px-6 sm:px-10 lg:px-14 xl:px-20">
        <div class="grid w-full grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-14">
          <!-- Left: Sticky guide + Endpoint copy + interactive steps -->
          <div class="lg:sticky lg:top-28 lg:col-span-5">
            <h2 class="text-[clamp(2.1rem,3.4vw,3.15rem)] font-semibold leading-[1.1] tracking-[-0.03em] text-[#F1F5F4]">
              {{ t('homeV2.demo3.integrate.titleLine1') }} <span class="whitespace-nowrap">{{ t('homeV2.demo3.integrate.titleHighlight') }}</span>
            </h2>
            <p class="mt-4 max-w-[460px] text-[15px] leading-[1.68] text-[#9AAFB4]">
              {{ t('homeV2.integrate.description') }}
            </p>

            <!-- Live Base URL copy row -->
            <div class="mt-8">
              <div class="mb-2 font-mono text-[11px] text-[#7E949A]">{{ t('homeV2.integrate.endpointLabel') }}</div>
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
                  {{ integrateUrlCopied ? t('homeV2.integrate.copied') : t('homeV2.integrate.copy') }}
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
                <span>{{ t('homeV2.integrate.step1Before') }} <code class="font-mono text-[12.5px] text-[#E8D5A8]">base_url</code> {{ t('homeV2.integrate.step1After') }}</span>
              </button>
              <button
                type="button"
                class="flex w-full items-baseline gap-4 py-3.5 text-left text-[14px] transition-colors"
                :class="activeStackIdx === 1 ? 'text-white' : 'text-[#93A6AC] hover:text-[#D4E0E3]'"
                @click="scrollToStackCard(1)"
              >
                <span class="w-4 shrink-0 font-mono text-[11.5px] tabular-nums" :style="{ color: activeStackIdx === 1 ? '#5ab6ff' : '#5e737a' }">2</span>
                <span>{{ t('homeV2.integrate.step2Before') }} <code class="font-mono text-[12.5px] text-[#93C5FD]">sk-omniapi-…</code> {{ t('homeV2.integrate.step2After') }}</span>
              </button>
              <button
                type="button"
                class="flex w-full items-baseline gap-4 py-3.5 text-left text-[14px] transition-colors"
                :class="activeStackIdx >= 2 ? 'text-white' : 'text-[#93A6AC] hover:text-[#D4E0E3]'"
                @click="scrollToStackCard(2)"
              >
                <span class="w-4 shrink-0 font-mono text-[11.5px] tabular-nums" :style="{ color: activeStackIdx >= 2 ? '#b08cff' : '#5e737a' }">3</span>
                <span>{{ t('homeV2.integrate.step3') }}</span>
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
                          ? t('homeV2.integrate.statusStreaming')
                          : simTabId === tab.id && simLines.length
                            ? t('homeV2.integrate.statusDone')
                            : t('homeV2.integrate.statusReady')
                      }}
                    </span>
                  </div>

                  <div class="flex items-center gap-2.5">
                    <button
                      type="button"
                      class="rounded-lg border border-white/10 bg-white/[0.03] px-3.5 py-1.5 font-mono text-[11.5px] text-[#C7D6D9] transition-colors hover:border-white/25 hover:text-white"
                      @click="copyCardSnippet(tab.id, tab.code)"
                    >
                      {{ copiedCardId === tab.id ? t('homeV2.integrate.copied') : t('homeV2.integrate.copy') }}
                    </button>
                    <button
                      type="button"
                      :disabled="isSimulating"
                      class="rounded-lg bg-primary-500 px-4 py-1.5 text-xs font-semibold text-[#031211] transition-colors hover:bg-primary-400 disabled:opacity-60"
                      @click="runStreamDemo(tab.id)"
                    >
                      {{ simTabId === tab.id && isSimulating ? t('homeV2.integrate.running') : t('homeV2.integrate.runDemo') }}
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
    </section>

    <!-- ================================================================ -->
    <!-- CHAPTER 7: FULL-BLEED OPTICAL PORTAL CLOSING CTA                 -->
    <!-- ================================================================ -->
    <section class="relative flex min-h-[620px] w-full items-center justify-center overflow-hidden bg-[#060A0D] py-28">
      <div class="pointer-events-none absolute inset-0 overflow-hidden">
        <img
          src="/home-demo/cta-optical-portal.jpg"
          :alt="t('homeV2.cta.imageAlt')"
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
          {{ t('homeV2.cta.eyebrow') }}
        </p>
        <h2 class="text-4xl font-semibold leading-[1.08] tracking-[-0.035em] text-[#F1F5F4] sm:text-6xl">
          {{ t('homeV2.cta.title', { siteName }) }}
        </h2>
        <p class="mx-auto mt-5 max-w-lg text-base leading-[1.7] text-[#A8B7BC]">
          {{ t('homeV2.cta.description') }}
        </p>

        <div class="mt-9 flex flex-wrap items-center justify-center gap-4">
          <router-link
            :to="isAuthenticated ? dashboardPath : '/register'"
            class="inline-flex items-center gap-2.5 rounded-full bg-teal-400 px-8 py-4 text-sm font-semibold text-[#041010] shadow-[0_14px_45px_-8px_rgba(20,184,166,0.55)] transition-all duration-300 hover:bg-teal-300"
          >
            <span>{{ isAuthenticated ? t('homeV2.cta.dashboard') : t('homeV2.cta.register') }}</span>
          </router-link>
          <router-link
            v-if="showModelPlazaEntry"
            to="/model-plaza"
            class="inline-flex items-center gap-2 rounded-full border border-white/20 bg-[#060A0D]/55 px-7 py-4 text-sm font-medium text-[#E2EAEB] backdrop-blur-md transition-colors hover:border-white/40 hover:text-white"
          >
            <span>{{ t('homeV2.cta.exploreModels') }}</span>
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
          <img :src="siteLogo || '/logo.svg'" :alt="siteName" class="h-7 w-7 object-contain" />
          <span class="text-sm font-semibold text-[#F1F5F4]">{{ siteName }}</span>
          <span class="font-mono text-xs text-[#7F9096]">&copy; {{ currentYear }}</span>
        </div>

        <div class="flex flex-wrap items-center justify-center gap-6 text-xs text-[#93A3A8]">
          <a
            v-if="docUrl"
            :href="docUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="transition-colors hover:text-white"
          >
            {{ t('homeV2.footer.apiDocs') }}
          </a>
          <router-link :to="isAuthenticated ? dashboardPath : '/login'" class="transition-colors hover:text-white">
            {{ isAuthenticated ? t('homeV2.nav.dashboard') : t('homeV2.nav.login') }}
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

.sim-line {
  animation: simFade 0.28s ease-out forwards;
}

@keyframes simFade {
  from { opacity: 0; transform: translateY(4px); }
  to { opacity: 1; transform: translateY(0); }
}

@media (prefers-reduced-motion: reduce) {
  .atlas-hero-copy,
  [data-reveal] {
    opacity: 1 !important;
    transform: none !important;
    animation: none !important;
    transition: none !important;
  }
}
</style>
