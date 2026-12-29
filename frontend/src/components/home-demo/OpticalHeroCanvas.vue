<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from 'vue'
import * as THREE from 'three'

const props = withDefaults(
  defineProps<{
    pointerX?: number
    pointerY?: number
  }>(),
  {
    pointerX: 0,
    pointerY: 0,
  }
)

const containerRef = ref<HTMLDivElement | null>(null)

let renderer: THREE.WebGLRenderer | null = null
let scene: THREE.Scene | null = null
let camera: THREE.PerspectiveCamera | null = null
let rafId: number | null = null
let resizeObserver: ResizeObserver | null = null
let intersectionObserver: IntersectionObserver | null = null
let isVisible = true
let prefersReducedMotion = false

let particles: THREE.Points | null = null
let orbitGroup: THREE.Group | null = null
let smoothX = 0
let smoothY = 0
let elapsed = 0
let lastTime = 0

const disposables: Array<{ dispose: () => void }> = []

function initScene() {
  const el = containerRef.value
  if (!el) return

  const width = Math.max(el.clientWidth, 1)
  const height = Math.max(el.clientHeight, 1)

  scene = new THREE.Scene()
  camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 80)
  camera.position.set(0, 0, 12)

  try {
    renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    })
  } catch {
    return
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  renderer.setSize(width, height)
  renderer.setClearColor(0x000000, 0)
  el.appendChild(renderer.domElement)

  // Optical orbital dust field concentrated around the right prism focal point
  const particleCount = 190
  const positions = new Float32Array(particleCount * 3)
  const colors = new Float32Array(particleCount * 3)

  const cTeal = new THREE.Color(0x14b8a6)
  const cMint = new THREE.Color(0x5eead4)
  const cAmber = new THREE.Color(0xe2954b)
  const cSilver = new THREE.Color(0xcbd5e1)

  for (let i = 0; i < particleCount; i++) {
    const i3 = i * 3
    const spreadRight = Math.random() > 0.22
    const x = spreadRight ? (Math.random() - 0.18) * 18 : (Math.random() - 0.5) * 20
    const y = (Math.random() - 0.5) * 11
    const z = (Math.random() - 0.5) * 10 - 1.5

    positions[i3] = x
    positions[i3 + 1] = y
    positions[i3 + 2] = z

    const pick = Math.random()
    const col = pick < 0.45 ? cTeal : pick < 0.78 ? cMint : pick < 0.92 ? cSilver : cAmber
    colors[i3] = col.r
    colors[i3 + 1] = col.g
    colors[i3 + 2] = col.b
  }

  const particleGeo = new THREE.BufferGeometry()
  particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  particleGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3))

  // Soft circular glow texture via offscreen canvas
  const spriteCanvas = document.createElement('canvas')
  spriteCanvas.width = 64
  spriteCanvas.height = 64
  const sctx = spriteCanvas.getContext('2d')
  if (sctx) {
    const grad = sctx.createRadialGradient(32, 32, 0, 32, 32, 32)
    grad.addColorStop(0, 'rgba(255,255,255,1)')
    grad.addColorStop(0.28, 'rgba(255,255,255,0.65)')
    grad.addColorStop(1, 'rgba(255,255,255,0)')
    sctx.fillStyle = grad
    sctx.fillRect(0, 0, 64, 64)
  }
  const spriteTex = new THREE.CanvasTexture(spriteCanvas)

  const particleMat = new THREE.PointsMaterial({
    size: 0.16,
    map: spriteTex,
    vertexColors: true,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  })

  particles = new THREE.Points(particleGeo, particleMat)
  scene.add(particles)
  disposables.push(particleGeo, particleMat, spriteTex)

  // Minimal whisper-thin precision optical arcs centered right-of-center to echo the 3D glass prism
  orbitGroup = new THREE.Group()
  orbitGroup.position.set(2.35, -0.05, -0.8)

  const ringConfigs = [
    { radius: 3.35, tube: 0.008, color: 0x5eead4, opacity: 0.24, rx: 1.18, ry: 0.35, rz: 0.2 },
    { radius: 4.15, tube: 0.006, color: 0x14b8a6, opacity: 0.16, rx: 0.85, ry: -0.62, rz: 0.4 },
    { radius: 4.85, tube: 0.005, color: 0xe2954b, opacity: 0.12, rx: 1.4, ry: 0.18, rz: -0.35 },
  ]

  ringConfigs.forEach((cfg) => {
    const geo = new THREE.TorusGeometry(cfg.radius, cfg.tube, 12, 160)
    const mat = new THREE.MeshBasicMaterial({
      color: cfg.color,
      transparent: true,
      opacity: cfg.opacity,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
    const mesh = new THREE.Mesh(geo, mat)
    mesh.rotation.set(cfg.rx, cfg.ry, cfg.rz)
    orbitGroup?.add(mesh)
    disposables.push(geo, mat)
  })

  scene.add(orbitGroup)
}

function handleResize() {
  const el = containerRef.value
  if (!el || !renderer || !camera) return
  const width = Math.max(el.clientWidth, 1)
  const height = Math.max(el.clientHeight, 1)
  camera.aspect = width / height
  camera.updateProjectionMatrix()
  renderer.setSize(width, height)
}

function renderFrame(now: number) {
  if (!renderer || !scene || !camera) return

  if (!lastTime) lastTime = now
  const dt = Math.min((now - lastTime) / 1000, 0.05)
  lastTime = now

  if (!prefersReducedMotion) {
    elapsed += dt
  }

  // Smooth spring damping toward pointer
  smoothX += (props.pointerX - smoothX) * Math.min(1, dt * 4.5)
  smoothY += (props.pointerY - smoothY) * Math.min(1, dt * 4.5)

  camera.position.x = smoothX * 0.65
  camera.position.y = -smoothY * 0.42
  camera.lookAt(0, 0, -1.2)

  if (particles) {
    particles.rotation.y = elapsed * 0.025 + smoothX * 0.06
    particles.rotation.x = Math.sin(elapsed * 0.14) * 0.03 + smoothY * 0.04
  }

  if (orbitGroup) {
    orbitGroup.rotation.z = elapsed * 0.055
    orbitGroup.rotation.y = elapsed * 0.035 + smoothX * 0.14
    orbitGroup.rotation.x = smoothY * 0.1
  }

  renderer.render(scene, camera)

  if (isVisible && !prefersReducedMotion) {
    rafId = requestAnimationFrame(renderFrame)
  } else {
    rafId = null
  }
}

function startLoop() {
  if (rafId !== null || !renderer) return
  lastTime = 0
  rafId = requestAnimationFrame(renderFrame)
}

function stopLoop() {
  if (rafId !== null) {
    cancelAnimationFrame(rafId)
    rafId = null
  }
}

onMounted(() => {
  prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
  initScene()

  if (containerRef.value) {
    resizeObserver = new ResizeObserver(handleResize)
    resizeObserver.observe(containerRef.value)

    intersectionObserver = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true
        if (isVisible && !prefersReducedMotion) {
          startLoop()
        } else {
          stopLoop()
        }
      },
      { threshold: 0.05 }
    )
    intersectionObserver.observe(containerRef.value)
  }

  if (prefersReducedMotion) {
    renderFrame(performance.now())
  } else {
    startLoop()
  }
})

onBeforeUnmount(() => {
  stopLoop()
  resizeObserver?.disconnect()
  intersectionObserver?.disconnect()
  disposables.forEach((d) => d.dispose())
  disposables.length = 0
  if (renderer) {
    renderer.dispose()
    renderer.domElement.remove()
    renderer = null
  }
  scene = null
  camera = null
  particles = null
  orbitGroup = null
})
</script>

<template>
  <div ref="containerRef" class="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true"></div>
</template>
