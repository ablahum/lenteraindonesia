import * as THREE from 'three'

export function initLraScene(containerId: string) {
  const container = document.getElementById(containerId)
  if (!container) return

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(
    45,
    container.clientWidth / container.clientHeight,
    0.1,
    100
  )
  camera.position.set(0, 2.2, 8.5)

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
  renderer.setSize(container.clientWidth, container.clientHeight)
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.4
  container.appendChild(renderer.domElement)

  // Lighting - Dramatic golden theme
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.25)
  scene.add(ambientLight)

  // Main key light (golden)
  const keyLight = new THREE.DirectionalLight(0xffd700, 3.5)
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

  // Golden point light
  const goldLight = new THREE.PointLight(0xd5a72c, 5.5, 25)
  goldLight.position.set(3, 5, 5)
  goldLight.castShadow = true
  goldLight.shadow.mapSize.width = 2048
  goldLight.shadow.mapSize.height = 2048
  scene.add(goldLight)

  // Fill light (lighter gold)
  const backLight = new THREE.PointLight(0xf3d66b, 3.5, 20)
  backLight.position.set(-4, -2, 4)
  backLight.castShadow = true
  scene.add(backLight)

  // Rim light for edge definition
  const rimLight = new THREE.DirectionalLight(0xffd700, 2.0)
  rimLight.position.set(-8, -6, -10)
  scene.add(rimLight)

  // Hemisphere light
  const hemiLight = new THREE.HemisphereLight(0xffd700, 0xd5a72c, 0.8)
  scene.add(hemiLight)

  // Spot light from top
  const spotLight = new THREE.SpotLight(0xd5a72c, 3.5, 50, Math.PI / 5, 0.5, 2)
  spotLight.position.set(0, 15, 0)
  spotLight.castShadow = true
  spotLight.shadow.mapSize.width = 2048
  spotLight.shadow.mapSize.height = 2048
  scene.add(spotLight)

  const mainGroup = new THREE.Group()
  scene.add(mainGroup)

  // 1. Detailed hardcover book (standing)
  const bookGroup = new THREE.Group()
  mainGroup.add(bookGroup)

  // Cover and trim materials
  const coverMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.25,
    metalness: 0.6,
    envMapIntensity: 1.5,
  })

  const goldTrimMat = new THREE.MeshStandardMaterial({
    color: 0xd5a72c,
    metalness: 0.95,
    roughness: 0.1,
    emissive: 0xd5a72c,
    emissiveIntensity: 0.3,
    envMapIntensity: 2.0,
  })

  // Front cover
  const frontCoverGeo = new THREE.BoxGeometry(2.4, 3.2, 0.08)
  const frontCover = new THREE.Mesh(frontCoverGeo, coverMat)
  frontCover.position.set(0, 0, 0.28)
  frontCover.castShadow = true
  frontCover.receiveShadow = true
  bookGroup.add(frontCover)

  // Back cover
  const backCover = new THREE.Mesh(frontCoverGeo, coverMat)
  backCover.position.set(0, 0, -0.28)
  backCover.castShadow = true
  backCover.receiveShadow = true
  bookGroup.add(backCover)

  // Spine
  const spineGeo = new THREE.BoxGeometry(0.12, 3.2, 0.62)
  const spine = new THREE.Mesh(spineGeo, coverMat)
  spine.position.set(-1.24, 0, 0)
  spine.castShadow = true
  spine.receiveShadow = true
  bookGroup.add(spine)

  // Gold ribs on spine (5 ribs)
  for (let rib = -1.1; rib <= 1.1; rib += 0.55) {
    const ribGeo = new THREE.BoxGeometry(0.14, 0.05, 0.64)
    const ribMesh = new THREE.Mesh(ribGeo, goldTrimMat)
    ribMesh.position.set(-1.24, rib, 0)
    ribMesh.castShadow = true
    ribMesh.receiveShadow = true
    bookGroup.add(ribMesh)
  }

  // Golden frame on front cover
  const frameGeo = new THREE.RingGeometry(0.8, 0.95, 4)
  const frameMat = new THREE.MeshStandardMaterial({
    color: 0xd5a72c,
    metalness: 0.95,
    roughness: 0.1,
    side: THREE.DoubleSide,
    emissive: 0xd5a72c,
    emissiveIntensity: 0.3,
  })
  const frame = new THREE.Mesh(frameGeo, frameMat)
  frame.position.set(0, 0.3, 0.33)
  frame.castShadow = true
  bookGroup.add(frame)

  // Pages stack (ivory)
  const pagesMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.6,
    metalness: 0.1,
  })
  const pagesGeo = new THREE.BoxGeometry(2.26, 3.08, 0.52)
  const pages = new THREE.Mesh(pagesGeo, pagesMat)
  pages.position.set(0.04, 0, 0)
  pages.castShadow = true
  pages.receiveShadow = true
  bookGroup.add(pages)

  // Ribbon bookmark
  const ribbonMat = new THREE.MeshStandardMaterial({
    color: 0xf3d66b,
    metalness: 0.8,
    roughness: 0.2,
    emissive: 0xf3d66b,
    emissiveIntensity: 0.2,
  })
  const ribbonGeo = new THREE.BoxGeometry(0.18, 1.8, 0.02)
  const ribbon = new THREE.Mesh(ribbonGeo, ribbonMat)
  ribbon.position.set(0.3, -1.2, 0.31)
  ribbon.rotation.z = -0.08
  ribbon.castShadow = true
  bookGroup.add(ribbon)

  // 2. Graduation toga (mortarboard)
  const togaGroup = new THREE.Group()
  togaGroup.position.set(0.2, 1.7, 0.5)
  togaGroup.rotation.x = 0.2
  togaGroup.rotation.y = 0.3
  mainGroup.add(togaGroup)

  // Board (top square)
  const boardGeo = new THREE.BoxGeometry(1.6, 0.06, 1.6)
  boardGeo.rotateY(Math.PI / 4)
  const togaMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.3,
    metalness: 0.5,
    envMapIntensity: 1.2,
  })
  const board = new THREE.Mesh(boardGeo, togaMat)
  board.castShadow = true
  board.receiveShadow = true
  togaGroup.add(board)

  // Cap cylinder (base)
  const capGeo = new THREE.CylinderGeometry(0.55, 0.65, 0.35, 16)
  const cap = new THREE.Mesh(capGeo, togaMat)
  cap.position.y = -0.2
  cap.castShadow = true
  cap.receiveShadow = true
  togaGroup.add(cap)

  // Button (sphere)
  const buttonGeo = new THREE.SphereGeometry(0.07, 12, 12)
  const button = new THREE.Mesh(buttonGeo, goldTrimMat)
  button.position.y = 0.05
  button.castShadow = true
  togaGroup.add(button)

  // Tassel
  const tasselGeo = new THREE.CylinderGeometry(0.015, 0.035, 0.85, 8)
  const tassel = new THREE.Mesh(tasselGeo, goldTrimMat)
  tassel.position.set(0.48, -0.38, 0.48)
  tassel.rotation.z = 0.25
  tassel.castShadow = true
  togaGroup.add(tassel)

  // 3. Scopus & SINTA rings
  const ringScopusGeo = new THREE.TorusGeometry(2.7, 0.025, 16, 80)
  const ringScopusMat = new THREE.MeshBasicMaterial({
    color: 0xf3d66b,
    transparent: true,
    opacity: 0.6,
  })
  const ringScopus = new THREE.Mesh(ringScopusGeo, ringScopusMat)
  ringScopus.rotation.x = Math.PI / 3
  mainGroup.add(ringScopus)

  const ringSintaGeo = new THREE.TorusGeometry(3.3, 0.02, 16, 80)
  const ringSintaMat = new THREE.MeshBasicMaterial({
    color: 0xd5a72c,
    transparent: true,
    opacity: 0.45,
  })
  const ringSinta = new THREE.Mesh(ringSintaGeo, ringSintaMat)
  ringSinta.rotation.x = -Math.PI / 3.5
  ringSinta.rotation.y = Math.PI / 6
  mainGroup.add(ringSinta)

  // 4. Citation crystals (octahedron) orbiting
  const citationNodes: Array<{
    mesh: THREE.Mesh
    angle: number
    radius: number
  }> = []

  const crystalGeo = new THREE.OctahedronGeometry(0.2, 0)
  for (let c = 0; c < 4; c++) {
    const cMat = new THREE.MeshStandardMaterial({
      color: 0xf3d66b,
      emissive: 0xd5a72c,
      emissiveIntensity: 0.7,
      metalness: 0.95,
      roughness: 0.1,
      envMapIntensity: 2.0,
    })
    const cMesh = new THREE.Mesh(crystalGeo, cMat)
    cMesh.castShadow = true
    cMesh.receiveShadow = true
    mainGroup.add(cMesh)
    citationNodes.push({ mesh: cMesh, angle: (c / 4) * Math.PI * 2, radius: 2.7 })
  }

  // 5. Diploma scroll
  const scrollGroup = new THREE.Group()
  scrollGroup.position.set(-1.6, -1.2, 0.8)
  scrollGroup.rotation.z = 0.4
  scrollGroup.rotation.y = 0.5
  mainGroup.add(scrollGroup)

  const scrollGeo = new THREE.CylinderGeometry(0.18, 0.18, 1.8, 16)
  const scrollMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.6 })
  const scroll = new THREE.Mesh(scrollGeo, scrollMat)
  scroll.castShadow = true
  scroll.receiveShadow = true
  scrollGroup.add(scroll)

  // Seal band
  const sealBandGeo = new THREE.CylinderGeometry(0.19, 0.19, 0.2, 16)
  const sealBandMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.3 })
  const sealBand = new THREE.Mesh(sealBandGeo, sealBandMat)
  sealBand.castShadow = true
  scrollGroup.add(sealBand)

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
  let isLraVisible = false
  const lraObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        isLraVisible = entry.isIntersecting
      })
    },
    { threshold: 0.1 }
  )
  lraObserver.observe(container)

  // Animation loop
  let clock = 0
  function animateLra() {
    requestAnimationFrame(animateLra)
    if (!isLraVisible) return
    clock += 0.02

    if (!isDragging) {
      mainGroup.rotation.y += 0.005
    }

    // Floating book
    bookGroup.position.y = Math.sin(clock) * 0.1

    // Floating toga
    togaGroup.position.y = 1.7 + Math.sin(clock * 1.2) * 0.08
    togaGroup.rotation.y = 0.3 + Math.sin(clock * 0.8) * 0.05

    // Rotate rings
    ringScopus.rotation.z += 0.008
    ringSinta.rotation.z -= 0.006

    // Orbit citation crystals
    citationNodes.forEach((cn) => {
      cn.angle += 0.012
      cn.mesh.position.x = Math.cos(cn.angle) * cn.radius
      cn.mesh.position.y = Math.sin(cn.angle) * (cn.radius * 0.5)
      cn.mesh.position.z = Math.sin(cn.angle) * (cn.radius * 0.86)
      cn.mesh.rotation.x += 0.02
      cn.mesh.rotation.y += 0.03
    })

    renderer.render(scene, camera)
  }
  animateLra()

  // Resize handler
  window.addEventListener('resize', () => {
    if (!container) return
    camera.aspect = container.clientWidth / container.clientHeight
    camera.updateProjectionMatrix()
    renderer.setSize(container.clientWidth, container.clientHeight)
  })

  // Cleanup
  return () => {
    lraObserver.disconnect()
    container.removeChild(renderer.domElement)
    renderer.dispose()
  }
}
