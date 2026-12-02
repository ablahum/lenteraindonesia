import * as THREE from 'three'

export function initHeroScene(containerId: string) {
  const container = document.getElementById(containerId)
  if (!container) return

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(
    55,
    container.clientWidth / container.clientHeight,
    0.1,
    1000
  )
  camera.position.set(0, 0, 18)

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
  renderer.setSize(container.clientWidth, container.clientHeight)
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.2
  container.appendChild(renderer.domElement)

  // Lighting - Dramatic setup
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.3)
  scene.add(ambientLight)

  // Main key light (golden)
  const keyLight = new THREE.DirectionalLight(0xffd700, 2.5)
  keyLight.position.set(8, 12, 10)
  keyLight.castShadow = true
  keyLight.shadow.mapSize.width = 4096
  keyLight.shadow.mapSize.height = 4096
  keyLight.shadow.camera.left = -20
  keyLight.shadow.camera.right = 20
  keyLight.shadow.camera.top = 20
  keyLight.shadow.camera.bottom = -20
  keyLight.shadow.bias = -0.0001
  keyLight.shadow.radius = 4
  scene.add(keyLight)

  // Fill light (softer)
  const fillLight = new THREE.DirectionalLight(0xd5a72c, 1.2)
  fillLight.position.set(-6, 8, -5)
  fillLight.castShadow = true
  fillLight.shadow.mapSize.width = 2048
  fillLight.shadow.mapSize.height = 2048
  scene.add(fillLight)

  // Accent point light (golden glow)
  const pointLight = new THREE.PointLight(0xd5a72c, 4, 50)
  pointLight.position.set(5, 5, 10)
  pointLight.castShadow = true
  pointLight.shadow.mapSize.width = 2048
  pointLight.shadow.mapSize.height = 2048
  scene.add(pointLight)

  // Rim light (backlight for depth)
  const rimLight = new THREE.DirectionalLight(0xffffff, 1.5)
  rimLight.position.set(-10, -5, -8)
  scene.add(rimLight)

  // Hemisphere light for color depth
  const hemiLight = new THREE.HemisphereLight(0xffd700, 0x080820, 0.6)
  hemiLight.position.set(0, 20, 0)
  scene.add(hemiLight)

  // Spot light for dramatic effect
  const spotLight = new THREE.SpotLight(0xd5a72c, 2.5, 60, Math.PI / 6, 0.5, 2)
  spotLight.position.set(0, 15, 0)
  spotLight.castShadow = true
  spotLight.shadow.mapSize.width = 2048
  spotLight.shadow.mapSize.height = 2048
  scene.add(spotLight)

  const rootGroup = new THREE.Group()
  scene.add(rootGroup)

  // Core golden icosahedron
  const coreGeometry = new THREE.IcosahedronGeometry(2.8, 1)
  const coreMaterial = new THREE.MeshStandardMaterial({
    color: 0xd5a72c,
    roughness: 0.15,
    metalness: 0.95,
    wireframe: false,
    envMapIntensity: 1.5,
  })
  const coreMesh = new THREE.Mesh(coreGeometry, coreMaterial)
  coreMesh.castShadow = true
  coreMesh.receiveShadow = true
  rootGroup.add(coreMesh)

  // Core wireframe overlay
  const coreWireGeo = new THREE.IcosahedronGeometry(2.9, 1)
  const coreWireMat = new THREE.MeshBasicMaterial({
    color: 0xffe680,
    wireframe: true,
    transparent: true,
    opacity: 0.6,
  })
  const coreWire = new THREE.Mesh(coreWireGeo, coreWireMat)
  rootGroup.add(coreWire)

  // 3 Satellite dodecahedrons (LSI, LRA, LLC)
  const satellites = [
    { color: 0x0ea5e9, radius: 6.2, speed: 0.012, size: 0.75, name: 'lsi', angle: 0 },
    { color: 0xd5a72c, radius: 8.5, speed: 0.008, size: 0.85, name: 'lra', angle: (Math.PI * 2) / 3 },
    { color: 0x10b981, radius: 10.8, speed: 0.006, size: 0.8, name: 'llc', angle: (Math.PI * 4) / 3 },
  ]

  const satGroup = new THREE.Group()
  rootGroup.add(satGroup)

  satellites.forEach((sat) => {
    // Individual orbit ring for each satellite
    const ringGeo = new THREE.RingGeometry(sat.radius - 0.03, sat.radius + 0.03, 64)
    const ringMat = new THREE.MeshBasicMaterial({
      color: sat.color,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.25,
    })
    const orbitRing = new THREE.Mesh(ringGeo, ringMat)
    orbitRing.rotation.x = Math.PI / 2.3
    satGroup.add(orbitRing)

    // Satellite dodecahedron
    const nodeGeo = new THREE.DodecahedronGeometry(sat.size, 0)
    const nodeMat = new THREE.MeshStandardMaterial({
      color: sat.color,
      roughness: 0.1,
      metalness: 0.9,
      emissive: sat.color,
      emissiveIntensity: 0.6,
      envMapIntensity: 1.5,
    })
    const node = new THREE.Mesh(nodeGeo, nodeMat)
    node.castShadow = true
    node.receiveShadow = true
    satGroup.add(node)
    sat.node = node
  })

  // Background particle system (200 particles)
  const particleCount = 200
  const particleGeo = new THREE.BufferGeometry()
  const positions = new Float32Array(particleCount * 3)
  for (let i = 0; i < particleCount * 3; i += 3) {
    positions[i] = (Math.random() - 0.5) * 55
    positions[i + 1] = (Math.random() - 0.5) * 35
    positions[i + 2] = (Math.random() - 0.5) * 30 - 5
  }
  particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  const particleMat = new THREE.PointsMaterial({
    color: 0xd5a72c,
    size: 0.12,
    transparent: true,
    opacity: 0.5,
  })
  const particleSystem = new THREE.Points(particleGeo, particleMat)
  scene.add(particleSystem)

  // Mouse/touch interaction
  let isDragging = false
  let previousMousePos = { x: 0, y: 0 }

  container.addEventListener('mousedown', (e) => {
    isDragging = true
    previousMousePos = { x: e.clientX, y: e.clientY }
  })

  window.addEventListener('mouseup', () => {
    isDragging = false
  })

  window.addEventListener('mousemove', (e) => {
    if (!isDragging) return
    const deltaX = e.clientX - previousMousePos.x
    const deltaY = e.clientY - previousMousePos.y
    rootGroup.rotation.y += deltaX * 0.005
    rootGroup.rotation.x += deltaY * 0.005
    previousMousePos = { x: e.clientX, y: e.clientY }
  })

  container.addEventListener(
    'touchstart',
    (e) => {
      if (e.touches.length === 1) {
        isDragging = true
        previousMousePos = { x: e.touches[0].clientX, y: e.touches[0].clientY }
      }
    },
    { passive: true }
  )

  window.addEventListener('touchend', () => {
    isDragging = false
  })

  window.addEventListener(
    'touchmove',
    (e) => {
      if (!isDragging || e.touches.length !== 1) return
      const deltaX = e.touches[0].clientX - previousMousePos.x
      const deltaY = e.touches[0].clientY - previousMousePos.y
      rootGroup.rotation.y += deltaX * 0.005
      rootGroup.rotation.x += deltaY * 0.005
      previousMousePos = { x: e.touches[0].clientX, y: e.touches[0].clientY }
    },
    { passive: true }
  )

  // Intersection observer
  let isHeroVisible = true
  const heroObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        isHeroVisible = entry.isIntersecting
      })
    },
    { threshold: 0.05 }
  )
  heroObserver.observe(container)

  // Animation loop
  function animateHero() {
    requestAnimationFrame(animateHero)
    if (!isHeroVisible) return

    if (!isDragging) {
      rootGroup.rotation.y += 0.003
      rootGroup.rotation.x = Math.sin(Date.now() * 0.0004) * 0.1
    }

    coreMesh.rotation.y += 0.008
    coreWire.rotation.y -= 0.005

    satellites.forEach((sat) => {
      sat.angle += sat.speed
      sat.node.position.x = Math.cos(sat.angle) * sat.radius
      sat.node.position.y = Math.sin(sat.angle) * (sat.radius * 0.42)
      sat.node.position.z = Math.sin(sat.angle) * (sat.radius * 0.9)
      sat.node.rotation.x += 0.015
      sat.node.rotation.y += 0.02
    })

    particleSystem.rotation.y += 0.0004

    renderer.render(scene, camera)
  }
  animateHero()

  // Resize handler
  window.addEventListener('resize', () => {
    if (!container) return
    camera.aspect = container.clientWidth / container.clientHeight
    camera.updateProjectionMatrix()
    renderer.setSize(container.clientWidth, container.clientHeight)
  })

  // Cleanup function
  return () => {
    heroObserver.disconnect()
    container.removeChild(renderer.domElement)
    renderer.dispose()
  }
}
