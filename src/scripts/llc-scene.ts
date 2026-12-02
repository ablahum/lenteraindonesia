import * as THREE from 'three'

export function initLlcScene(containerId: string) {
  const container = document.getElementById(containerId)
  if (!container) return

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(
    45,
    container.clientWidth / container.clientHeight,
    0.1,
    100
  )
  camera.position.set(0, 2.4, 8.4)

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
  renderer.setSize(container.clientWidth, container.clientHeight)
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.3
  container.appendChild(renderer.domElement)

  // Lighting - Dramatic emerald theme
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.25)
  scene.add(ambientLight)

  // Main key light (emerald)
  const keyLight = new THREE.DirectionalLight(0x10b981, 3.5)
  keyLight.position.set(8, 12, 10)
  keyLight.castShadow = true
  keyLight.shadow.mapSize.width = 4096
  keyLight.shadow.mapSize.height = 4096
  keyLight.shadow.camera.left = -15
  keyLight.shadow.camera.right = 15
  keyLight.shadow.camera.top = 15
  keyLight.shadow.camera.bottom = -15
  keyLight.shadow.bias = -0.0001
  keyLight.shadow.radius = 4
  scene.add(keyLight)

  // Emerald point light
  const emeraldLight = new THREE.PointLight(0x10b981, 5.5, 25)
  emeraldLight.position.set(0, 5, 5)
  emeraldLight.castShadow = true
  emeraldLight.shadow.mapSize.width = 2048
  emeraldLight.shadow.mapSize.height = 2048
  scene.add(emeraldLight)

  // Amber fill light
  const amberLight = new THREE.PointLight(0xf59e0b, 4.0, 20)
  amberLight.position.set(4, -2, 3)
  amberLight.castShadow = true
  scene.add(amberLight)

  // Rim light for edge definition
  const rimLight = new THREE.DirectionalLight(0x34d399, 2.0)
  rimLight.position.set(-8, -6, -10)
  scene.add(rimLight)

  // Hemisphere light
  const hemiLight = new THREE.HemisphereLight(0x34d399, 0x10b981, 0.8)
  scene.add(hemiLight)

  // Spot light from top
  const spotLight = new THREE.SpotLight(0x10b981, 3.5, 50, Math.PI / 5, 0.5, 2)
  spotLight.position.set(0, 15, 0)
  spotLight.castShadow = true
  spotLight.shadow.mapSize.width = 2048
  spotLight.shadow.mapSize.height = 2048
  scene.add(spotLight)

  const mainGroup = new THREE.Group()
  scene.add(mainGroup)

  // 1. Book stand (rehal) with open book
  const bookStandGroup = new THREE.Group()
  mainGroup.add(bookStandGroup)

  // Wooden stand (X-plank)
  const woodMat = new THREE.MeshStandardMaterial({
    color: 0x78350f,
    roughness: 0.4,
    metalness: 0.2,
    envMapIntensity: 1.2,
  })
  const plankGeo = new THREE.BoxGeometry(2.8, 0.14, 1.4)

  const plank1 = new THREE.Mesh(plankGeo, woodMat)
  plank1.position.set(0, -0.6, 0)
  plank1.rotation.z = Math.PI / 6
  plank1.castShadow = true
  plank1.receiveShadow = true
  bookStandGroup.add(plank1)

  const plank2 = new THREE.Mesh(plankGeo, woodMat)
  plank2.position.set(0, -0.6, 0)
  plank2.rotation.z = -Math.PI / 6
  plank2.castShadow = true
  plank2.receiveShadow = true
  bookStandGroup.add(plank2)

  // Open book pages
  const pageMat = new THREE.MeshStandardMaterial({
    color: 0xfefce8,
    roughness: 0.3,
    metalness: 0.05,
    envMapIntensity: 1.1,
  })
  const openPageGeo = new THREE.BoxGeometry(1.25, 1.8, 0.06)

  const leftPage = new THREE.Mesh(openPageGeo, pageMat)
  leftPage.position.set(-0.62, 0, 0)
  leftPage.rotation.y = Math.PI / 8
  leftPage.rotation.z = -0.05
  leftPage.castShadow = true
  leftPage.receiveShadow = true
  bookStandGroup.add(leftPage)

  const rightPage = new THREE.Mesh(openPageGeo, pageMat)
  rightPage.position.set(0.62, 0, 0)
  rightPage.rotation.y = -Math.PI / 8
  rightPage.rotation.z = 0.05
  rightPage.castShadow = true
  rightPage.receiveShadow = true
  bookStandGroup.add(rightPage)

  // Text lines on pages
  const lineMat = new THREE.MeshBasicMaterial({
    color: 0xd97706,
    transparent: true,
    opacity: 0.4,
  })

  for (let l = -0.6; l <= 0.6; l += 0.22) {
    const lineGeo = new THREE.BoxGeometry(0.85, 0.02, 0.01)

    const lineL = new THREE.Mesh(lineGeo, lineMat)
    lineL.position.set(-0.62, l, 0.04)
    lineL.rotation.y = Math.PI / 8
    bookStandGroup.add(lineL)

    const lineR = new THREE.Mesh(lineGeo, lineMat)
    lineR.position.set(0.62, l, 0.04)
    lineR.rotation.y = -Math.PI / 8
    bookStandGroup.add(lineR)
  }

  // Book spine
  const spineGeo = new THREE.CylinderGeometry(0.08, 0.08, 1.85, 16)
  const spineMat = new THREE.MeshStandardMaterial({
    color: 0x10b981,
    metalness: 0.8,
    roughness: 0.2,
    emissive: 0x10b981,
    emissiveIntensity: 0.3,
  })
  const bookSpine = new THREE.Mesh(spineGeo, spineMat)
  bookSpine.castShadow = true
  bookSpine.receiveShadow = true
  bookStandGroup.add(bookSpine)

  // 2. Learning blocks (SD, SMP, SMA) floating
  const blocks: Array<{
    mesh: THREE.Mesh
    config: { name: string; color: number; pos: THREE.Vector3; rot: number }
    baseY: number
  }> = []

  const blockConfig = [
    { name: 'SD', color: 0x0ea5e9, pos: new THREE.Vector3(-2.2, 0.8, 0.6), rot: 0.01 },
    { name: 'SMP', color: 0x10b981, pos: new THREE.Vector3(2.2, 0.6, -0.4), rot: -0.01 },
    { name: 'SMA', color: 0xf59e0b, pos: new THREE.Vector3(1.8, -0.8, 1.2), rot: 0.015 },
  ]

  const cubeGeo = new THREE.BoxGeometry(0.62, 0.62, 0.62)
  blockConfig.forEach((cfg) => {
    const bMat = new THREE.MeshStandardMaterial({
      color: cfg.color,
      roughness: 0.15,
      metalness: 0.8,
      emissive: cfg.color,
      emissiveIntensity: 0.5,
      envMapIntensity: 1.5,
    })
    const cube = new THREE.Mesh(cubeGeo, bMat)
    cube.position.copy(cfg.pos)
    cube.castShadow = true
    cube.receiveShadow = true
    mainGroup.add(cube)
    blocks.push({ mesh: cube, config: cfg, baseY: cfg.pos.y })
  })

  // 3. Pencil
  const pencilGroup = new THREE.Group()
  pencilGroup.position.set(-1.4, -0.2, 1.2)
  pencilGroup.rotation.z = -0.55
  pencilGroup.rotation.x = 0.3
  mainGroup.add(pencilGroup)

  // Pencil body (hexagonal)
  const bodyGeo = new THREE.CylinderGeometry(0.08, 0.08, 1.8, 6)
  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    roughness: 0.3,
    metalness: 0.3,
  })
  const pencilBody = new THREE.Mesh(bodyGeo, bodyMat)
  pencilBody.castShadow = true
  pencilBody.receiveShadow = true
  pencilGroup.add(pencilBody)

  // Sharpened tip (wood cone)
  const tipWoodGeo = new THREE.ConeGeometry(0.08, 0.35, 6)
  const tipWoodMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    roughness: 0.5,
    metalness: 0.2,
  })
  const pencilWood = new THREE.Mesh(tipWoodGeo, tipWoodMat)
  pencilWood.position.y = 1.05
  pencilWood.castShadow = true
  pencilGroup.add(pencilWood)

  // Graphite lead
  const leadGeo = new THREE.ConeGeometry(0.03, 0.12, 6)
  const leadMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.1,
    metalness: 0.4,
  })
  const pencilLead = new THREE.Mesh(leadGeo, leadMat)
  pencilLead.position.y = 1.22
  pencilLead.castShadow = true
  pencilGroup.add(pencilLead)

  // Metal ferrule
  const ferruleGeo = new THREE.CylinderGeometry(0.085, 0.085, 0.16, 12)
  const ferruleMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    metalness: 0.95,
    roughness: 0.1,
    envMapIntensity: 1.5,
  })
  const ferrule = new THREE.Mesh(ferruleGeo, ferruleMat)
  ferrule.position.y = -0.98
  ferrule.castShadow = true
  pencilGroup.add(ferrule)

  // Eraser
  const eraserGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.22, 12)
  const eraserMat = new THREE.MeshStandardMaterial({
    color: 0xf43f5e,
    roughness: 0.6,
    metalness: 0.1,
  })
  const eraser = new THREE.Mesh(eraserGeo, eraserMat)
  eraser.position.y = -1.17
  eraser.castShadow = true
  pencilGroup.add(eraser)

  // 4. Islamic 8-point star (Rub el Hizb)
  const starGroup = new THREE.Group()
  starGroup.position.set(0, 1.8, 0)
  mainGroup.add(starGroup)

  const starSqGeo = new THREE.BoxGeometry(0.85, 0.85, 0.06)
  const starMat = new THREE.MeshStandardMaterial({
    color: 0x34d399,
    emissive: 0x10b981,
    emissiveIntensity: 0.9,
    metalness: 0.7,
    roughness: 0.15,
    envMapIntensity: 1.5,
  })

  const sq1 = new THREE.Mesh(starSqGeo, starMat)
  sq1.castShadow = true
  sq1.receiveShadow = true
  const sq2 = new THREE.Mesh(starSqGeo, starMat)
  sq2.rotation.z = Math.PI / 4
  sq2.castShadow = true
  sq2.receiveShadow = true
  starGroup.add(sq1)
  starGroup.add(sq2)

  // Center gemstone
  const gemGeo = new THREE.SphereGeometry(0.18, 16, 16)
  const gemMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xf59e0b,
    emissiveIntensity: 1.2,
    metalness: 0.9,
    roughness: 0.1,
  })
  const gem = new THREE.Mesh(gemGeo, gemMat)
  gem.castShadow = true
  gem.receiveShadow = true
  starGroup.add(gem)

  // 5. Particle system (sparks)
  const sparkCount = 30
  const sparkGeo = new THREE.BufferGeometry()
  const sparkPositions = new Float32Array(sparkCount * 3)

  for (let i = 0; i < sparkCount * 3; i += 3) {
    sparkPositions[i] = (Math.random() - 0.5) * 2.2
    sparkPositions[i + 1] = Math.random() * 2.5
    sparkPositions[i + 2] = (Math.random() - 0.5) * 1.5
  }

  sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPositions, 3))
  const sparkMat = new THREE.PointsMaterial({
    color: 0x6ee7b7,
    size: 0.09,
    transparent: true,
    opacity: 0.7,
  })
  const sparkSystem = new THREE.Points(sparkGeo, sparkMat)
  mainGroup.add(sparkSystem)

  // Mouse/touch interaction
  let isDragging = false
  let prevMouse = { x: 0, y: 0 }

  container.addEventListener('mousedown', (e) => {
    isDragging = true
    prevMouse = { x: e.clientX, y: e.clientY }
  })

  window.addEventListener('mouseup', () => {
    isDragging = false
  })

  window.addEventListener('mousemove', (e) => {
    if (!isDragging) return
    const dx = e.clientX - prevMouse.x
    const dy = e.clientY - prevMouse.y
    mainGroup.rotation.y += dx * 0.008
    mainGroup.rotation.x += dy * 0.008
    prevMouse = { x: e.clientX, y: e.clientY }
  })

  container.addEventListener(
    'touchstart',
    (e) => {
      if (e.touches.length === 1) {
        isDragging = true
        prevMouse = { x: e.touches[0].clientX, y: e.touches[0].clientY }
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
      const dx = e.touches[0].clientX - prevMouse.x
      const dy = e.touches[0].clientY - prevMouse.y
      mainGroup.rotation.y += dx * 0.008
      mainGroup.rotation.x += dy * 0.008
      prevMouse = { x: e.touches[0].clientX, y: e.touches[0].clientY }
    },
    { passive: true }
  )

  // Intersection observer
  let isLlcVisible = false
  const llcObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        isLlcVisible = entry.isIntersecting
      })
    },
    { threshold: 0.1 }
  )
  llcObserver.observe(container)

  // Animation loop
  let clock = 0
  function animateLlc() {
    requestAnimationFrame(animateLlc)
    if (!isLlcVisible) return

    clock += 0.02

    if (!isDragging) {
      mainGroup.rotation.y += 0.005
    }

    // Floating book stand
    bookStandGroup.position.y = Math.sin(clock) * 0.08

    // Rotate and float star
    starGroup.rotation.z += 0.01
    starGroup.position.y = 1.8 + Math.sin(clock * 1.5) * 0.1

    // Animate learning blocks
    blocks.forEach((b, idx) => {
      b.mesh.rotation.x += b.config.rot
      b.mesh.rotation.y += b.config.rot * 1.2
      b.mesh.position.y = b.baseY + Math.sin(clock + idx) * 0.12
    })

    // Pencil gentle movement
    pencilGroup.rotation.z = -0.55 + Math.sin(clock * 0.8) * 0.06

    // Rising sparks
    const pArr = sparkSystem.geometry.attributes.position.array
    for (let i = 1; i < sparkCount * 3; i += 3) {
      pArr[i] += 0.015
      if (pArr[i] > 2.8) {
        pArr[i] = 0
      }
    }
    sparkSystem.geometry.attributes.position.needsUpdate = true

    renderer.render(scene, camera)
  }
  animateLlc()

  // Resize handler
  window.addEventListener('resize', () => {
    if (!container) return
    camera.aspect = container.clientWidth / container.clientHeight
    camera.updateProjectionMatrix()
    renderer.setSize(container.clientWidth, container.clientHeight)
  })

  // Cleanup
  return () => {
    llcObserver.disconnect()
    container.removeChild(renderer.domElement)
    renderer.dispose()
  }
}
