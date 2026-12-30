<script setup lang="ts">
import { ref, watch, onMounted, onBeforeUnmount } from 'vue'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

// Transparent 3D glass-stack overlay driven directly by Demo 3's scroll progress.
// Context_globe inside the GLB is intentionally hidden so our single OmniAtlas3D
// globe seamlessly shrinks, dissolves into particles, and reassembles on reverse scroll.
const props = withDefaults(
  defineProps<{
    progress: number // 0 = base plate only, 1 = fully unfolded 7 glass layers + core pulses
    paused?: boolean
  }>(),
  {
    progress: 0,
    paused: false,
  }
)

const hostRef = ref<HTMLElement | null>(null)
const layerOpacity = ref(0)

let renderer: THREE.WebGLRenderer | null = null
let scene: THREE.Scene | null = null
let camera: THREE.PerspectiveCamera | null = null
let stagePivot: THREE.Group | null = null
let modelRoot: THREE.Object3D | null = null
let channelNode: THREE.Object3D | null = null
let transferNode: THREE.Object3D | null = null
let mixer: THREE.AnimationMixer | null = null
let clipAction: THREE.AnimationAction | null = null
let clipDuration = 8

let resizeObserver: ResizeObserver | null = null
let rafId: number | null = null
let disposed = false
let initialized = false
let smoothP = 0
let lastTime = 0
const disposables: Array<{ dispose: () => void }> = []

const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
const smoothstep = (e0: number, e1: number, x: number) => {
  const t = clamp01((x - e0) / (e1 - e0 || 1))
  return t * t * (3 - 2 * t)
}

function disposeObject(obj: THREE.Object3D) {
  obj.traverse((child) => {
    if (child instanceof THREE.Mesh || child instanceof THREE.Line || child instanceof THREE.Points) {
      child.geometry?.dispose()
      const mat = child.material
      if (Array.isArray(mat)) mat.forEach((m) => m.dispose())
      else mat?.dispose()
    }
  })
}

async function initOverlay(host: HTMLElement) {
  if (initialized || disposed) return
  initialized = true

  const w = Math.max(host.clientWidth, 320)
  const h = Math.max(host.clientHeight, 360)

  scene = new THREE.Scene()
  camera = new THREE.PerspectiveCamera(34, w / h, 0.1, 80)
  camera.position.set(0, 3.85, 12.2)
  camera.lookAt(0, -0.05, 0)

  renderer = new THREE.WebGLRenderer({
    alpha: true,
    antialias: true,
    powerPreference: 'high-performance',
  })
  renderer.setClearColor(0x000000, 0)
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  renderer.setSize(w, h, false)
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.06
  renderer.domElement.style.display = 'block'
  renderer.domElement.style.width = '100%'
  renderer.domElement.style.height = '100%'
  host.innerHTML = ''
  host.appendChild(renderer.domElement)

  const pmrem = new THREE.PMREMGenerator(renderer)
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
  scene.environment = envTex
  scene.environmentIntensity = 0.92
  pmrem.dispose()
  disposables.push(envTex)

  // Match OmniAtlas3D's sapphire / ice-cyan lighting palette so the glass feels native
  const keyLight = new THREE.DirectionalLight(0xdcf1ff, 2.6)
  keyLight.position.set(-4, 8, 6)
  scene.add(keyLight)

  const rimLight = new THREE.DirectionalLight(0x3ba8ff, 2.9)
  rimLight.position.set(5, 3, -5)
  scene.add(rimLight)

  const fillLight = new THREE.DirectionalLight(0x52e0ff, 1.35)
  fillLight.position.set(2, -3, 5)
  scene.add(fillLight)

  stagePivot = new THREE.Group()
  scene.add(stagePivot)

  const gltf = await new GLTFLoader().loadAsync('/home-demo/orbit/OmniAPI-Cache.glb')
  if (disposed) {
    disposeObject(gltf.scene)
    return
  }

  modelRoot = gltf.scene
  // Hide the GLB's own mismatched teal globe so only our real OmniAtlas3D globe is shown
  const duplicateGlobe = modelRoot.getObjectByName('Context_globe')
  if (duplicateGlobe) duplicateGlobe.visible = false
  channelNode = modelRoot.getObjectByName('Channel') || null
  transferNode = modelRoot.getObjectByName('Transfer') || null
  if (channelNode) channelNode.visible = false
  if (transferNode) transferNode.visible = false

  // Harmonize glass & emissive palette as smoked obsidian-sapphire glass matching OmniAtlas3D
  modelRoot.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh)) return
    const mat = obj.material as THREE.MeshStandardMaterial
    if (!mat) return
    if (mat.name === 'Jade glass') {
      mat.color.set('#0a345c')
      mat.transparent = true
      mat.depthWrite = false
      mat.metalness = 0.62
      mat.roughness = 0.07
      mat.opacity = 0.42
      mat.envMapIntensity = 1.75
    } else if (mat.name === 'Quartz glass') {
      mat.color.set('#071b2e')
      mat.transparent = true
      mat.depthWrite = false
      mat.metalness = 0.72
      mat.roughness = 0.06
      mat.opacity = 0.38
      mat.envMapIntensity = 1.85
    } else if (mat.name === 'Laser') {
      mat.color.set('#7be8ff')
      mat.emissive.set('#44d8ff')
      mat.toneMapped = false
    } else if (mat.name === 'Data') {
      mat.color.set('#2ec7ff')
      mat.emissive.set('#1aaeff')
    } else if (mat.name === 'Circuit') {
      mat.color.set('#1c64b0')
      mat.emissive.set('#1672d6')
    } else if (mat.name === 'Etched') {
      mat.color.set('#1f5a96')
      mat.emissive.set('#12467c')
    } else if (/^(Silver|Titanium|Copper|Black ceramic)$/.test(mat.name)) {
      mat.envMapIntensity = 1.75
    }
  })

  stagePivot.add(modelRoot)

  if (gltf.animations.length > 0) {
    const clip = gltf.animations[0]
    clipDuration = Math.max(clip.duration, 0.001)
    mixer = new THREE.AnimationMixer(modelRoot)
    clipAction = mixer.clipAction(clip)
    clipAction.play()
    clipAction.paused = true
    clipAction.time = 0
    mixer.update(0)
  }

  const handleResize = () => {
    if (!host || !renderer || !camera || !stagePivot) return
    const rw = Math.max(host.clientWidth, 320)
    const rh = Math.max(host.clientHeight, 360)
    camera.aspect = rw / rh
    camera.updateProjectionMatrix()
    renderer.setSize(rw, rh, false)
    // Exact perspective match to OmniAtlas3D's stage-2 dock (64% desktop / 50% mobile)
    const halfSpanW = 12.2 * Math.tan(THREE.MathUtils.degToRad(17)) * (rw / rh)
    stagePivot.position.x = rw >= 1024 ? (0.64 - 0.5) * 2 * halfSpanW : 0
    stagePivot.position.y = rw >= 1024 ? -0.35 : -0.3
    stagePivot.scale.setScalar(rw < 640 ? 0.56 : rw < 1024 ? 0.68 : 0.84)
  }

  resizeObserver = new ResizeObserver(handleResize)
  resizeObserver.observe(host)
  handleResize()

  lastTime = performance.now()
  const tick = (now: number) => {
    if (disposed || !renderer || !scene || !camera || !stagePivot) return
    rafId = requestAnimationFrame(tick)

    const dt = Math.min(0.06, Math.max(0, (now - lastTime) / 1000))
    lastTime = now
    if (document.hidden) return

    const targetP = clamp01(props.progress)
    smoothP += (targetP - smoothP) * (1 - Math.pow(0.0006, dt))

    // Stay hidden until the globe begins dissolving (0.44), then fade in ALREADY separating into 7 layers
    const vis = smoothstep(0.44, 0.62, smoothP)
    layerOpacity.value = vis

    if (vis <= 0.005) {
      renderer.clear()
      return
    }

    const unfoldP = 0.26 + smoothstep(0.44, 0.96, smoothP) * 0.74
    if (channelNode) channelNode.visible = unfoldP > 0.32
    if (transferNode) transferNode.visible = unfoldP > 0.32
    if (mixer && clipAction) {
      clipAction.time = THREE.MathUtils.clamp(unfoldP * clipDuration, 0, clipDuration)
      mixer.update(0)
    }

    renderer.render(scene, camera)
  }

  rafId = requestAnimationFrame(tick)
}

watch(
  () => props.progress,
  (val) => {
    if (!initialized && val > 0.01 && hostRef.value) {
      initOverlay(hostRef.value).catch(() => {
        initialized = false
      })
    }
  }
)

onMounted(() => {
  if (props.progress > 0.01 && hostRef.value) {
    initOverlay(hostRef.value).catch(() => {
      initialized = false
    })
  }
})

onBeforeUnmount(() => {
  disposed = true
  resizeObserver?.disconnect()
  if (rafId !== null) cancelAnimationFrame(rafId)
  if (modelRoot) disposeObject(modelRoot)
  disposables.forEach((d) => d.dispose())
  renderer?.dispose()
})
</script>

<template>
  <div
    class="pointer-events-none absolute inset-0 z-10 overflow-hidden transition-opacity duration-200"
    :style="{ opacity: layerOpacity }"
    aria-hidden="true"
  >
    <div ref="hostRef" class="h-full w-full"></div>
  </div>
</template>
