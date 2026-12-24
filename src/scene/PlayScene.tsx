import { Physics, RigidBody, type RapierRigidBody } from '@react-three/rapier'
import { Canvas, useFrame } from '@react-three/fiber'
import { ContactShadows, Float, Sky } from '@react-three/drei'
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

/** Small festive helper — Christmas main, tiny mecha accent (scale ~0.55). */
function HelperMecha({
  bodyRef,
  enabled,
  onShake,
}: {
  bodyRef: MutableRefObject<RapierRigidBody | null>
  enabled: boolean
  onShake: (intensity: number) => void
}) {
  const drag = useRef({ active: false, lastX: 0, lastT: 0 })
  const keys = useRef({ l: false, r: false })
  const glow = useRef<THREE.MeshStandardMaterial>(null)

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.current.l = true
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.current.r = true
    }
    const up = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.current.l = false
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.current.r = false
    }
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
    }
  }, [])

  useFrame((state) => {
    const body = bodyRef.current
    if (!body || !enabled) return

    let force = 0
    if (keys.current.l) force -= 1
    if (keys.current.r) force += 1
    if (force !== 0) {
      body.applyImpulse({ x: force * 0.28, y: 0, z: 0 }, true)
      onShake(0.045)
    }

    const t = state.clock.elapsedTime
    if (glow.current) glow.current.emissiveIntensity = 0.55 + Math.sin(t * 3) * 0.2

    const tr = body.translation()
    body.applyImpulse({ x: -tr.x * 0.08, y: 0, z: -tr.z * 0.05 }, true)
    const lin = body.linvel()
    body.setLinvel({ x: lin.x * 0.98, y: lin.y, z: lin.z * 0.98 }, true)
  })

  return (
    <RigidBody
      ref={bodyRef}
      position={[0, 0.72, 0.4]}
      colliders="cuboid"
      linearDamping={1.5}
      angularDamping={2.4}
      enabledRotations={[false, true, false]}
      canSleep={false}
    >
      <group
        scale={0.55}
        onPointerDown={(e) => {
          e.stopPropagation()
          drag.current.active = true
          drag.current.lastX = e.point.x
          drag.current.lastT = performance.now()
        }}
        onPointerUp={() => {
          drag.current.active = false
        }}
        onPointerMove={(e) => {
          if (!drag.current.active || !bodyRef.current) return
          const now = performance.now()
          const dx = e.point.x - drag.current.lastX
          const dtMs = Math.max(16, now - drag.current.lastT)
          const speed = Math.abs(dx) / (dtMs / 1000)
          bodyRef.current.applyImpulse({ x: dx * 2.0, y: 0.02, z: 0 }, true)
          onShake(Math.min(0.12, speed * 0.02))
          drag.current.lastX = e.point.x
          drag.current.lastT = now
        }}
      >
        {/* Santa-ish coat body + tiny mecha accents */}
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
        {/* belt */}
        <mesh position={[0, -0.15, 0.24]}>
          <boxGeometry args={[0.8, 0.1, 0.04]} />
          <meshStandardMaterial color="#2a1f18" />
        </mesh>
        <mesh position={[0, -0.15, 0.28]}>
          <boxGeometry args={[0.14, 0.12, 0.04]} />
          <meshStandardMaterial color="#c9a227" metalness={0.5} roughness={0.3} />
        </mesh>
        {/* tiny psycho core accent */}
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
        {/* head / hat */}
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
        {/* tiny gold V accent on hat */}
        <mesh position={[0, 1.0, -0.05]} scale={0.55}>
          <coneGeometry args={[0.08, 0.22, 4]} />
          <meshStandardMaterial color="#c9a227" metalness={0.6} roughness={0.3} emissive="#8a6a20" emissiveIntensity={0.15} />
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
    <Float speed={2} floatIntensity={0.55} rotationIntensity={0.35}>
      <RigidBody position={gift.position} colliders="ball" restitution={0.35} linearDamping={0.8}>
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
            <octahedronGeometry args={[0.26, 0]} />
          ) : gift.kind === 'letter' ? (
            <boxGeometry args={[0.4, 0.28, 0.08]} />
          ) : gift.kind === 'crate' ? (
            <boxGeometry args={[0.32, 0.32, 0.32]} />
          ) : (
            <sphereGeometry args={[0.22, 18, 18]} />
          )}
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={gift.kind === 'letter' ? 0.45 : 0.2}
            metalness={0.25}
            roughness={0.4}
          />
        </mesh>
      </RigidBody>
    </Float>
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
      {/* tiny pink accent ornament */}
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

function Snow({ count = 80 }: { count?: number }) {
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
      let y = attr.getY(i) - dt * (0.4 + (i % 5) * 0.08)
      if (y < 0) y = 7 + Math.random()
      attr.setY(i, y)
      attr.setX(i, attr.getX(i) + Math.sin(i + performance.now() * 0.001) * 0.002)
    }
    attr.needsUpdate = true
  })

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial color="#ffffff" size={0.08} sizeAttenuation transparent opacity={0.85} />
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
      {/* soft gold ring accent only */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0.3]}>
        <ringGeometry args={[1.6, 1.72, 48]} />
        <meshBasicMaterial color="#c9a227" transparent opacity={0.35} />
      </mesh>
      <Tree position={[-3.2, 0, -1.6]} />
      <Tree position={[3.4, 0, -1.2]} />
      <Tree position={[-4.2, 0, 1.2]} />
      <Tree position={[4.0, 0, 0.8]} />
      {/* static gift piles */}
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

function SceneInner({ setCharge, gifts, onSpawnGift, onOpenGift, enabled }: SceneProps) {
  const bodyRef = useRef<RapierRigidBody | null>(null)
  const spawnCooldown = useRef(0)
  const letterSpawned = useRef(false)
  const idRef = useRef(1)
  const kinds: GiftKind[] = useMemo(() => ['star', 'orb', 'crate', 'star', 'orb'], [])

  const onShake = (intensity: number) => {
    if (!enabled) return
    setCharge((c) => Math.min(1, c + intensity))
  }

  useFrame((_, dt) => {
    spawnCooldown.current = Math.max(0, spawnCooldown.current - dt)
  })

  useEffect(() => {
    const id = window.setInterval(() => {
      if (!enabled || spawnCooldown.current > 0) return
      const body = bodyRef.current
      if (!body) return
      const v = body.linvel()
      const speed = Math.hypot(v.x, v.z)
      if (speed < 1.1) return
      spawnCooldown.current = 0.35
      const side = Math.random() > 0.5 ? 1 : -1
      const kind: GiftKind =
        !letterSpawned.current && Math.random() > 0.55
          ? ((letterSpawned.current = true), 'letter')
          : kinds[Math.floor(Math.random() * kinds.length)]!
      const g: Gift = {
        id: idRef.current++,
        kind,
        position: [side * (0.5 + Math.random() * 1.3), 2.0 + Math.random() * 0.5, 0.2 + Math.random() * 0.5],
      }
      onSpawnGift(g)
      setCharge((c) => Math.min(1, c + 0.08))
    }, 180)
    return () => window.clearInterval(id)
  }, [enabled, kinds, onSpawnGift, setCharge])

  return (
    <>
      <color attach="background" args={['#c9dff0']} />
      <Sky sunPosition={[40, 12, 20]} turbidity={4} rayleigh={1.2} mieCoefficient={0.01} />
      <ambientLight intensity={0.65} />
      <directionalLight
        castShadow
        position={[5, 9, 4]}
        intensity={1.25}
        color="#fff4e6"
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      <pointLight position={[0, 3, 2]} intensity={0.45} color="#e879c7" />
      <hemisphereLight args={['#dcefff', '#c9b8a0', 0.45]} />
      <fog attach="fog" args={['#c9dff0', 10, 28]} />
      <Snow />
      <Ground />
      <HelperMecha bodyRef={bodyRef} enabled={enabled} onShake={onShake} />
      {gifts.map((g) => (
        <GiftMesh key={g.id} gift={g} onOpen={onOpenGift} />
      ))}
      <ContactShadows position={[0, 0.02, 0]} opacity={0.35} scale={14} blur={2.8} far={5} />
    </>
  )
}

export function PlayScene(props: SceneProps) {
  return (
    <Canvas
      className="play-canvas"
      shadows
      camera={{ position: [0, 3.2, 8.5], fov: 42, near: 0.1, far: 80 }}
      dpr={[1, 1.5]}
      onCreated={({ gl }) => {
        gl.setClearColor('#c9dff0')
      }}
    >
      <Suspense fallback={null}>
        <Physics gravity={[0, -9.8, 0]} timeStep="vary">
          <SceneInner {...props} />
        </Physics>
      </Suspense>
    </Canvas>
  )
}

export type { Gift }
