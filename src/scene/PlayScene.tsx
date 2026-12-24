import { Canvas, useFrame, type ThreeEvent } from '@react-three/fiber'
import {
  Suspense,
  useEffect,
  useMemo,
  useRef,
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

/** Lightweight helper — no physics engine. */
function HelperMecha({
  enabled,
  onShake,
  xRef,
}: {
  enabled: boolean
  onShake: (intensity: number) => void
  xRef: React.MutableRefObject<number>
}) {
  const group = useRef<THREE.Group>(null)
  const drag = useRef({ active: false, lastX: 0, lastT: 0, dir: 0 })
  const keys = useRef({ l: false, r: false })
  const glow = useRef<THREE.MeshStandardMaterial>(null)
  const lastDir = useRef(0)
  const vx = useRef(0)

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
    if (!enabled || !group.current) return
    let targetVx = 0
    if (keys.current.l) targetVx -= 3.2
    if (keys.current.r) targetVx += 3.2
    if (drag.current.active) targetVx += drag.current.dir * 2.4
    const spring = -xRef.current * 1.6
    vx.current = THREE.MathUtils.clamp(targetVx + spring, -5, 5)
    xRef.current = THREE.MathUtils.clamp(xRef.current + vx.current * dt, -2.6, 2.6)
    group.current.position.x = xRef.current
    group.current.position.y = 0.85 + Math.sin(state.clock.elapsedTime * 3) * 0.03

    const dir = Math.sign(vx.current) || 0
    if (dir !== 0 && dir !== lastDir.current && lastDir.current !== 0) onShake(0.12)
    else if (Math.abs(vx.current) > 1.2) onShake(dt * 0.12)
    if (dir !== 0) lastDir.current = dir

    if (glow.current) glow.current.emissiveIntensity = 0.5 + Math.sin(state.clock.elapsedTime * 3) * 0.2
  })

  const onDown = (e: ThreeEvent<PointerEvent>) => {
    if (!enabled) return
    e.stopPropagation()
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
    <group ref={group} position={[0, 0.85, 0.35]} onPointerDown={onDown} onPointerMove={onMove}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.82, 0]}>
        <ringGeometry args={[0.52, 0.72, 32]} />
        <meshBasicMaterial color="#e879c7" transparent opacity={0.38} depthWrite={false} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.81, 0]}>
        <ringGeometry args={[0.22, 0.34, 24]} />
        <meshBasicMaterial color="#5ee7ff" transparent opacity={0.28} depthWrite={false} />
      </mesh>
      <group scale={0.78}>
        <mesh position={[0, 0.2, 0.2]} visible={false}>
          <boxGeometry args={[2.2, 2.4, 1.2]} />
          <meshBasicMaterial transparent opacity={0} />
        </mesh>
        <mesh position={[-0.22, -0.48, 0.02]} castShadow>
          <capsuleGeometry args={[0.11, 0.28, 4, 8]} />
          <meshStandardMaterial color="#5c1818" roughness={0.55} />
        </mesh>
        <mesh position={[0.22, -0.48, 0.02]} castShadow>
          <capsuleGeometry args={[0.11, 0.28, 4, 8]} />
          <meshStandardMaterial color="#5c1818" roughness={0.55} />
        </mesh>
        <mesh position={[-0.22, -0.72, 0.06]} castShadow rotation={[0.15, 0, 0]}>
          <boxGeometry args={[0.22, 0.12, 0.3]} />
          <meshStandardMaterial color="#2a1f18" roughness={0.7} />
        </mesh>
        <mesh position={[0.22, -0.72, 0.06]} castShadow rotation={[0.15, 0, 0]}>
          <boxGeometry args={[0.22, 0.12, 0.3]} />
          <meshStandardMaterial color="#2a1f18" roughness={0.7} />
        </mesh>
        <mesh position={[0, 0.08, 0]} castShadow>
          <capsuleGeometry args={[0.36, 0.42, 6, 12]} />
          <meshStandardMaterial color="#c43c3c" roughness={0.42} metalness={0.12} />
        </mesh>
        <mesh position={[0, -0.02, 0.3]}>
          <boxGeometry args={[0.42, 0.28, 0.06]} />
          <meshStandardMaterial color="#9b2c2c" roughness={0.5} />
        </mesh>
        <mesh position={[0, -0.18, 0.34]}>
          <boxGeometry args={[0.14, 0.12, 0.05]} />
          <meshStandardMaterial color="#c9a227" metalness={0.55} roughness={0.28} />
        </mesh>
        <mesh position={[0, 0.42, 0.05]} castShadow>
          <torusGeometry args={[0.28, 0.07, 6, 14]} />
          <meshStandardMaterial color="#2f7d4a" roughness={0.65} />
        </mesh>
        <mesh position={[0, 0.2, 0.36]}>
          <sphereGeometry args={[0.1, 12, 12]} />
          <meshStandardMaterial
            ref={glow}
            color="#e879c7"
            emissive="#e879c7"
            emissiveIntensity={0.7}
            roughness={0.22}
          />
        </mesh>
        <pointLight position={[0, 0.25, 0.5]} color="#e879c7" intensity={0.4} distance={2} />
        <mesh position={[0, 0.72, 0]} castShadow>
          <sphereGeometry args={[0.3, 16, 16]} />
          <meshStandardMaterial color="#f3d7c2" roughness={0.55} />
        </mesh>
        <mesh position={[-0.09, 0.74, 0.26]}>
          <sphereGeometry args={[0.045, 8, 8]} />
          <meshStandardMaterial color="#2a1f18" />
        </mesh>
        <mesh position={[0.09, 0.74, 0.26]}>
          <sphereGeometry args={[0.045, 8, 8]} />
          <meshStandardMaterial color="#2a1f18" />
        </mesh>
        <mesh position={[0, 0.96, 0]} castShadow>
          <coneGeometry args={[0.3, 0.48, 12]} />
          <meshStandardMaterial color="#c43c3c" roughness={0.45} />
        </mesh>
        <mesh position={[0, 0.78, 0]} castShadow>
          <cylinderGeometry args={[0.32, 0.34, 0.1, 14]} />
          <meshStandardMaterial color="#fff8f0" roughness={0.7} />
        </mesh>
        <mesh position={[0, 1.2, 0]} castShadow>
          <sphereGeometry args={[0.09, 10, 10]} />
          <meshStandardMaterial color="#fff8f0" roughness={0.65} />
        </mesh>
        <mesh position={[0, 1.02, 0.22]} scale={0.55}>
          <octahedronGeometry args={[0.12, 0]} />
          <meshStandardMaterial color="#c9a227" metalness={0.65} roughness={0.25} emissive="#8a6a20" emissiveIntensity={0.25} />
        </mesh>
        <mesh position={[-0.52, 0.12, 0]} castShadow rotation={[0, 0, 0.35]}>
          <capsuleGeometry args={[0.09, 0.28, 4, 8]} />
          <meshStandardMaterial color="#c43c3c" roughness={0.45} />
        </mesh>
        <mesh position={[0.52, 0.12, 0]} castShadow rotation={[0, 0, -0.35]}>
          <capsuleGeometry args={[0.09, 0.28, 4, 8]} />
          <meshStandardMaterial color="#c43c3c" roughness={0.45} />
        </mesh>
        <mesh position={[-0.68, -0.02, 0.05]} castShadow>
          <sphereGeometry args={[0.11, 10, 10]} />
          <meshStandardMaterial color="#fff8f0" roughness={0.7} />
        </mesh>
        <mesh position={[0.68, -0.02, 0.05]} castShadow>
          <sphereGeometry args={[0.11, 10, 10]} />
          <meshStandardMaterial color="#fff8f0" roughness={0.7} />
        </mesh>
      </group>
    </group>
  )
}

function GiftMesh({ gift, onOpen }: { gift: Gift; onOpen: (g: Gift) => void }) {
  const isLetter = gift.kind === 'letter'
  const group = useRef<THREE.Group>(null)
  const y = useRef(gift.position[1])
  const vy = useRef(0)
  const settled = useRef(false)
  const beam = useRef<THREE.MeshStandardMaterial>(null)

  const sparkPos = useMemo(() => {
    const n = 20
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

  useFrame((state, dt) => {
    if (!group.current) return
    const t = state.clock.elapsedTime
    if (!settled.current) {
      vy.current -= 14 * dt
      y.current += vy.current * dt
      if (y.current <= 0.28) {
        y.current = 0.28
        if (vy.current < -1) vy.current *= -0.35
        else {
          vy.current = 0
          settled.current = true
        }
      }
      group.current.position.y = y.current
    } else if (isLetter) {
      group.current.position.y = 0.28 + 0.12 + Math.sin(t * 2.4) * 0.06
      group.current.rotation.y = t * 0.7
      if (beam.current) {
        beam.current.opacity = 0.2 + Math.sin(t * 3.2) * 0.08
        beam.current.emissiveIntensity = 0.55 + Math.sin(t * 2.6) * 0.2
      }
    } else {
      group.current.rotation.y = Math.sin(t * 1.2 + gift.id) * 0.15
      group.current.position.y = 0.28 + Math.sin(t * 2 + gift.id) * 0.03
    }
  })

  const boxColor =
    gift.kind === 'star' ? '#5bb8c9' : gift.kind === 'orb' ? '#c43c3c' : gift.kind === 'crate' ? '#2f7d4a' : '#c9a227'

  return (
    <group
      ref={group}
      position={gift.position}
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
          <mesh position={[0, 1.2, 0]}>
            <cylinderGeometry args={[0.1, 0.48, 2.4, 12, 1, true]} />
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
          <pointLight color="#ffd978" intensity={1.4} distance={4.5} decay={2} position={[0, 0.6, 0]} />
          <points>
            <bufferGeometry>
              <bufferAttribute attach="attributes-position" args={[sparkPos, 3]} />
            </bufferGeometry>
            <pointsMaterial color="#fff6d0" size={0.08} sizeAttenuation transparent opacity={0.85} depthWrite={false} />
          </points>
          <mesh castShadow position={[0, 0.05, 0]}>
            <boxGeometry args={[0.72, 0.48, 0.08]} />
            <meshStandardMaterial color="#f5e6c8" emissive="#c9a227" emissiveIntensity={0.35} roughness={0.45} />
          </mesh>
          <mesh position={[0, 0.22, 0.02]} rotation={[0.55, 0, 0]} castShadow>
            <boxGeometry args={[0.72, 0.28, 0.04]} />
            <meshStandardMaterial color="#e8d4a8" emissive="#b8922a" emissiveIntensity={0.25} roughness={0.5} />
          </mesh>
          <mesh position={[0, 0.02, 0.1]} castShadow>
            <cylinderGeometry args={[0.11, 0.11, 0.04, 14]} />
            <meshStandardMaterial color="#9b2c2c" emissive="#c43c3c" emissiveIntensity={0.35} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.18, 0]}>
            <ringGeometry args={[0.2, 0.62, 28]} />
            <meshBasicMaterial color="#c9a227" transparent opacity={0.45} depthWrite={false} />
          </mesh>
        </>
      ) : (
        <>
          <mesh castShadow>
            <boxGeometry args={[0.42, 0.38, 0.42]} />
            <meshStandardMaterial color={boxColor} emissive={boxColor} emissiveIntensity={0.18} roughness={0.45} />
          </mesh>
          <mesh position={[0, 0.05, 0]} castShadow>
            <boxGeometry args={[0.12, 0.4, 0.44]} />
            <meshStandardMaterial color="#c9a227" metalness={0.4} roughness={0.35} />
          </mesh>
          <mesh position={[0, 0.05, 0]} castShadow>
            <boxGeometry args={[0.44, 0.4, 0.12]} />
            <meshStandardMaterial color="#c9a227" metalness={0.4} roughness={0.35} />
          </mesh>
          <mesh position={[0, 0.28, 0]} castShadow>
            <sphereGeometry args={[0.1, 10, 10]} />
            <meshStandardMaterial color="#c9a227" emissive="#c9a227" emissiveIntensity={0.2} />
          </mesh>
        </>
      )}
    </group>
  )
}

function Tree({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.35, 0]} castShadow>
        <cylinderGeometry args={[0.12, 0.16, 0.5, 6]} />
        <meshStandardMaterial color="#6b4a2e" roughness={0.9} />
      </mesh>
      <mesh position={[0, 1.0, 0]} castShadow>
        <coneGeometry args={[0.85, 1.2, 6]} />
        <meshStandardMaterial color="#2f7d4a" roughness={0.75} />
      </mesh>
      <mesh position={[0, 1.7, 0]} castShadow>
        <coneGeometry args={[0.65, 1.0, 6]} />
        <meshStandardMaterial color="#3a9458" roughness={0.75} />
      </mesh>
      <mesh position={[0, 2.25, 0]} castShadow>
        <coneGeometry args={[0.42, 0.75, 6]} />
        <meshStandardMaterial color="#4aad68" roughness={0.7} />
      </mesh>
    </group>
  )
}

function Snow({ count = 50 }: { count?: number }) {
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
    }
    attr.needsUpdate = true
  })

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial color="#ffffff" size={0.09} sizeAttenuation transparent opacity={0.85} depthWrite={false} />
    </points>
  )
}

function Ground() {
  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <circleGeometry args={[8, 32]} />
        <meshStandardMaterial color="#eef6fb" roughness={0.95} />
      </mesh>
      {/* soft contact blob instead of drei ContactShadows */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0.35]}>
        <circleGeometry args={[1.2, 24]} />
        <meshBasicMaterial color="#2a1f18" transparent opacity={0.12} depthWrite={false} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0.3]}>
        <ringGeometry args={[1.55, 1.78, 40]} />
        <meshBasicMaterial color="#c9a227" transparent opacity={0.42} depthWrite={false} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.025, 0.3]}>
        <ringGeometry args={[0.55, 0.72, 32]} />
        <meshBasicMaterial color="#e879c7" transparent opacity={0.22} depthWrite={false} />
      </mesh>
      <Tree position={[-3.2, 0, -1.6]} />
      <Tree position={[3.4, 0, -1.2]} />
      <Tree position={[-4.2, 0, 1.2]} />
      <Tree position={[4.0, 0, 0.8]} />
      <mesh position={[-2.2, 0.2, 1.4]} castShadow rotation={[0, 0.4, 0]}>
        <boxGeometry args={[0.45, 0.4, 0.45]} />
        <meshStandardMaterial color="#c43c3c" />
      </mesh>
      <mesh position={[2.4, 0.18, 1.5]} castShadow rotation={[0, -0.3, 0]}>
        <boxGeometry args={[0.4, 0.35, 0.4]} />
        <meshStandardMaterial color="#2f7d4a" />
      </mesh>
    </>
  )
}

function SceneInner({ charge, setCharge, gifts, onSpawnGift, onOpenGift, enabled }: SceneProps) {
  const xRef = useRef(0)
  const spawnCooldown = useRef(0)
  const letterSpawned = useRef(false)
  const idRef = useRef(1)
  const spawnCount = useRef(0)
  const lastChargeSpawn = useRef(0)
  const kinds: GiftKind[] = useMemo(() => ['crate', 'orb', 'crate', 'star', 'crate'], [])

  const spawnOne = (forceLetter = false) => {
    const side = Math.random() > 0.5 ? 1 : -1
    spawnCount.current += 1
    const mustLetter =
      forceLetter ||
      (!letterSpawned.current && (spawnCount.current >= 2 || (spawnCount.current === 1 && Math.random() > 0.35)))
    const kind: GiftKind = mustLetter ? 'letter' : kinds[Math.floor(Math.random() * kinds.length)]!
    if (kind === 'letter') letterSpawned.current = true
    onSpawnGift({
      id: idRef.current++,
      kind,
      position: [
        kind === 'letter' ? (Math.random() - 0.5) * 0.8 : side * (0.5 + Math.random() * 1.1),
        2.5 + Math.random() * 0.3,
        0.15 + Math.random() * 0.45,
      ],
    })
  }

  const onShake = (intensity: number) => {
    if (!enabled) return
    setCharge((c) => Math.min(1, c + intensity))
  }

  useFrame((_, dt) => {
    spawnCooldown.current = Math.max(0, spawnCooldown.current - dt)
    if (!enabled) return
    const step = Math.floor(charge * 10)
    if (step > lastChargeSpawn.current && spawnCooldown.current <= 0) {
      lastChargeSpawn.current = step
      spawnCooldown.current = 0.18
      spawnOne(step >= 2 && !letterSpawned.current)
    }
    if (charge >= 0.95 && !letterSpawned.current && spawnCooldown.current <= 0) {
      spawnCooldown.current = 0.3
      spawnOne(true)
    }
  })

  return (
    <>
      <color attach="background" args={['#b9d4ea']} />
      {/* cheap sky dome instead of drei Sky */}
      <mesh scale={[-1, 1, 1]}>
        <sphereGeometry args={[40, 16, 12]} />
        <meshBasicMaterial color="#b9d4ea" side={THREE.BackSide} />
      </mesh>
      <mesh position={[12, 18, -10]}>
        <sphereGeometry args={[3.2, 12, 12]} />
        <meshBasicMaterial color="#ffe6b8" />
      </mesh>
      <ambientLight intensity={0.8} color="#fff6ee" />
      <directionalLight castShadow position={[5, 9, 4]} intensity={1.25} color="#ffe8c8" shadow-mapSize-width={512} shadow-mapSize-height={512} />
      <pointLight position={[0, 2.8, 2.2]} intensity={0.45} color="#e879c7" distance={12} />
      <hemisphereLight args={['#e4f2ff', '#c9b8a0', 0.5]} />
      <fog attach="fog" args={['#b9d4ea', 10, 26]} />
      <Snow />
      <Ground />
      <HelperMecha enabled={enabled} onShake={onShake} xRef={xRef} />
      {gifts.map((g) => (
        <GiftMesh key={g.id} gift={g} onOpen={onOpenGift} />
      ))}
    </>
  )
}

export function PlayScene(props: SceneProps) {
  return (
    <Canvas
      className="play-canvas"
      shadows
      camera={{ position: [0, 3.2, 8.2], fov: 42, near: 0.1, far: 60 }}
      dpr={[1, 1.25]}
      gl={{ antialias: false, powerPreference: 'high-performance' }}
      onCreated={({ gl }) => {
        gl.setClearColor('#b9d4ea')
        gl.toneMappingExposure = 1.05
      }}
    >
      <Suspense fallback={null}>
        <SceneInner {...props} />
      </Suspense>
    </Canvas>
  )
}

export type { Gift }
