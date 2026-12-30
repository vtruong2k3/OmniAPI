<script setup lang="ts">
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

interface ModelGlassCard {
  id: string
  name: string
  provider: string
  category: 'reasoning' | 'multimodal' | 'fast'
  accentHex: string
  auroraGradient: string
  glowRgba: string
  logoUrl: string
  isMonochrome?: boolean
  tagline: string
  context: string
  latency: string
  highlight: string
}

const props = withDefaults(
  defineProps<{
    showModelPlazaEntry?: boolean
    cardBackdropUrl?: string
  }>(),
  {
    showModelPlazaEntry: false,
    cardBackdropUrl: '',
  }
)

const MODELS = computed<ModelGlassCard[]>(() => [
  {
    id: 'claude-opus-5-6',
    name: 'Claude Opus 5.6',
    provider: 'Anthropic',
    category: 'reasoning',
    accentHex: '#F5B971',
    auroraGradient:
      'radial-gradient(120% 90% at 88% 12%, rgba(245,185,113,0.42) 0%, rgba(245,185,113,0.08) 42%, transparent 72%), radial-gradient(90% 80% at 15% 88%, rgba(20,184,166,0.28) 0%, transparent 65%), linear-gradient(155deg, rgba(16,28,38,0.88) 0%, rgba(6,11,18,0.96) 100%)',
    glowRgba: 'rgba(245, 185, 113, 0.14)',
    logoUrl: '/model-icons/claude.svg',
    tagline: t('homeV2.coverflow.taglines.claude'),
    context: '1M',
    latency: '~190ms',
    highlight: 'Fast 2× & Prompt Cache',
  },
  {
    id: 'gpt-6.3-astra',
    name: 'GPT-6.3 Astra',
    provider: 'OpenAI',
    category: 'reasoning',
    accentHex: '#34D399',
    auroraGradient:
      'radial-gradient(115% 85% at 85% 15%, rgba(52,211,153,0.42) 0%, rgba(16,185,129,0.08) 44%, transparent 74%), radial-gradient(95% 80% at 12% 85%, rgba(56,189,248,0.26) 0%, transparent 65%), linear-gradient(155deg, rgba(10,30,36,0.88) 0%, rgba(5,10,16,0.96) 100%)',
    glowRgba: 'rgba(52, 211, 153, 0.16)',
    logoUrl: '/model-icons/openai.svg',
    tagline: t('homeV2.coverflow.taglines.gpt'),
    context: '272K+',
    latency: '~165ms',
    highlight: 'Codex & Ultra Fast',
  },
  {
    id: 'gemini-4-neon',
    name: 'Gemini 4 Neon',
    provider: 'Google DeepMind',
    category: 'multimodal',
    accentHex: '#38BDF8',
    auroraGradient:
      'radial-gradient(120% 90% at 84% 12%, rgba(56,189,248,0.45) 0%, rgba(14,165,233,0.10) 44%, transparent 72%), radial-gradient(95% 85% at 15% 88%, rgba(45,212,191,0.32) 0%, transparent 64%), linear-gradient(155deg, rgba(10,24,42,0.88) 0%, rgba(5,9,17,0.96) 100%)',
    glowRgba: 'rgba(56, 189, 248, 0.2)',
    logoUrl: '/model-icons/gemini.svg',
    tagline: t('homeV2.coverflow.taglines.geminiNeon'),
    context: '2M',
    latency: '~210ms',
    highlight: 'Native Multimodal',
  },
  {
    id: 'deepseek-r1',
    name: 'DeepSeek R1',
    provider: 'DeepSeek',
    category: 'reasoning',
    accentHex: '#2DD4BF',
    auroraGradient:
      'radial-gradient(120% 88% at 86% 14%, rgba(45,212,191,0.45) 0%, rgba(20,184,166,0.10) 45%, transparent 74%), radial-gradient(95% 80% at 14% 88%, rgba(56,189,248,0.28) 0%, transparent 66%), linear-gradient(155deg, rgba(8,28,36,0.88) 0%, rgba(5,9,17,0.96) 100%)',
    glowRgba: 'rgba(45, 212, 191, 0.18)',
    logoUrl: '/model-icons/deepseek.svg',
    tagline: t('homeV2.coverflow.taglines.deepseek'),
    context: '128K',
    latency: '~230ms',
    highlight: 'Open Reasoning',
  },
  {
    id: 'grok-4.5',
    name: 'Grok 4.5',
    provider: 'xAI',
    category: 'multimodal',
    accentHex: '#E2E8F0',
    auroraGradient:
      'radial-gradient(115% 85% at 84% 12%, rgba(226,232,240,0.34) 0%, rgba(148,163,184,0.08) 44%, transparent 74%), radial-gradient(95% 85% at 16% 88%, rgba(56,189,248,0.22) 0%, transparent 66%), linear-gradient(155deg, rgba(18,25,36,0.88) 0%, rgba(5,9,17,0.96) 100%)',
    glowRgba: 'rgba(148, 163, 184, 0.16)',
    logoUrl: '/model-icons/grok.svg',
    isMonochrome: true,
    tagline: t('homeV2.coverflow.taglines.grok'),
    context: '1M',
    latency: '~225ms',
    highlight: 'Realtime & Media',
  },
  {
    id: 'gemini-3.5-flash-lite',
    name: 'Gemini 3.5 Flash Lite',
    provider: 'Google DeepMind',
    category: 'fast',
    accentHex: '#5EEAD4',
    auroraGradient:
      'radial-gradient(115% 85% at 86% 16%, rgba(94,234,212,0.46) 0%, rgba(56,189,248,0.12) 45%, transparent 74%), radial-gradient(90% 80% at 14% 86%, rgba(245,185,113,0.18) 0%, transparent 65%), linear-gradient(155deg, rgba(9,26,34,0.88) 0%, rgba(5,9,17,0.96) 100%)',
    glowRgba: 'rgba(94, 234, 212, 0.18)',
    logoUrl: '/model-icons/gemini.svg',
    tagline: t('homeV2.coverflow.taglines.geminiLite'),
    context: '1M',
    latency: '~85ms',
    highlight: 'Sub-100ms Stream',
  },
])

const CATEGORIES = computed(() => [
  { id: 'all' as const, label: t('homeV2.coverflow.categories.all') },
  { id: 'reasoning' as const, label: t('homeV2.coverflow.categories.reasoning') },
  { id: 'multimodal' as const, label: t('homeV2.coverflow.categories.multimodal') },
  { id: 'fast' as const, label: t('homeV2.coverflow.categories.fast') },
])

type CategoryId = 'all' | 'reasoning' | 'multimodal' | 'fast'

const activeCategory = ref<CategoryId>('all')
const activeIndex = ref(0)
const copiedId = ref<string | null>(null)
const dragStartX = ref<number | null>(null)

const filteredModels = computed(() => {
  if (activeCategory.value === 'all') return MODELS.value
  return MODELS.value.filter((m) => m.category === activeCategory.value)
})

const currentModel = computed(() => {
  const list = filteredModels.value
  return list[activeIndex.value % list.length] || list[0]
})

function setCategory(cat: CategoryId) {
  activeCategory.value = cat
  activeIndex.value = 0
}

function step(delta: number) {
  const len = filteredModels.value.length
  if (len <= 1) return
  activeIndex.value = (activeIndex.value + delta + len) % len
}

function selectCard(idx: number) {
  activeIndex.value = idx
}

function getRelativeOffset(idx: number): number {
  const len = filteredModels.value.length
  if (len === 0) return 0
  let diff = idx - activeIndex.value
  if (diff > len / 2) diff -= len
  if (diff < -len / 2) diff += len
  return diff
}

function getCardStyle(idx: number) {
  const offset = getRelativeOffset(idx)
  const abs = Math.abs(offset)

  if (abs > 2) {
    return {
      opacity: 0,
      pointerEvents: 'none' as const,
      transform: `translate3d(${offset > 0 ? 115 : -115}%, 0, -440px) rotateY(${offset > 0 ? -36 : 36}deg) scale(0.66)`,
      zIndex: 1,
    }
  }

  const translateX = offset * 64
  const translateZ = -abs * 155
  const rotateY = -offset * 24
  const scale = abs === 0 ? 1 : abs === 1 ? 0.86 : 0.72
  const opacity = abs === 0 ? 1 : abs === 1 ? 0.72 : 0.34

  return {
    opacity,
    transform: `translate3d(${translateX}%, 0, ${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`,
    zIndex: 20 - abs * 5,
    filter: abs === 0 ? 'none' : abs === 1 ? 'brightness(0.76)' : 'brightness(0.42) blur(1px)',
  }
}

async function copyModelId(id: string) {
  try {
    await navigator.clipboard.writeText(id)
    copiedId.value = id
    setTimeout(() => {
      if (copiedId.value === id) copiedId.value = null
    }, 1800)
  } catch {
    copiedId.value = null
  }
}

function onPointerDown(e: PointerEvent) {
  dragStartX.value = e.clientX
}

function onPointerUp(e: PointerEvent) {
  if (dragStartX.value === null) return
  const dx = e.clientX - dragStartX.value
  dragStartX.value = null
  if (Math.abs(dx) > 48) step(dx < 0 ? 1 : -1)
}

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'ArrowLeft') step(-1)
  if (e.key === 'ArrowRight') step(1)
}
</script>

<template>
  <div
    class="relative w-full py-6 outline-none"
    tabindex="0"
    role="region"
    :aria-label="t('homeV2.coverflow.regionAria')"
    @keydown="onKeydown"
  >
    <!-- Smooth unclipped radial aura shifting per selected model -->
    <div
      class="pointer-events-none absolute left-1/2 top-1/2 h-[640px] w-[1120px] max-w-[100vw] -translate-x-1/2 -translate-y-1/2 transition-all duration-700"
      :style="{
        background: `radial-gradient(ellipse 50% 48% at 50% 52%, ${currentModel.glowRgba} 0%, rgba(16,86,140,0.12) 42%, transparent 72%)`,
      }"
    ></div>

    <!-- Category tabs -->
    <div class="relative z-10 mb-10 flex flex-wrap items-center justify-center gap-2 px-6">
      <button
        v-for="cat in CATEGORIES"
        :key="cat.id"
        type="button"
        class="rounded-full border px-4 py-2 text-xs font-medium tracking-wide transition-all duration-300 sm:text-sm"
        :class="
          activeCategory === cat.id
            ? 'border-teal-300/60 bg-teal-400/15 text-teal-200 shadow-[0_0_26px_rgba(45,212,191,0.22)]'
            : 'border-white/10 bg-white/[0.03] text-[#94A3B8] hover:border-white/25 hover:text-[#F1F5F9]'
        "
        @click="setCategory(cat.id)"
      >
        {{ cat.label }}
      </button>
    </div>

    <!-- 3D Coverflow Stage -->
    <div
      class="coverflow-stage relative mx-auto flex h-[430px] w-full max-w-[1440px] items-center justify-center select-none sm:h-[470px]"
      @pointerdown="onPointerDown"
      @pointerup="onPointerUp"
      @pointercancel="dragStartX = null"
    >
      <article
        v-for="(model, idx) in filteredModels"
        :key="model.id"
        class="coverflow-card group absolute flex h-[390px] w-[300px] cursor-pointer flex-col justify-between overflow-hidden rounded-[28px] border border-white/15 p-7 text-left shadow-[0_34px_95px_-22px_rgba(0,0,0,0.88)] backdrop-blur-xl sm:h-[430px] sm:w-[374px] sm:p-8"
        :class="{ 'ring-1 ring-white/25': getRelativeOffset(idx) === 0 }"
        :style="[getCardStyle(idx), { background: model.auroraGradient }]"
        @click="selectCard(idx)"
      >
        <!-- Optional bespoke raster silk-glass artwork blend when available -->
        <img
          v-if="props.cardBackdropUrl"
          :src="props.cardBackdropUrl"
          alt=""
          class="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover opacity-35 mix-blend-screen transition-transform duration-700 group-hover:scale-125"
          loading="lazy"
        />

        <!-- Iridescent silk sheen overlay -->
        <div class="glass-sheen pointer-events-none absolute inset-0"></div>

        <!-- Razor caustic top rim -->
        <div
          class="pointer-events-none absolute inset-x-0 top-0 h-px opacity-85"
          :style="{ background: `linear-gradient(90deg, transparent, ${model.accentHex}, transparent)` }"
        ></div>

        <!-- Top row -->
        <div class="relative z-10 flex items-start justify-between gap-4">
          <div
            class="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/20 bg-white/[0.06] p-3 shadow-inner backdrop-blur-md"
          >
            <img
              :src="model.logoUrl"
              :alt="model.provider"
              class="h-full w-full object-contain"
              :class="{ 'brightness-0 invert': model.isMonochrome }"
            />
          </div>
          <span
            class="rounded-full border border-white/15 bg-black/25 px-3 py-1 font-mono text-[11px] text-[#DCE6EE] backdrop-blur-md"
          >
            {{ model.provider }}
          </span>
        </div>

        <!-- Middle -->
        <div class="relative z-10 my-auto pt-4">
          <p class="mb-2 font-mono text-[11px] tracking-[0.14em] uppercase" :style="{ color: model.accentHex }">
            {{ model.highlight }}
          </p>
          <h3 class="text-2xl font-semibold tracking-tight text-[#F1F5F9] sm:text-[1.75rem]">
            {{ model.name }}
          </h3>
          <p class="mt-3 text-sm leading-relaxed text-[#BAC8D4]">
            {{ model.tagline }}
          </p>
        </div>

        <!-- Bottom -->
        <div class="relative z-10 border-t border-white/10 pt-4">
          <div class="mb-3 flex items-center justify-between font-mono text-xs text-[#94A3B8]">
            <span>Context <strong class="ml-1 text-[#F1F5F9]">{{ model.context }}</strong></span>
            <span>TTFT <strong class="ml-1 text-[#F1F5F9]">{{ model.latency }}</strong></span>
          </div>
          <button
            type="button"
            class="flex w-full items-center justify-between rounded-xl border border-white/15 bg-black/35 px-3.5 py-2 font-mono text-xs text-[#E2ECF4] backdrop-blur-md transition-colors hover:border-teal-300/60 hover:text-white"
            @click.stop="copyModelId(model.id)"
          >
            <span class="truncate">{{ model.id }}</span>
            <span class="ml-2 shrink-0 text-[11px]" :class="copiedId === model.id ? 'text-teal-300' : 'text-[#94A3B8]'">
              {{ copiedId === model.id ? t('homeV2.coverflow.copied') : t('homeV2.coverflow.copy') }}
            </span>
          </button>
        </div>
      </article>
    </div>

    <!-- Controls -->
    <div class="relative z-20 mt-6 flex flex-wrap items-center justify-center gap-4 px-6">
      <button
        type="button"
        :aria-label="t('homeV2.coverflow.prevAria')"
        class="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-[#F1F5F9] backdrop-blur-md transition-all hover:border-teal-300/60 hover:bg-teal-400/15"
        @click="step(-1)"
      >
        <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M15 19l-7-7 7-7" />
        </svg>
      </button>

      <div class="flex items-center gap-2">
        <button
          v-for="(model, idx) in filteredModels"
          :key="`dot-${model.id}`"
          type="button"
          :aria-label="t('homeV2.coverflow.selectAria', { name: model.name })"
          class="h-1.5 rounded-full transition-all duration-300"
          :class="idx === activeIndex ? 'w-8 bg-teal-300' : 'w-2 bg-white/25 hover:bg-white/45'"
          @click="selectCard(idx)"
        ></button>
      </div>

      <button
        type="button"
        :aria-label="t('homeV2.coverflow.nextAria')"
        class="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-[#F1F5F9] backdrop-blur-md transition-all hover:border-teal-300/60 hover:bg-teal-400/15"
        @click="step(1)"
      >
        <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M9 5l7 7-7 7" />
        </svg>
      </button>

      <router-link
        v-if="props.showModelPlazaEntry"
        to="/model-plaza"
        class="ml-2 inline-flex items-center gap-2 rounded-full border border-white/15 px-5 py-2.5 text-xs font-medium text-[#E2ECF4] transition-colors hover:border-teal-300/55 hover:text-white"
      >
        <span>{{ t('homeV2.coverflow.viewAllPricing') }}</span>
        <svg class="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M13 7l5 5m0 0l-5 5m5-5H6" />
        </svg>
      </router-link>
    </div>
  </div>
</template>

<style scoped>
.coverflow-stage {
  perspective: 1500px;
  transform-style: preserve-3d;
}

.coverflow-card {
  transition:
    transform 0.68s cubic-bezier(0.22, 1, 0.36, 1),
    opacity 0.52s ease,
    filter 0.52s ease,
    border-color 0.35s ease;
  backface-visibility: hidden;
  will-change: transform, opacity;
}

.glass-sheen {
  background:
    radial-gradient(ellipse 70% 55% at 22% 18%, rgba(255, 255, 255, 0.14), transparent 60%),
    linear-gradient(125deg, rgba(255, 255, 255, 0.08) 0%, transparent 42%, rgba(94, 234, 212, 0.06) 100%);
}

@media (prefers-reduced-motion: reduce) {
  .coverflow-card {
    transition-duration: 0.01ms !important;
  }
}
</style>
