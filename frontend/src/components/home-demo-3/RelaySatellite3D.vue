<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from 'vue'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'

export interface RelayTargetPoint {
  id: 'hanoi' | 'delhi' | 'manila' | 'tokyo'
  name: string
  x: number
  y: number
  z: number
  nx: number
  ny: number
  nz: number
}

export interface RelayFrameState {
  width: number
  height: number
  globeCenterX: number
  globeCenterY: number
  globeRadius: number
  targets: RelayTargetPoint[]
  progress: number
  dt: number
  paused: boolean
  activePool: 0 | 1 | 2
  poolFault: boolean
}

interface LabelState {
  id: RelayTargetPoint['id']
  name: string
  x: number
  y: number
  opacity: number
  color: string
  strong: boolean
}

const hostRef = ref<HTMLElement | null>(null)
const labels = ref<LabelState[]>([
  { id: 'hanoi', name: 'Hà Nội', x: 0, y: 0, opacity: 0, color: '#4fffe8', strong: true },
  { id: 'delhi', name: 'Delhi', x: 0, y: 0, opacity: 0, color: '#5ab6ff', strong: false },
  { id: 'manila', name: 'Manila', x: 0, y: 0, opacity: 0, color: '#b08cff', strong: false },
  { id: 'tokyo', name: 'Tokyo', x: 0, y: 0, opacity: 0, color: '#ffcf6e', strong: false },
])

// Ethereal luminous colors matching the volumetric light style while staying distinct
const CITY_HEX: Record<RelayTargetPoint['id'], string> = {
  hanoi: '#4fffe8', // Aqua mint (primary)
  delhi: '#5ab6ff', // Sky blue
  manila: '#b08cff', // Electric lavender
  tokyo: '#ffcf6e', // Warm gold
}
const ACTIVE_HEX = '#4fffe8'
const FAULT_HEX = '#ff6464'

const COL_WHITE = new THREE.Color(0xffffff)
const COL_CACHE = new Map<string, THREE.Color>()
const getColor = (hex: string) => {
  let c = COL_CACHE.get(hex)
  if (!c) {
    c = new THREE.Color(hex)
    COL_CACHE.set(hex, c)
  }
  return c
}

const MAX_BEAMS = 4

const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
const smoothstep = (e0: number, e1: number, x: number) => {
  const t = clamp01((x - e0) / (e1 - e0 || 1))
  return t * t * (3 - 2 * t)
}

function createGlowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 128
  canvas.height = 128
  const ctx = canvas.getContext('2d')!
  const grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
  for (const [stop, alpha] of [
    [0, 1],
    [0.06, 0.96],
    [0.14, 0.54],
    [0.32, 0.2],
    [0.6, 0.05],
    [1, 0],
  ] as const) {
    grad.addColorStop(stop, `rgba(255,255,255,${alpha})`)
  }
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 128, 128)
  return new THREE.CanvasTexture(canvas)
}

function disposeHierarchy(obj: THREE.Object3D) {
  obj.traverse((child) => {
    if (child instanceof THREE.Mesh || child instanceof THREE.Line || child instanceof THREE.Points) {
      child.geometry?.dispose()
      const mat = child.material
      if (Array.isArray(mat)) mat.forEach((m) => m.dispose())
      else mat?.dispose()
    } else if (child instanceof THREE.Sprite) {
      child.material?.dispose()
    }
  })
}

interface BeamBundle {
  core: THREE.Mesh
  coreMat: THREE.MeshBasicMaterial
  cone: THREE.Mesh
  coneMat: THREE.ShaderMaterial
  dot: THREE.Group
  dotGlow: THREE.Sprite
  dotRingMat: THREE.MeshBasicMaterial
  packets: THREE.Sprite[]
  sonar: THREE.Mesh[]
  curColor: THREE.Color
  curStrength: number
}

let renderer: THREE.WebGLRenderer | null = null
let scene: THREE.Scene | null = null
let camera: THREE.OrthographicCamera | null = null
let satAnchor: THREE.Group | null = null
let emitterNode: THREE.Object3D | null = null
let emitterGlow: THREE.Sprite | null = null
let beamGroup: THREE.Group | null = null
let beams: BeamBundle[] = []
let disposed = false
let ready = false
let simTime = 0
let lastW = 0
let lastH = 0
const disposables: Array<{ dispose: () => void }> = []

// Scratch objects reused every frame
const emitterWorld = new THREE.Vector3()
const hubWorld = new THREE.Vector3()
const beamEnd = new THREE.Vector3()
const beamDir = new THREE.Vector3()
const surfNormal = new THREE.Vector3()
const upVec = new THREE.Vector3(0, 1, 0)
const zVec = new THREE.Vector3(0, 0, 1)

function initThree(host: HTMLElement) {
  scene = new THREE.Scene()
  camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 16000)
  camera.position.z = 7400

  renderer = new THREE.WebGLRenderer({
    alpha: true,
    antialias: true,
    powerPreference: 'high-performance',
  })
  renderer.setClearColor(0x000000, 0)
  renderer.domElement.style.display = 'block'
  renderer.domElement.style.width = '100%'
  renderer.domElement.style.height = '100%'
  host.innerHTML = ''
  host.appendChild(renderer.domElement)

  const keyLight = new THREE.DirectionalLight(0xfff5dc, 3.6)
  keyLight.position.set(-3, 6, 5)
  scene.add(keyLight)

  const rimLight = new THREE.DirectionalLight(0x618aff, 4.4)
  rimLight.position.set(2, 2, -3)
  scene.add(rimLight)

  const fillLight = new THREE.DirectionalLight(0x55baff, 1.45)
  fillLight.position.set(0, -2, 1)
  scene.add(fillLight)

  scene.add(new THREE.HemisphereLight(0xfffaff, 0x528fc6, 1.55))

  const glowTex = createGlowTexture()
  disposables.push(glowTex)

  const makeGlow = (parent: THREE.Object3D, color: number, scale: number, opacity = 1) => {
    const mat = new THREE.SpriteMaterial({
      map: glowTex,
      color,
      blending: THREE.AdditiveBlending,
      transparent: true,
      opacity,
      depthWrite: false,
    })
    const sprite = new THREE.Sprite(mat)
    sprite.scale.setScalar(scale)
    sprite.renderOrder = 6
    parent.add(sprite)
    disposables.push(mat)
    return sprite
  }

  // Load exact OmniAPI-Relay.glb satellite model
  satAnchor = new THREE.Group()
  satAnchor.visible = false
  scene.add(satAnchor)
  emitterNode = satAnchor

  new GLTFLoader().load(
    '/home-demo/orbit/OmniAPI-Relay.glb',
    (gltf) => {
      if (disposed || !satAnchor) {
        disposeHierarchy(gltf.scene)
        return
      }
      satAnchor.add(gltf.scene)
      const found = gltf.scene.getObjectByName('Emitter')
      if (found) {
        emitterNode = found
        emitterGlow = makeGlow(found, 0x4fffe8, 1.35, 0.96)
        makeGlow(found, 0xffffff, 0.62, 1.0)
      }
    },
    undefined,
    () => {
      // Keep overlay empty if model cannot load
    }
  )

  beamGroup = new THREE.Group()
  beamGroup.visible = false
  scene.add(beamGroup)

  // Razor-thin core + sharp-apex flared volumetric light cone (matches reference)
  const coreGeo = new THREE.CylinderGeometry(0.45, 0.85, 1, 8, 1, false)
  const coneGeo = new THREE.CylinderGeometry(0.03, 0.9, 1, 28, 1, true)
  const dotRingGeo = new THREE.RingGeometry(0.18, 0.21, 64)
  const waveRingGeo = new THREE.RingGeometry(0.955, 1.0, 72)
  disposables.push(coreGeo, coneGeo, dotRingGeo, waveRingGeo)

  beams = Array.from({ length: MAX_BEAMS }, () => {
    const coreMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
    const core = new THREE.Mesh(coreGeo, coreMat)
    beamGroup!.add(core)
    disposables.push(coreMat)

    // Fresnel edge-feathered volumetric shaft shader for pure light-cone feel
    const coneMat = new THREE.ShaderMaterial({
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
      uniforms: {
        uColor: { value: getColor(ACTIVE_HEX).clone() },
        uAlpha: { value: 1 },
      },
      vertexShader: /* glsl */ `
        varying vec2 v;
        varying vec3 vNormal;
        void main() {
          v = uv;
          vNormal = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        varying vec2 v;
        varying vec3 vNormal;
        uniform vec3 uColor;
        uniform float uAlpha;
        void main() {
          float edge = pow(abs(vNormal.z), 1.35);
          float axial = 0.03 + 0.145 * pow(v.y, 2.7);
          float softTip = smoothstep(0.0, 0.08, v.y);
          gl_FragColor = vec4(uColor, axial * (0.45 + 0.55 * edge) * softTip * uAlpha);
        }
      `,
    })
    const cone = new THREE.Mesh(coneGeo, coneMat)
    beamGroup!.add(cone)
    disposables.push(coneMat)

    // Luminous target orb + crisp thin concentric ring
    const dot = new THREE.Group()
    const dotGlow = makeGlow(dot, 0x4fffe8, 1.25, 0.9)
    makeGlow(dot, 0xffffff, 0.44, 1)
    const dotRingMat = new THREE.MeshBasicMaterial({
      color: 0x4fffe8,
      transparent: true,
      opacity: 0.95,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
    })
    dot.add(new THREE.Mesh(dotRingGeo, dotRingMat))
    beamGroup!.add(dot)
    disposables.push(dotRingMat)

    const packets = Array.from({ length: 3 }, () => makeGlow(beamGroup!, 0xffffff, 1, 0))
    const sonar = Array.from({ length: 3 }, () => {
      const wMat = new THREE.MeshBasicMaterial({
        color: 0x4fffe8,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      })
      const mesh = new THREE.Mesh(waveRingGeo, wMat)
      beamGroup!.add(mesh)
      disposables.push(wMat)
      return mesh
    })

    return {
      core,
      coreMat,
      cone,
      coneMat,
      dot,
      dotGlow,
      dotRingMat,
      packets,
      sonar,
      curColor: getColor(ACTIVE_HEX).clone(),
      curStrength: 0.72,
    }
  })

  ready = true
}

function getTargetSpec(
  id: RelayTargetPoint['id'],
  activePool: 0 | 1 | 2,
  poolFault: boolean
): { hex: string; color: THREE.Color; strength: number; strong: boolean } {
  if (activePool === 1 || poolFault) {
    if (id === 'hanoi') return { hex: FAULT_HEX, color: getColor(FAULT_HEX), strength: 0.78, strong: true }
    if (id === 'tokyo') return { hex: ACTIVE_HEX, color: getColor(ACTIVE_HEX), strength: 1.0, strong: true }
    return { hex: CITY_HEX[id], color: getColor(CITY_HEX[id]), strength: 0.56, strong: false }
  }
  if (activePool === 2) {
    if (id === 'hanoi') return { hex: FAULT_HEX, color: getColor(FAULT_HEX), strength: 0.72, strong: true }
    if (id === 'manila') return { hex: ACTIVE_HEX, color: getColor(ACTIVE_HEX), strength: 1.0, strong: true }
    return { hex: CITY_HEX[id], color: getColor(CITY_HEX[id]), strength: 0.56, strong: false }
  }
  if (id === 'hanoi') return { hex: ACTIVE_HEX, color: getColor(ACTIVE_HEX), strength: 1.0, strong: true }
  return { hex: CITY_HEX[id], color: getColor(CITY_HEX[id]), strength: 0.76, strong: false }
}

function update(s: RelayFrameState) {
  if (!ready || disposed || !renderer || !scene || !camera || !satAnchor || !beamGroup) return

  const w = Math.max(1, s.width)
  const h = Math.max(1, s.height)
  if (w !== lastW || h !== lastH) {
    lastW = w
    lastH = h
    const dpr = Math.min((window.devicePixelRatio || 1) * 1.25, 2)
    camera.left = -w / 2
    camera.right = w / 2
    camera.top = h / 2
    camera.bottom = -h / 2
    camera.updateProjectionMatrix()
    renderer.setPixelRatio(dpr)
    renderer.setSize(w, h, false)
  }

  if (!s.paused) simTime += s.dt

  const tSat = smoothstep(0.26, 0.78, s.progress)
  const tBeam = smoothstep(0.54, 0.92, s.progress)

  if (tSat <= 0.002) {
    satAnchor.visible = false
    beamGroup.visible = false
    labels.value.forEach((l) => (l.opacity = 0))
    renderer.clear()
    return
  }

  const isDesktop = w >= 1024
  // Sleek proportional scale (~200px wide on desktop, wings clear of globe rim & copy)
  const satScale = isDesktop
    ? Math.min(Math.max(s.globeRadius * 0.064, 16), 22)
    : Math.min(Math.max(w * 0.042, 13), 18)

  // Float cleanly diagonally outside the upper-right rim of the Earth globe
  const targetCssX = isDesktop
    ? s.globeCenterX + s.globeRadius * 1.15
    : w * 0.78
  const targetCssY = isDesktop
    ? Math.max(138, s.globeCenterY - s.globeRadius * 0.84)
    : Math.max(114, s.globeCenterY - s.globeRadius * 0.96)

  const entryCssX = targetCssX + (1 - tSat) * w * 0.22
  const entryCssY = targetCssY - (1 - tSat) * h * 0.14

  satAnchor.visible = true
  satAnchor.scale.setScalar(satScale * (0.72 + 0.28 * tSat))
  satAnchor.position.set(
    entryCssX - w / 2 + Math.sin(simTime * 0.52) * satScale * 0.14,
    h / 2 - entryCssY + Math.sin(simTime * 1.15) * satScale * 0.06,
    s.globeRadius * 1.75
  )
  // Negative Z-roll aims the dish feed (-0.63, -0.54, +0.56) straight down-left at the hubs
  satAnchor.rotation.set(
    0.08 + 0.03 * Math.sin(simTime * 0.62),
    -0.35 + 0.065 * Math.sin(simTime * 0.48),
    -0.62 + 0.24 * (1 - tSat) + 0.02 * Math.sin(simTime * 0.5)
  )
  satAnchor.updateMatrixWorld(true)

  const primaryHex = s.activePool === 1 || s.poolFault ? FAULT_HEX : ACTIVE_HEX
  if (emitterGlow) emitterGlow.material.color.copy(getColor(primaryHex))

  beamGroup.visible = tBeam > 0.01
  const lerpK = 1 - Math.pow(0.001, Math.max(s.dt, 0.016))

  if (emitterNode) emitterNode.getWorldPosition(emitterWorld)

  beams.forEach((b, idx) => {
    const tgt = s.targets[idx]
    const lbl = labels.value[idx]
    if (!tgt || !beamGroup!.visible) {
      b.core.visible = false
      b.cone.visible = false
      b.dot.visible = false
      b.packets.forEach((p) => (p.visible = false))
      b.sonar.forEach((wMesh) => (wMesh.visible = false))
      if (lbl) lbl.opacity = 0
      return
    }

    const frontMask = smoothstep(0.05, 0.25, tgt.z)
    const vis = tBeam * frontMask
    if (vis <= 0.01) {
      b.core.visible = false
      b.cone.visible = false
      b.dot.visible = false
      b.packets.forEach((p) => (p.visible = false))
      b.sonar.forEach((wMesh) => (wMesh.visible = false))
      if (lbl) lbl.opacity = 0
      return
    }

    const spec = getTargetSpec(tgt.id, s.activePool, s.poolFault)
    b.curColor.lerp(spec.color, lerpK)
    b.curStrength += (spec.strength - b.curStrength) * lerpK
    const isPrimary = b.curStrength > 0.88
    const alpha = vis * b.curStrength

    // Exact screen-to-ortho conversion (matches rendered WebGL2 hub dot pixel-for-pixel)
    hubWorld.set(tgt.x - w / 2, h / 2 - tgt.y, tgt.z * s.globeRadius * 0.25)
    beamEnd.copy(emitterWorld).lerp(hubWorld, tBeam)
    surfNormal.set(tgt.nx, tgt.ny, tgt.nz).normalize()

    beamDir.copy(emitterWorld).sub(beamEnd)
    const len = Math.max(beamDir.length(), 1e-3)
    const dirNorm = beamDir.normalize()

    // Razor-thin luminous beam core matching reference aesthetic
    b.core.visible = true
    const coreRad = isPrimary ? 1.15 : 0.75
    b.core.scale.set(coreRad, len, coreRad)
    b.core.position.copy(emitterWorld).lerp(beamEnd, 0.5)
    b.core.quaternion.setFromUnitVectors(upVec, dirNorm)
    b.coreMat.color.copy(b.curColor).lerp(COL_WHITE, isPrimary ? 0.5 : 0.3)
    b.coreMat.opacity = (isPrimary ? 0.96 : 0.78) * vis

    // Wide feathered translucent light cone flaring gracefully from the emitter tip
    b.cone.visible = true
    const coneRad = satScale * (isPrimary ? 1.25 : 0.82)
    b.cone.scale.set(coneRad, len, coneRad)
    b.cone.position.copy(emitterWorld).lerp(beamEnd, 0.5)
    b.cone.quaternion.setFromUnitVectors(upVec, dirNorm)
    b.coneMat.uniforms.uColor.value.copy(b.curColor)
    b.coneMat.uniforms.uAlpha.value = alpha * (isPrimary ? 1.25 : 0.82)

    // Luminous target orb & crisp inner ring pinned directly to real city hub
    const arrive = smoothstep(0.65, 1.0, tBeam) * frontMask
    b.dot.visible = arrive > 0.02
    b.dot.position.copy(hubWorld)
    b.dot.scale.setScalar((isPrimary ? 24 : 18) * arrive)
    b.dotGlow.material.color.copy(b.curColor)
    b.dotRingMat.color.copy(b.curColor)
    b.dotRingMat.opacity = 0.95 * arrive

    // Soft glowing comet packets drifting steadily down each shaft
    const speed = 0.44 + idx * 0.06 + (isPrimary ? 0.14 : 0)
    b.packets.forEach((pkt, pIdx) => {
      pkt.visible = true
      const u = (simTime * speed + pIdx / 3 + idx * 0.21) % 1
      pkt.position.copy(emitterWorld).lerp(beamEnd, u)
      pkt.scale.setScalar(isPrimary ? 22 : 16)
      pkt.material.color.copy(b.curColor).lerp(COL_WHITE, 0.38)
      pkt.material.opacity = Math.sin(u * Math.PI) * (isPrimary ? 1.25 : 0.92) * vis
    })

    // Three delicate hairline expanding ellipses hugging the curved Earth surface
    b.sonar.forEach((wave, sIdx) => {
      wave.visible = arrive > 0.05
      if (!wave.visible) return
      const u = (simTime * 0.46 + sIdx / 3 + idx * 0.19) % 1
      wave.position.copy(hubWorld)
      const baseR = isPrimary ? 38 : 26
      wave.scale.setScalar(6 + u * baseR)
      wave.quaternion.setFromUnitVectors(zVec, surfNormal)
      const wm = wave.material as THREE.MeshBasicMaterial
      wm.color.copy(b.curColor)
      wm.opacity = (1 - u) * (isPrimary ? 0.88 : 0.65) * arrive
    })

    if (lbl) {
      lbl.name = tgt.name
      lbl.x = tgt.x
      lbl.y = tgt.y + (isPrimary ? 18 : 14)
      lbl.opacity = arrive * (spec.strong ? 1 : 0.88)
      lbl.color = spec.hex
      lbl.strong = spec.strong
    }
  })

  renderer.render(scene, camera)
}

onMounted(() => {
  const host = hostRef.value
  if (!host) return
  try {
    initThree(host)
  } catch {
    ready = false
  }
})

onBeforeUnmount(() => {
  disposed = true
  if (satAnchor) disposeHierarchy(satAnchor)
  disposables.forEach((d) => d.dispose())
  renderer?.dispose()
})

defineExpose({ update })
</script>

<template>
  <div class="pointer-events-none absolute inset-0 z-10 overflow-hidden" aria-hidden="true">
    <div ref="hostRef" class="relay-host h-full w-full"></div>

    <!-- Dark-glass capsule labels matching reference aesthetic, tinted per beam -->
    <div
      v-for="lbl in labels"
      :key="lbl.id"
      class="absolute -translate-x-1/2 whitespace-nowrap rounded-full border bg-[#031830]/85 px-2.5 py-1 font-mono leading-none backdrop-blur-md transition-opacity duration-200"
      :class="lbl.strong ? 'text-[10.5px] font-semibold' : 'text-[10px] font-medium'"
      :style="{
        left: `${lbl.x}px`,
        top: `${lbl.y}px`,
        opacity: lbl.opacity,
        borderColor: `${lbl.color}70`,
        color: lbl.strong ? '#f1f9ff' : '#d5f2ff',
        boxShadow: lbl.strong ? `0 0 18px -4px ${lbl.color}66` : 'none',
      }"
    >
      <span
        class="mr-1.5 inline-block h-1.5 w-1.5 rounded-full align-middle"
        :style="{ backgroundColor: lbl.color, boxShadow: `0 0 8px ${lbl.color}` }"
      ></span>
      <span>{{ lbl.name }}</span>
    </div>
  </div>
</template>

<style scoped>
.relay-host :deep(canvas) {
  display: block;
  width: 100%;
  height: 100%;
}
</style>
