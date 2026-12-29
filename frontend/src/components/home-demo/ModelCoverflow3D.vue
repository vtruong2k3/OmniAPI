<script setup lang="ts">
import { ref, computed } from 'vue'

interface DemoModelCard {
  id: string
  name: string
  provider: string
  category: 'reasoning' | 'multimodal' | 'fast'
  accentHex: string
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
  }>(),
  {
    showModelPlazaEntry: false,
  }
)

const MODELS: DemoModelCard[] = [
  {
    id: 'claude-opus-5-6',
    name: 'Claude Opus 5.6',
    provider: 'Anthropic',
    category: 'reasoning',
    accentHex: '#E2954B',
    glowRgba: 'rgba(226, 149, 75, 0.28)',
    logoUrl: '/model-icons/claude.svg',
    tagline: 'Tư duy mở rộng (Adaptive Thinking) & lập trình kiến trúc dài hạn với cache hit cao.',
    context: '1M',
    latency: '~190ms',
    highlight: 'Fast 2× & Prompt Cache',
  },
  {
    id: 'gpt-6.3-astra',
    name: 'GPT-6.3 Astra',
    provider: 'OpenAI',
    category: 'reasoning',
    accentHex: '#10B981',
    glowRgba: 'rgba(16, 185, 129, 0.28)',
    logoUrl: '/model-icons/openai.svg',
    tagline: 'Mô hình flagship hỗ trợ Codex, Responses WebSocket & Ultra Fast service tier.',
    context: '272K+',
    latency: '~165ms',
    highlight: 'Codex & Ultra Fast',
  },
  {
    id: 'gemini-4-neon',
    name: 'Gemini 4 Neon',
    provider: 'Google DeepMind',
    category: 'multimodal',
    accentHex: '#3B82F6',
    glowRgba: 'rgba(59, 130, 246, 0.28)',
    logoUrl: '/model-icons/gemini.svg',
    tagline: 'Đa phương thức tự nhiên, hiểu hình ảnh/video và tích hợp Google Search gốc.',
    context: '2M',
    latency: '~210ms',
    highlight: 'Native Multimodal',
  },
  {
    id: 'deepseek-r1',
    name: 'DeepSeek R1',
    provider: 'DeepSeek',
    category: 'reasoning',
    accentHex: '#14B8A6',
    glowRgba: 'rgba(20, 184, 166, 0.3)',
    logoUrl: '/model-icons/deepseek.svg',
    tagline: 'Suy luận minh bạch chuỗi tư duy (CoT) với chi phí trên mỗi triệu token tối ưu.',
    context: '128K',
    latency: '~230ms',
    highlight: 'Open Reasoning',
  },
  {
    id: 'grok-4.5',
    name: 'Grok 4.5',
    provider: 'xAI',
    category: 'multimodal',
    accentHex: '#CBD5E1',
    glowRgba: 'rgba(203, 213, 225, 0.22)',
    logoUrl: '/model-icons/grok.svg',
    isMonochrome: true,
    tagline: 'Xử lý ngữ cảnh thời gian thực, hỗ trợ tạo ảnh/video & remote compaction.',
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
    glowRgba: 'rgba(94, 234, 212, 0.26)',
    logoUrl: '/model-icons/gemini.svg',
    tagline: 'Độ trễ cực thấp cho tác vụ gợi ý mã, phân loại và agent phản hồi tức thì.',
    context: '1M',
    latency: '~85ms',
    highlight: 'Sub-100ms Stream',
  },
]

const CATEGORIES = [
  { id: 'all', label: 'Tất cả' },
  { id: 'reasoning', label: 'Suy luận' },
  { id: 'multimodal', label: 'Đa phương thức' },
  { id: 'fast', label: 'Tốc độ cao' },
] as const

type CategoryId = (typeof CATEGORIES)[number]['id']

const activeCategory = ref<CategoryId>('all')
const activeIndex = ref(0)
const copiedId = ref<string | null>(null)
const dragStartX = ref<number | null>(null)

const filteredModels = computed(() => {
  if (activeCategory.value === 'all') return MODELS
  return MODELS.filter((m) => m.category === activeCategory.value)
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
      transform: `translate3d(${offset > 0 ? 115 : -115}%, 0, -420px) rotateY(${offset > 0 ? -36 : 36}deg) scale(0.68)`,
      zIndex: 1,
    }
  }

  const translateX = offset * 62
  const translateZ = -abs * 150
  const rotateY = -offset * 22
  const scale = abs === 0 ? 1 : abs === 1 ? 0.86 : 0.72
  const opacity = abs === 0 ? 1 : abs === 1 ? 0.72 : 0.34

  return {
    opacity,
    transform: `translate3d(${translateX}%, 0, ${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`,
    zIndex: 20 - abs * 5,
    filter: abs === 0 ? 'none' : abs === 1 ? 'brightness(0.75)' : 'brightness(0.45) blur(1px)',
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
  if (Math.abs(dx) > 48) {
    step(dx < 0 ? 1 : -1)
  }
}

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'ArrowLeft') step(-1)
  if (e.key === 'ArrowRight') step(1)
}
</script>

<template>
  <div
    class="relative w-full overflow-hidden py-6 outline-none"
    tabindex="0"
    role="region"
    aria-label="Danh mục mô hình 3D"
    @keydown="onKeydown"
  >
    <!-- Ambient backdrop tint shifts smoothly with active model -->
    <div
      class="pointer-events-none absolute left-1/2 top-1/2 h-[540px] w-[920px] max-w-[95vw] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[120px] transition-all duration-700"
      :style="{ background: currentModel.glowRgba }"
    ></div>

    <!-- Category filter pills -->
    <div class="relative z-10 mb-10 flex flex-wrap items-center justify-center gap-2 px-6">
      <button
        v-for="cat in CATEGORIES"
        :key="cat.id"
        type="button"
        class="rounded-full border px-4 py-2 text-xs font-medium tracking-wide transition-all duration-300 sm:text-sm"
        :class="
          activeCategory === cat.id
            ? 'border-teal-400/60 bg-teal-500/15 text-teal-200 shadow-[0_0_24px_rgba(20,184,166,0.2)]'
            : 'border-white/10 bg-white/[0.03] text-[#93A3A8] hover:border-white/25 hover:text-[#F1F5F4]'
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
        class="coverflow-card group absolute flex h-[390px] w-[300px] cursor-pointer flex-col justify-between overflow-hidden rounded-[28px] border border-white/15 bg-[#0C1419]/90 p-7 text-left shadow-[0_32px_90px_-20px_rgba(0,0,0,0.85)] sm:h-[430px] sm:w-[370px] sm:p-8"
        :class="{ 'is-active ring-1 ring-white/25': getRelativeOffset(idx) === 0 }"
        :style="getCardStyle(idx)"
        @click="selectCard(idx)"
      >
        <!-- Layered bespoke 3D fluted glass macro photo texture -->
        <img
          src="/home-demo/ecosystem-glass-macro.jpg"
          alt=""
          class="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover opacity-55 transition-transform duration-700 group-hover:scale-125"
          loading="lazy"
        />
        <!-- Dynamic per-model color refraction wash -->
        <div
          class="pointer-events-none absolute inset-0 transition-opacity duration-500"
          :style="{
            background: `radial-gradient(circle at 82% 18%, ${model.glowRgba}, transparent 55%), linear-gradient(180deg, rgba(6,10,13,0.35) 0%, rgba(6,10,13,0.88) 88%)`,
          }"
        ></div>
        <!-- Top hairline reflection -->
        <div
          class="pointer-events-none absolute inset-x-0 top-0 h-px opacity-70"
          :style="{ background: `linear-gradient(90deg, transparent, ${model.accentHex}, transparent)` }"
        ></div>

        <!-- Top row: Emblem + Provider label -->
        <div class="relative z-10 flex items-start justify-between gap-4">
          <div
            class="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/15 bg-[#060A0D]/70 p-3 backdrop-blur-md"
          >
            <img
              :src="model.logoUrl"
              :alt="model.provider"
              class="h-full w-full object-contain"
              :class="{ 'brightness-0 invert': model.isMonochrome }"
            />
          </div>
          <span
            class="rounded-full border border-white/15 bg-black/35 px-3 py-1 font-mono text-[11px] text-[#CBD5E1] backdrop-blur-md"
          >
            {{ model.provider }}
          </span>
        </div>

        <!-- Middle: Model Title + Description -->
        <div class="relative z-10 my-auto pt-4">
          <p class="mb-2 font-mono text-[11px] tracking-[0.14em] uppercase" :style="{ color: model.accentHex }">
            {{ model.highlight }}
          </p>
          <h3 class="text-2xl font-semibold tracking-tight text-[#F1F5F4] sm:text-[1.75rem]">
            {{ model.name }}
          </h3>
          <p class="mt-3 text-sm leading-relaxed text-[#B2C0C4]">
            {{ model.tagline }}
          </p>
        </div>

        <!-- Bottom: Telemetry hairline & copy model ID -->
        <div class="relative z-10 border-t border-white/10 pt-4">
          <div class="mb-3 flex items-center justify-between font-mono text-xs text-[#93A3A8]">
            <span>Context <strong class="ml-1 text-[#F1F5F4]">{{ model.context }}</strong></span>
            <span>TTFT <strong class="ml-1 text-[#F1F5F4]">{{ model.latency }}</strong></span>
          </div>
          <button
            type="button"
            class="flex w-full items-center justify-between rounded-xl border border-white/10 bg-black/45 px-3.5 py-2 font-mono text-xs text-[#D5E1E4] backdrop-blur-md transition-colors hover:border-teal-400/50 hover:text-white"
            @click.stop="copyModelId(model.id)"
          >
            <span class="truncate">{{ model.id }}</span>
            <span class="ml-2 shrink-0 text-[11px]" :class="copiedId === model.id ? 'text-teal-300' : 'text-[#93A3A8]'">
              {{ copiedId === model.id ? 'Đã chép' : 'Copy' }}
            </span>
          </button>
        </div>
      </article>
    </div>

    <!-- Navigation Controls -->
    <div class="relative z-20 mt-6 flex flex-wrap items-center justify-center gap-4 px-6">
      <button
        type="button"
        aria-label="Mô hình trước"
        class="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-[#F1F5F4] backdrop-blur-md transition-all hover:border-teal-400/50 hover:bg-teal-500/15"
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
          :aria-label="`Chọn ${model.name}`"
          class="h-1.5 rounded-full transition-all duration-300"
          :class="idx === activeIndex ? 'w-8 bg-teal-400' : 'w-2 bg-white/25 hover:bg-white/45'"
          @click="selectCard(idx)"
        ></button>
      </div>

      <button
        type="button"
        aria-label="Mô hình tiếp theo"
        class="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-[#F1F5F4] backdrop-blur-md transition-all hover:border-teal-400/50 hover:bg-teal-500/15"
        @click="step(1)"
      >
        <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M9 5l7 7-7 7" />
        </svg>
      </button>

      <router-link
        v-if="props.showModelPlazaEntry"
        to="/model-plaza"
        class="ml-2 inline-flex items-center gap-2 rounded-full border border-white/15 px-5 py-2.5 text-xs font-medium text-[#D5E1E4] transition-colors hover:border-teal-400/50 hover:text-white"
      >
        <span>Xem toàn bộ bảng giá</span>
        <svg class="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M13 7l5 5m0 0l-5 5m5-5H6" />
        </svg>
      </router-link>
    </div>
  </div>
</template>

<style scoped>
.coverflow-stage {
  perspective: 1450px;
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

@media (prefers-reduced-motion: reduce) {
  .coverflow-card {
    transition-duration: 0.01ms !important;
  }
}
</style>
