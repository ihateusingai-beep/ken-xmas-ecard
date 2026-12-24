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
      {/* thin psycho foot ring — accent only */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.82, 0]}>
        <ringGeometry args={[0.55, 0.68, 32]} />
        <meshBasicMaterial color="#e879c7" transparent opacity={0.35} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.81, 0]}>
        <ringGeometry args={[0.28, 0.34, 24]} />
        <meshBasicMaterial color="#5ee7ff" transparent opacity={0.25} />
      </mesh>
      <group scale={0.72} onPointerDown={onDown} onPointerMove={onMove}>
        {/* fat invisible hit pad for easy drag */}
        <mesh position={[0, 0.2, 0.2]} visible={false}>
          <boxGeometry args={[2.2, 2.4, 1.2]} />
          <meshBasicMaterial transparent opacity={0} />
        </mesh>
        <mesh position={[-0.26, -0.5, 0]} castShadow>
          <boxGeometry args={[0.2, 0.55, 0.24]} />
          <meshStandardMaterial color="#6b1d1d" roughness={0.55} />
        </mesh>
        <mesh position={[0.26, -0.5, 0]} castShadow>
          <boxGeometry args={[0.2, 0.55, 0.24]} />
          <meshStandardMaterial color="#6b1d1d" roughness={0.55} />
        </mesh>
        <mesh position={[0, 0.05, 0]} castShadow>
          <boxGeometry args={[0.78, 0.85, 0.46]} />
          <meshStandardMaterial color="#c43c3c" roughness={0.45} metalness={0.15} />
        </mesh>
        <mesh position={[0, -0.15, 0.24]}>
          <boxGeometry args={[0.8, 0.1, 0.04]} />
          <meshStandardMaterial color="#2a1f18" />
        </mesh>
        <mesh position={[0, -0.15, 0.28]}>
          <boxGeometry args={[0.14, 0.12, 0.04]} />
          <meshStandardMaterial color="#c9a227" metalness={0.5} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.22, 0.26]}>
          <sphereGeometry args={[0.09, 16, 16]} />
          <meshStandardMaterial
            ref={glow}
            color="#e879c7"
            emissive="#e879c7"
            emissiveIntensity={0.6}
            roughness={0.25}
          />
        </mesh>
        <mesh position={[0, 0.72, 0]} castShadow>
          <sphereGeometry args={[0.28, 20, 20]} />
          <meshStandardMaterial color="#f3d7c2" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.95, 0]} castShadow>
          <coneGeometry args={[0.28, 0.42, 8]} />
          <meshStandardMaterial color="#c43c3c" />
        </mesh>
        <mesh position={[0, 1.14, 0]}>
          <sphereGeometry args={[0.08, 12, 12]} />
          <meshStandardMaterial color="#fff8f0" />
        </mesh>
        <mesh position={[0, 1.0, -0.05]} scale={0.55}>
          <coneGeometry args={[0.08, 0.22, 4]} />
          <meshStandardMaterial
            color="#c9a227"
            metalness={0.6}
            roughness={0.3}
            emissive="#8a6a20"
            emissiveIntensity={0.15}
          />
        </mesh>
        <mesh position={[-0.62, 0.2, 0]} castShadow>
          <boxGeometry args={[0.18, 0.55, 0.18]} />
          <meshStandardMaterial color="#c43c3c" />
        </mesh>
        <mesh position={[0.62, 0.2, 0]} castShadow>
          <boxGeometry args={[0.18, 0.55, 0.18]} />
          <meshStandardMaterial color="#c43c3c" />
        </mesh>
      </group>
    </RigidBody>
  )
}

function GiftMesh({ gift, onOpen }: { gift: Gift; onOpen: (g: Gift) => void }) {
  const color =
    gift.kind === 'letter'
      ? '#c9a227'
      : gift.kind === 'star'
        ? '#5bb8c9'
        : gift.kind === 'orb'
          ? '#c43c3c'
          : '#2f7d4a'

  return (
    <RigidBody
      position={gift.position}
      colliders="ball"
      restitution={0.4}
      linearDamping={0.5}
      angularDamping={0.4}
    >
      <mesh
        castShadow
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
        {gift.kind === 'star' ? (
          <octahedronGeometry args={[0.28, 0]} />
        ) : gift.kind === 'letter' ? (
          <boxGeometry args={[0.42, 0.3, 0.1]} />
        ) : gift.kind === 'crate' ? (
          <boxGeometry args={[0.34, 0.34, 0.34]} />
        ) : (
          <sphereGeometry args={[0.24, 18, 18]} />
        )}
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={gift.kind === 'letter' ? 0.55 : 0.22}
          metalness={0.25}
          roughness={0.4}
        />
      </mesh>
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
  const lastChargeSpawn = useRef(0)
  const kinds: GiftKind[] = useMemo(() => ['star', 'orb', 'crate', 'star', 'orb'], [])

  const spawnOne = (forceLetter = false) => {
    const side = Math.random() > 0.5 ? 1 : -1
    const kind: GiftKind = forceLetter
      ? 'letter'
      : !letterSpawned.current && Math.random() > 0.45
        ? ((letterSpawned.current = true), 'letter')
        : kinds[Math.floor(Math.random() * kinds.length)]!
    if (kind === 'letter') letterSpawned.current = true
    const g: Gift = {
      id: idRef.current++,
      kind,
      position: [side * (0.4 + Math.random() * 1.2), 2.3 + Math.random() * 0.4, 0.1 + Math.random() * 0.5],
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
    // drop gifts as charge climbs (reliable path)
    const step = Math.floor(charge * 8) // 0..8
    if (step > lastChargeSpawn.current && spawnCooldown.current <= 0) {
      lastChargeSpawn.current = step
      spawnCooldown.current = 0.22
      spawnOne(step >= 5 && !letterSpawned.current)
    }
  })

  // reset letter tracker when gifts cleared externally is parent job; keep local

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
