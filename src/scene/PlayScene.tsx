import { Physics, RigidBody, type RapierRigidBody } from '@react-three/rapier'
import { Canvas, useFrame, type ThreeEvent } from '@react-three/fiber'
import { ContactShadows, Sky } from '@react-three/drei'
import {
  Suspense,
  useEffect,
  useMemo,
  useRef,
  type MutableRefObject,
} from 'react'
import * as THREE from 'three'

export type GiftKind = 'star' | 'orb' | 'crate' | 'letter'

type Gift = {
  id: number
  kind: GiftKind
  position: [number, number, number]
}

type SceneProps = {
  charge: number
  setCharge: (n: number | ((v: number) => number)) => void
  gifts: Gift[]
  onSpawnGift: (g: Gift) => void
  onOpenGift: (g: Gift) => void
  letterOpened: boolean
  enabled: boolean
}

/** Festive helper — Christmas main, tiny mecha accent. */
function HelperMecha({
  bodyRef,
  enabled,
  onShake,
}: {
  bodyRef: MutableRefObject<RapierRigidBody | null>
  enabled: boolean
  onShake: (intensity: number) => void
}) {
  const drag = useRef({ active: false, lastX: 0, lastT: 0, dir: 0 })
  const keys = useRef({ l: false, r: false })
  const glow = useRef<THREE.MeshStandardMaterial>(null)
  const xRef = useRef(0)
  const lastDir = useRef(0)
  const shakeAcc = useRef(0)

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.current.l = true
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.current.r = true
    }
    const up = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.current.l = false
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.current.r = false
    }
    const endDrag = () => {
      drag.current.active = false
    }
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    window.addEventListener('pointerup', endDrag)
    window.addEventListener('pointercancel', endDrag)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
      window.removeEventListener('pointerup', endDrag)
      window.removeEventListener('pointercancel', endDrag)
    }
  }, [])

  useFrame((state, dt) => {
    const body = bodyRef.current
    if (!body || !enabled) return

    let targetVx = 0
    if (keys.current.l) targetVx -= 3.2
    if (keys.current.r) targetVx += 3.2

    if (drag.current.active) {
      // keep moving in last drag direction slightly
      targetVx += drag.current.dir * 2.4
    }

    const tr = body.translation()
    // soft clamp + centering spring
    const spring = -tr.x * 1.6
    const vx = THREE.MathUtils.clamp(targetVx + spring, -5, 5)
    xRef.current = THREE.MathUtils.clamp(tr.x + vx * dt, -2.6, 2.6)

    body.setNextKinematicTranslation({ x: xRef.current, y: 0.85, z: 0.35 })
    body.setNextKinematicRotation({ x: 0, y: 0, z: 0, w: 1 })

    const dir = Math.sign(vx) || 0
    if (dir !== 0 && dir !== lastDir.current && lastDir.current !== 0) {
      // direction reverse = shake tick
      shakeAcc.current += 0.12
      onShake(0.12)
    } else if (Math.abs(vx) > 1.2) {
      shakeAcc.current += dt * 0.15
      onShake(dt * 0.12)
    }
    if (dir !== 0) lastDir.current = dir

    const t = state.clock.elapsedTime
    if (glow.current) glow.current.emissiveIntensity = 0.5 + Math.sin(t * 3) * 0.2
  })

  const onDown = (e: ThreeEvent<PointerEvent>) => {
    if (!enabled) return
    e.stopPropagation()
    ;(e.target as HTMLElement | undefined)?.setPointerCapture?.(e.pointerId)
    drag.current.active = true
    drag.current.lastX = e.point.x
    drag.current.lastT = performance.now()
    drag.current.dir = 0
  }

  const onMove = (e: ThreeEvent<PointerEvent>) => {
    if (!drag.current.active || !enabled) return
    e.stopPropagation()
    const dx = e.point.x - drag.current.lastX
    const now = performance.now()
    const dtMs = Math.max(16, now - drag.current.lastT)
    const speed = Math.abs(dx) / (dtMs / 1000)
    drag.current.dir = Math.sign(dx) || drag.current.dir
    drag.current.lastX = e.point.x
    drag.current.lastT = now
    if (speed > 0.4) onShake(Math.min(0.18, speed * 0.03))
  }

  return (
    <RigidBody
      ref={bodyRef}
      type="kinematicPosition"
      position={[0, 0.85, 0.35]}
      colliders={false}
      canSleep={false}
    >
      {/* soft accent rings under feet */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.82, 0]}>
        <ringGeometry args={[0.52, 0.72, 40]} />
        <meshBasicMaterial color="#e879c7" transparent opacity={0.38} depthWrite={false} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.81, 0]}>
        <ringGeometry args={[0.22, 0.34, 28]} />
        <meshBasicMaterial color="#5ee7ff" transparent opacity={0.28} depthWrite={false} />
      </mesh>
      <group scale={0.78} onPointerDown={onDown} onPointerMove={onMove}>
        {/* fat invisible hit pad for easy drag */}
        <mesh position={[0, 0.2, 0.2]} visible={false}>
          <boxGeometry args={[2.2, 2.4, 1.2]} />
          <meshBasicMaterial transparent opacity={0} />
        </mesh>

        {/* legs — rounded */}
        <mesh position={[-0.22, -0.48, 0.02]} castShadow>
          <capsuleGeometry args={[0.11, 0.28, 6, 12]} />
          <meshStandardMaterial color="#5c1818" roughness={0.55} />
        </mesh>
        <mesh position={[0.22, -0.48, 0.02]} castShadow>
          <capsuleGeometry args={[0.11, 0.28, 6, 12]} />
          <meshStandardMaterial color="#5c1818" roughness={0.55} />
        </mesh>
        {/* boots */}
        <mesh position={[-0.22, -0.72, 0.06]} castShadow rotation={[0.15, 0, 0]}>
          <boxGeometry args={[0.22, 0.12, 0.3]} />
          <meshStandardMaterial color="#2a1f18" roughness={0.7} />
        </mesh>
        <mesh position={[0.22, -0.72, 0.06]} castShadow rotation={[0.15, 0, 0]}>
          <boxGeometry args={[0.22, 0.12, 0.3]} />
          <meshStandardMaterial color="#2a1f18" roughness={0.7} />
        </mesh>

        {/* soft torso */}
        <mesh position={[0, 0.08, 0]} castShadow>
          <capsuleGeometry args={[0.36, 0.42, 8, 16]} />
          <meshStandardMaterial color="#c43c3c" roughness={0.42} metalness={0.12} />
        </mesh>
        {/* belly panel */}
        <mesh position={[0, -0.02, 0.3]}>
          <boxGeometry args={[0.42, 0.28, 0.06]} />
          <meshStandardMaterial color="#9b2c2c" roughness={0.5} />
        </mesh>
        {/* belt + buckle */}
        <mesh position={[0, -0.18, 0.02]}>
          <torusGeometry args={[0.34, 0.04, 8, 24]} />
          <meshStandardMaterial color="#2a1f18" />
        </mesh>
        <mesh position={[0, -0.18, 0.34]}>
          <boxGeometry args={[0.14, 0.12, 0.05]} />
          <meshStandardMaterial color="#c9a227" metalness={0.55} roughness={0.28} />
        </mesh>

        {/* scarf */}
        <mesh position={[0, 0.42, 0.05]} castShadow>
          <torusGeometry args={[0.28, 0.07, 8, 20]} />
          <meshStandardMaterial color="#2f7d4a" roughness={0.65} />
        </mesh>
        <mesh position={[0.18, 0.22, 0.28]} rotation={[0.4, 0.3, 0.5]} castShadow>
          <boxGeometry args={[0.12, 0.42, 0.05]} />
          <meshStandardMaterial color="#2f7d4a" roughness={0.65} />
        </mesh>

        {/* core jewel */}
        <mesh position={[0, 0.2, 0.36]}>
          <sphereGeometry args={[0.1, 18, 18]} />
          <meshStandardMaterial
            ref={glow}
            color="#e879c7"
            emissive="#e879c7"
            emissiveIntensity={0.7}
            roughness={0.22}
            metalness={0.2}
          />
        </mesh>
        <pointLight position={[0, 0.25, 0.5]} color="#e879c7" intensity={0.45} distance={2.2} />

        {/* head */}
        <mesh position={[0, 0.72, 0]} castShadow>
          <sphereGeometry args={[0.3, 24, 24]} />
          <meshStandardMaterial color="#f3d7c2" roughness={0.55} />
        </mesh>
        {/* eyes */}
        <mesh position={[-0.09, 0.74, 0.26]}>
          <sphereGeometry args={[0.045, 12, 12]} />
          <meshStandardMaterial color="#2a1f18" />
        </mesh>
        <mesh position={[0.09, 0.74, 0.26]}>
          <sphereGeometry args={[0.045, 12, 12]} />
          <meshStandardMaterial color="#2a1f18" />
        </mesh>
        {/* blush */}
        <mesh position={[-0.16, 0.66, 0.24]}>
          <sphereGeometry args={[0.04, 10, 10]} />
          <meshStandardMaterial color="#e89a9a" transparent opacity={0.55} depthWrite={false} />
        </mesh>
        <mesh position={[0.16, 0.66, 0.24]}>
          <sphereGeometry args={[0.04, 10, 10]} />
          <meshStandardMaterial color="#e89a9a" transparent opacity={0.55} depthWrite={false} />
        </mesh>

        {/* hat */}
        <mesh position={[0, 0.96, 0]} castShadow>
          <coneGeometry args={[0.3, 0.48, 16]} />
          <meshStandardMaterial color="#c43c3c" roughness={0.45} />
        </mesh>
        <mesh position={[0, 0.78, 0]} castShadow>
          <cylinderGeometry args={[0.32, 0.34, 0.1, 20]} />
          <meshStandardMaterial color="#fff8f0" roughness={0.7} />
        </mesh>
        <mesh position={[0, 1.2, 0]} castShadow>
          <sphereGeometry args={[0.09, 14, 14]} />
          <meshStandardMaterial color="#fff8f0" roughness={0.65} />
        </mesh>
        {/* gold star on hat */}
        <mesh position={[0, 1.02, 0.22]} scale={0.55} rotation={[0.2, 0, 0]}>
          <octahedronGeometry args={[0.12, 0]} />
          <meshStandardMaterial
            color="#c9a227"
            metalness={0.65}
            roughness={0.25}
            emissive="#8a6a20"
            emissiveIntensity={0.25}
          />
        </mesh>

        {/* arms */}
        <mesh position={[-0.52, 0.12, 0]} castShadow rotation={[0, 0, 0.35]}>
          <capsuleGeometry args={[0.09, 0.28, 6, 12]} />
          <meshStandardMaterial color="#c43c3c" roughness={0.45} />
        </mesh>
        <mesh position={[0.52, 0.12, 0]} castShadow rotation={[0, 0, -0.35]}>
          <capsuleGeometry args={[0.09, 0.28, 6, 12]} />
          <meshStandardMaterial color="#c43c3c" roughness={0.45} />
        </mesh>
        {/* mittens */}
        <mesh position={[-0.68, -0.02, 0.05]} castShadow>
          <sphereGeometry args={[0.11, 12, 12]} />
          <meshStandardMaterial color="#fff8f0" roughness={0.7} />
        </mesh>
        <mesh position={[0.68, -0.02, 0.05]} castShadow>
          <sphereGeometry args={[0.11, 12, 12]} />
          <meshStandardMaterial color="#fff8f0" roughness={0.7} />
        </mesh>
      </group>
    </RigidBody>
  )
}

function GiftMesh({ gift, onOpen }: { gift: Gift; onOpen: (g: Gift) => void }) {
  const isLetter = gift.kind === 'letter'
  const group = useRef<THREE.Group>(null)
  const beam = useRef<THREE.MeshStandardMaterial>(null)
  const spark = useRef<THREE.Points>(null)
  const born = useRef(performance.now())

  const sparkPos = useMemo(() => {
    const n = 28
    const arr = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2
      const r = 0.15 + (i % 5) * 0.04
      arr[i * 3] = Math.cos(a) * r
      arr[i * 3 + 1] = 0.1 + (i % 7) * 0.05
      arr[i * 3 + 2] = Math.sin(a) * r
    }
    return arr
  }, [])

  useFrame((state) => {
    const t = state.clock.elapsedTime
    const age = (performance.now() - born.current) / 1000
    if (group.current) {
      if (isLetter) {
        group.current.rotation.y = t * 0.7
        group.current.position.y = 0.12 + Math.sin(t * 2.4) * 0.06
      } else {
        group.current.rotation.y = Math.sin(t * 1.2 + gift.id) * 0.15
        group.current.position.y = Math.sin(t * 2 + gift.id) * 0.03
      }
    }
    if (!isLetter) return
    if (beam.current) {
      beam.current.opacity = 0.2 + Math.sin(t * 3.2) * 0.08
      beam.current.emissiveIntensity = 0.55 + Math.sin(t * 2.6) * 0.2
    }
    if (spark.current) {
      const mat = spark.current.material as THREE.PointsMaterial
      const burst = Math.min(1, age * 2.2)
      mat.opacity = age < 1.2 ? 0.95 * (1 - age / 1.6) + 0.35 : 0.45 + Math.sin(t * 4) * 0.12
      spark.current.scale.setScalar(0.7 + burst * 1.1 + Math.sin(t * 3) * 0.08)
      spark.current.rotation.y = t * 0.6
    }
  })

  const boxColor =
    gift.kind === 'star' ? '#5bb8c9' : gift.kind === 'orb' ? '#c43c3c' : gift.kind === 'crate' ? '#2f7d4a' : '#c9a227'

  return (
    <RigidBody
      position={gift.position}
      colliders="ball"
      restitution={0.35}
      linearDamping={0.55}
      angularDamping={0.5}
    >
      <group
        ref={group}
        onClick={(e) => {
          e.stopPropagation()
          onOpen(gift)
        }}
        onPointerOver={() => {
          document.body.style.cursor = 'pointer'
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'default'
        }}
      >
        {isLetter ? (
          <>
            {/* spotlight */}
            <mesh position={[0, 1.35, 0]}>
              <cylinderGeometry args={[0.1, 0.5, 2.6, 16, 1, true]} />
              <meshStandardMaterial
                ref={beam}
                color="#ffe6a0"
                emissive="#ffd978"
                emissiveIntensity={0.65}
                transparent
                opacity={0.24}
                side={THREE.DoubleSide}
                depthWrite={false}
              />
            </mesh>
            <pointLight color="#ffd978" intensity={1.6} distance={5} decay={2} position={[0, 0.7, 0]} />
            <points ref={spark}>
              <bufferGeometry>
                <bufferAttribute attach="attributes-position" args={[sparkPos, 3]} />
              </bufferGeometry>
              <pointsMaterial color="#fff6d0" size={0.08} sizeAttenuation transparent opacity={0.9} depthWrite={false} />
            </points>
            {/* envelope body */}
            <mesh castShadow position={[0, 0.05, 0]}>
              <boxGeometry args={[0.72, 0.48, 0.08]} />
              <meshStandardMaterial
                color="#f5e6c8"
                emissive="#c9a227"
                emissiveIntensity={0.35}
                metalness={0.15}
                roughness={0.45}
              />
            </mesh>
            {/* envelope flap */}
            <mesh position={[0, 0.22, 0.02]} rotation={[0.55, 0, 0]} castShadow>
              <boxGeometry args={[0.72, 0.28, 0.04]} />
              <meshStandardMaterial color="#e8d4a8" emissive="#b8922a" emissiveIntensity={0.25} roughness={0.5} />
            </mesh>
            {/* gold rim */}
            <mesh position={[0, 0.05, 0.05]}>
              <boxGeometry args={[0.76, 0.52, 0.02]} />
              <meshStandardMaterial color="#c9a227" emissive="#c9a227" emissiveIntensity={0.55} metalness={0.5} />
            </mesh>
            {/* wax seal */}
            <mesh position={[0, 0.02, 0.1]} castShadow>
              <cylinderGeometry args={[0.11, 0.11, 0.04, 20]} />
              <meshStandardMaterial color="#9b2c2c" emissive="#c43c3c" emissiveIntensity={0.35} roughness={0.4} />
            </mesh>
            <mesh position={[0, 0.02, 0.13]}>
              <sphereGeometry args={[0.04, 12, 12]} />
              <meshStandardMaterial color="#ffd978" emissive="#ffd978" emissiveIntensity={0.7} />
            </mesh>
            {/* ground ring */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.18, 0]}>
              <ringGeometry args={[0.2, 0.62, 36]} />
              <meshBasicMaterial color="#c9a227" transparent opacity={0.45} depthWrite={false} />
            </mesh>
          </>
        ) : (
          <>
            {/* gift box */}
            <mesh castShadow>
              <boxGeometry args={[0.42, 0.38, 0.42]} />
              <meshStandardMaterial color={boxColor} emissive={boxColor} emissiveIntensity={0.18} roughness={0.45} />
            </mesh>
            {/* ribbon */}
            <mesh position={[0, 0.05, 0]} castShadow>
              <boxGeometry args={[0.12, 0.4, 0.44]} />
              <meshStandardMaterial color="#c9a227" metalness={0.4} roughness={0.35} />
            </mesh>
            <mesh position={[0, 0.05, 0]} castShadow>
              <boxGeometry args={[0.44, 0.4, 0.12]} />
              <meshStandardMaterial color="#c9a227" metalness={0.4} roughness={0.35} />
            </mesh>
            {/* bow */}
            <mesh position={[0, 0.28, 0]} castShadow>
              <sphereGeometry args={[0.1, 12, 12]} />
              <meshStandardMaterial color="#c9a227" emissive="#c9a227" emissiveIntensity={0.2} />
            </mesh>
            {gift.kind === 'star' && (
              <mesh position={[0, 0.42, 0]}>
                <octahedronGeometry args={[0.12, 0]} />
                <meshStandardMaterial color="#fff8e8" emissive="#5bb8c9" emissiveIntensity={0.4} />
              </mesh>
            )}
          </>
        )}
      </group>
    </RigidBody>
  )
}

function Tree({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.35, 0]} castShadow>
        <cylinderGeometry args={[0.12, 0.16, 0.5, 8]} />
        <meshStandardMaterial color="#6b4a2e" roughness={0.9} />
      </mesh>
      <mesh position={[0, 1.0, 0]} castShadow>
        <coneGeometry args={[0.85, 1.2, 8]} />
        <meshStandardMaterial color="#2f7d4a" roughness={0.75} />
      </mesh>
      <mesh position={[0, 1.7, 0]} castShadow>
        <coneGeometry args={[0.65, 1.0, 8]} />
        <meshStandardMaterial color="#3a9458" roughness={0.75} />
      </mesh>
      <mesh position={[0, 2.25, 0]} castShadow>
        <coneGeometry args={[0.42, 0.75, 8]} />
        <meshStandardMaterial color="#4aad68" roughness={0.7} />
      </mesh>
      <mesh position={[0.25, 1.35, 0.35]}>
        <sphereGeometry args={[0.07, 10, 10]} />
        <meshStandardMaterial color="#e879c7" emissive="#e879c7" emissiveIntensity={0.35} />
      </mesh>
      <mesh position={[-0.2, 1.8, 0.3]}>
        <sphereGeometry args={[0.06, 10, 10]} />
        <meshStandardMaterial color="#c9a227" emissive="#c9a227" emissiveIntensity={0.25} />
      </mesh>
    </group>
  )
}

function Snow({ count = 90 }: { count?: number }) {
  const ref = useRef<THREE.Points>(null)
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 14
      arr[i * 3 + 1] = Math.random() * 8
      arr[i * 3 + 2] = (Math.random() - 0.5) * 10
    }
    return arr
  }, [count])

  useFrame((_, dt) => {
    const pts = ref.current
    if (!pts) return
    const attr = pts.geometry.attributes.position as THREE.BufferAttribute
    for (let i = 0; i < count; i++) {
      let y = attr.getY(i) - dt * (0.35 + (i % 5) * 0.07)
      if (y < 0) y = 7 + Math.random()
      attr.setY(i, y)
      attr.setX(i, attr.getX(i) + Math.sin(i + performance.now() * 0.0009) * 0.0025)
    }
    attr.needsUpdate = true
  })

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial color="#ffffff" size={0.09} sizeAttenuation transparent opacity={0.9} depthWrite={false} />
    </points>
  )
}

function Ground() {
  return (
    <>
      <RigidBody type="fixed" colliders="cuboid" position={[0, -0.05, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <circleGeometry args={[8, 48]} />
          <meshStandardMaterial color="#eef6fb" roughness={0.95} metalness={0.05} />
        </mesh>
      </RigidBody>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0.3]}>
        <ringGeometry args={[1.55, 1.78, 56]} />
        <meshBasicMaterial color="#c9a227" transparent opacity={0.42} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.025, 0.3]}>
        <ringGeometry args={[0.55, 0.72, 48]} />
        <meshBasicMaterial color="#e879c7" transparent opacity={0.22} />
      </mesh>
      <Tree position={[-3.2, 0, -1.6]} />
      <Tree position={[3.4, 0, -1.2]} />
      <Tree position={[-4.2, 0, 1.2]} />
      <Tree position={[4.0, 0, 0.8]} />
      <mesh position={[-2.2, 0.2, 1.4]} castShadow rotation={[0, 0.4, 0]}>
        <boxGeometry args={[0.45, 0.4, 0.45]} />
        <meshStandardMaterial color="#c43c3c" />
      </mesh>
      <mesh position={[-2.2, 0.42, 1.4]} castShadow>
        <boxGeometry args={[0.48, 0.08, 0.2]} />
        <meshStandardMaterial color="#c9a227" />
      </mesh>
      <mesh position={[2.4, 0.18, 1.5]} castShadow rotation={[0, -0.3, 0]}>
        <boxGeometry args={[0.4, 0.35, 0.4]} />
        <meshStandardMaterial color="#2f7d4a" />
      </mesh>
    </>
  )
}

function SceneInner({ charge, setCharge, gifts, onSpawnGift, onOpenGift, enabled }: SceneProps) {
  const bodyRef = useRef<RapierRigidBody | null>(null)
  const spawnCooldown = useRef(0)
  const letterSpawned = useRef(false)
  const idRef = useRef(1)
  const spawnCount = useRef(0)
  const lastChargeSpawn = useRef(0)
  const kinds: GiftKind[] = useMemo(() => ['crate', 'orb', 'crate', 'star', 'crate'], [])

  const spawnOne = (forceLetter = false) => {
    const side = Math.random() > 0.5 ? 1 : -1
    spawnCount.current += 1
    // Guarantee gold letter by 2nd drop, often on 1st
    const mustLetter =
      forceLetter ||
      (!letterSpawned.current && (spawnCount.current >= 2 || (spawnCount.current === 1 && Math.random() > 0.35)))
    const kind: GiftKind = mustLetter
      ? 'letter'
      : kinds[Math.floor(Math.random() * kinds.length)]!
    if (kind === 'letter') letterSpawned.current = true
    const g: Gift = {
      id: idRef.current++,
      kind,
      position: [
        kind === 'letter' ? (Math.random() - 0.5) * 0.8 : side * (0.5 + Math.random() * 1.1),
        2.4 + Math.random() * 0.35,
        0.15 + Math.random() * 0.45,
      ],
    }
    onSpawnGift(g)
  }

  const onShake = (intensity: number) => {
    if (!enabled) return
    setCharge((c) => Math.min(1, c + intensity))
  }

  useFrame((_, dt) => {
    spawnCooldown.current = Math.max(0, spawnCooldown.current - dt)
    if (!enabled) return
    // Faster charge→gift path; force letter by step 2
    const step = Math.floor(charge * 10) // 0..10
    if (step > lastChargeSpawn.current && spawnCooldown.current <= 0) {
      lastChargeSpawn.current = step
      spawnCooldown.current = 0.18
      spawnOne(step >= 2 && !letterSpawned.current)
    }
    // Safety: full charge still no letter
    if (charge >= 0.95 && !letterSpawned.current && spawnCooldown.current <= 0) {
      spawnCooldown.current = 0.3
      spawnOne(true)
    }
  })

  return (
    <>
      <color attach="background" args={['#b9d4ea']} />
      <Sky sunPosition={[28, 10, 18]} turbidity={5.5} rayleigh={1.05} mieCoefficient={0.012} />
      <ambientLight intensity={0.78} color="#fff6ee" />
      <directionalLight
        castShadow
        position={[5, 9, 4]}
        intensity={1.35}
        color="#ffe8c8"
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      <pointLight position={[0, 2.8, 2.2]} intensity={0.55} color="#e879c7" distance={12} />
      <pointLight position={[-3, 2, 1]} intensity={0.25} color="#c9a227" distance={10} />
      <hemisphereLight args={['#e4f2ff', '#c9b8a0', 0.55]} />
      <fog attach="fog" args={['#b9d4ea', 10, 26]} />
      <Snow count={90} />
      <Ground />
      <HelperMecha bodyRef={bodyRef} enabled={enabled} onShake={onShake} />
      {gifts.map((g) => (
        <GiftMesh key={g.id} gift={g} onOpen={onOpenGift} />
      ))}
      <ContactShadows position={[0, 0.02, 0]} opacity={0.4} scale={14} blur={2.6} far={5} />
    </>
  )
}

export function PlayScene(props: SceneProps) {
  return (
    <Canvas
      className="play-canvas"
      shadows
      camera={{ position: [0, 3.2, 8.2], fov: 42, near: 0.1, far: 80 }}
      dpr={[1, 1.5]}
      onCreated={({ gl }) => {
        gl.setClearColor('#b9d4ea')
        gl.toneMappingExposure = 1.08
      }}
    >
      <Suspense fallback={null}>
        <Physics gravity={[0, -9.8, 0]}>
          <SceneInner {...props} />
        </Physics>
      </Suspense>
    </Canvas>
  )
}

export type { Gift }
