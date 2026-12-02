import * as THREE from 'three'

export function initLsiScene(containerId: string) {
  const container = document.getElementById(containerId)
  if (!container) return

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(
    45,
    container.clientWidth / container.clientHeight,
    0.1,
    100
  )
  camera.position.set(5.5, 4.8, 7.8)
  camera.lookAt(0, 0.3, 0)

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
  renderer.setSize(container.clientWidth, container.clientHeight)
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.3
  container.appendChild(renderer.domElement)

  // Lighting - Dramatic cyan theme
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.25)
  scene.add(ambientLight)

  // Main key light (cyan)
  const keyLight = new THREE.DirectionalLight(0x0ea5e9, 3.0)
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

  // Cyan point light
  const cyanLight = new THREE.PointLight(0x0ea5e9, 5, 25)
  cyanLight.position.set(4, 6, 5)
  cyanLight.castShadow = true
  cyanLight.shadow.mapSize.width = 2048
  cyanLight.shadow.mapSize.height = 2048
  scene.add(cyanLight)

  // Fill light (lighter cyan)
  const fillLight = new THREE.PointLight(0x38bdf8, 3, 20)
  fillLight.position.set(-4, -2, 4)
  fillLight.castShadow = true
  scene.add(fillLight)

  // Rim light for edge definition
  const rimLight = new THREE.DirectionalLight(0x7dd3fc, 1.8)
  rimLight.position.set(-8, -6, -10)
  scene.add(rimLight)

  // Hemisphere light
  const hemiLight = new THREE.HemisphereLight(0x38bdf8, 0x0284c7, 0.7)
  scene.add(hemiLight)

  // Spot light from top
  const spotLight = new THREE.SpotLight(0x0ea5e9, 3.0, 50, Math.PI / 5, 0.5, 2)
  spotLight.position.set(0, 15, 0)
  spotLight.castShadow = true
  spotLight.shadow.mapSize.width = 2048
  spotLight.shadow.mapSize.height = 2048
  scene.add(spotLight)

  const mainGroup = new THREE.Group()
  scene.add(mainGroup)

  // 1. Grid floor and coordinate axes
  const gridHelper = new THREE.GridHelper(6, 6, 0x0ea5e9, 0x64748b)
  gridHelper.position.y = -1.2
  mainGroup.add(gridHelper)

  // X, Y, Z axes with distinct colors
  const createAxis = (start: THREE.Vector3, end: THREE.Vector3, colorHex: number) => {
    const mat = new THREE.LineBasicMaterial({ color: colorHex, linewidth: 2 })
    const pts = [start, end]
    const geo = new THREE.BufferGeometry().setFromPoints(pts)
    return new THREE.Line(geo, mat)
  }

  mainGroup.add(createAxis(new THREE.Vector3(-3, -1.2, -3), new THREE.Vector3(3.5, -1.2, -3), 0x0ea5e9))
  mainGroup.add(createAxis(new THREE.Vector3(-3, -1.2, -3), new THREE.Vector3(-3, 2.5, -3), 0x10b981))
  mainGroup.add(createAxis(new THREE.Vector3(-3, -1.2, -3), new THREE.Vector3(-3, -1.2, 3.5), 0xf59e0b))

  // 2. 3D regression surface
  const surfaceWidth = 4.2
  const surfaceHeight = 4.2
  const segments = 22
  const planeGeo = new THREE.PlaneGeometry(surfaceWidth, surfaceHeight, segments, segments)
  planeGeo.rotateX(-Math.PI / 2)

  // Apply regression formula to each vertex
  const pos = planeGeo.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i)
    const z = pos.getZ(i)
    const y = Math.sin(x * 0.8) * Math.cos(z * 0.8) * 0.65 + (x * 0.18) - 0.2
    pos.setY(i, y)
  }
  planeGeo.computeVertexNormals()

  const surfaceMat = new THREE.MeshStandardMaterial({
    color: 0x0284c7,
    roughness: 0.15,
    metalness: 0.6,
    transparent: true,
    opacity: 0.7,
    side: THREE.DoubleSide,
    emissive: 0x0ea5e9,
    emissiveIntensity: 0.2,
  })
  const surfaceMesh = new THREE.Mesh(planeGeo, surfaceMat)
  surfaceMesh.receiveShadow = true
  mainGroup.add(surfaceMesh)

  const wireMat = new THREE.MeshBasicMaterial({
    color: 0x7dd3fc,
    wireframe: true,
    transparent: true,
    opacity: 0.6,
  })
  const surfaceWire = new THREE.Mesh(planeGeo.clone(), wireMat)
  mainGroup.add(surfaceWire)

  // 3. Scatter points with residual lines
  const scatterPoints: Array<{
    mesh: THREE.Mesh
    basePos: { x: number; y: number; z: number }
    offset: number
  }> = []
  const residualLinesGroup = new THREE.Group()
  mainGroup.add(residualLinesGroup)

  const sphereGeo = new THREE.SphereGeometry(0.08, 12, 12)
  for (let i = 0; i < 30; i++) {
    const sx = (Math.random() - 0.5) * 3.6
    const sz = (Math.random() - 0.5) * 3.6
    const regY = Math.sin(sx * 0.8) * Math.cos(sz * 0.8) * 0.65 + (sx * 0.18) - 0.2
    const residual = (Math.random() - 0.5) * 0.65
    const sy = regY + residual

    const sMat = new THREE.MeshStandardMaterial({
      color: Math.abs(residual) < 0.2 ? 0x38bdf8 : 0x0ea5e9,
      emissive: 0x0284c7,
      emissiveIntensity: 0.7,
      metalness: 0.8,
      roughness: 0.2,
    })
    const sMesh = new THREE.Mesh(sphereGeo, sMat)
    sMesh.position.set(sx, sy, sz)
    sMesh.castShadow = true
    sMesh.receiveShadow = true
    mainGroup.add(sMesh)
    scatterPoints.push({ mesh: sMesh, basePos: { x: sx, y: sy, z: sz }, offset: Math.random() * Math.PI })

    // Residual lines for every 3rd point
    if (i % 3 === 0) {
      const lineGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(sx, regY, sz),
        new THREE.Vector3(sx, sy, sz),
      ])
      const lineMat = new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.5 })
      const resLine = new THREE.Line(lineGeo, lineMat)
      residualLinesGroup.add(resLine)
    }
  }

  // 4. Bar chart (3x3 grid)
  const barsGroup = new THREE.Group()
  barsGroup.position.set(-1.8, -1.2, 1.8)
  const barGeo = new THREE.BoxGeometry(0.24, 1, 0.24)
  barGeo.translate(0, 0.5, 0)
  const bars: Array<{ mesh: THREE.Mesh; phase: number }> = []
  for (let bx = 0; bx < 3; bx++) {
    for (let bz = 0; bz < 3; bz++) {
      const bMat = new THREE.MeshStandardMaterial({
        color: 0x0ea5e9,
        metalness: 0.8,
        roughness: 0.2,
        emissive: 0x0ea5e9,
        emissiveIntensity: 0.4,
      })
      const bMesh = new THREE.Mesh(barGeo, bMat)
      bMesh.position.set(bx * 0.4, 0, bz * 0.4)
      bMesh.castShadow = true
      bMesh.receiveShadow = true
      barsGroup.add(bMesh)
      bars.push({ mesh: bMesh, phase: bx * 0.8 + bz * 0.5 })
    }
  }
  mainGroup.add(barsGroup)

  // 5. SEM orbit ring
  const semOrbitGeo = new THREE.TorusGeometry(3.3, 0.025, 12, 64)
  const semOrbitMat = new THREE.MeshBasicMaterial({ color: 0x0ea5e9, transparent: true, opacity: 0.4 })
  const semOrbit = new THREE.Mesh(semOrbitGeo, semOrbitMat)
  semOrbit.rotation.x = Math.PI / 2.5
  mainGroup.add(semOrbit)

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
  let isLsiVisible = false
  const lsiObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        isLsiVisible = entry.isIntersecting
      })
    },
    { threshold: 0.1 }
  )
  lsiObserver.observe(container)

  // Animation loop
  let clock = 0
  function animateLsi() {
    requestAnimationFrame(animateLsi)
    if (!isLsiVisible) return
    clock += 0.025

    if (!isDragging) {
      mainGroup.rotation.y += 0.004
    }

    // Animate bar heights
    bars.forEach((b) => {
      const height = Math.sin(clock + b.phase) * 0.4 + 0.8
      b.mesh.scale.y = Math.max(0.15, height)
    })

    // Oscillate scatter points
    scatterPoints.forEach((sp) => {
      sp.mesh.position.y = sp.basePos.y + Math.sin(clock + sp.offset) * 0.04
    })

    semOrbit.rotation.z += 0.006

    renderer.render(scene, camera)
  }
  animateLsi()

  // Resize handler
  window.addEventListener('resize', () => {
    if (!container) return
    camera.aspect = container.clientWidth / container.clientHeight
    camera.updateProjectionMatrix()
    renderer.setSize(container.clientWidth, container.clientHeight)
  })

  // Cleanup
  return () => {
    lsiObserver.disconnect()
    container.removeChild(renderer.domElement)
    renderer.dispose()
  }
}
