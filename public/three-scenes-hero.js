// Three.js 3D Scene Initializations for Lentera Indonesia
// This runs as a module after DOM is ready

// Hero 3D Scene: Inti Lentera dengan 3 satelit orbit layanan
function initHeroScene() {
  const container = document.getElementById('threeCanvasContainer');
  if (!container || typeof THREE === 'undefined') return;

  // Use fallback dimensions immediately
  const width = container.clientWidth || window.innerWidth;
  const height = container.clientHeight || window.innerHeight;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(55, width / height, 0.1, 1000);
  camera.position.set(0, 0, 18);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  container.appendChild(renderer.domElement);

  // Pencahayaan
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.95);
  scene.add(ambientLight);
  const pointLight = new THREE.PointLight(0xd5a72c, 3, 50);
  pointLight.position.set(5, 5, 10);
  scene.add(pointLight);

  const rootGroup = new THREE.Group();
  scene.add(rootGroup);

  // Inti emas utama
  const coreGeometry = new THREE.IcosahedronGeometry(2.8, 1);
  const coreMaterial = new THREE.MeshStandardMaterial({
    color: 0xd5a72c,
    roughness: 0.25,
    metalness: 0.8,
    wireframe: false
  });
  const coreMesh = new THREE.Mesh(coreGeometry, coreMaterial);
  rootGroup.add(coreMesh);

  const coreWireGeo = new THREE.IcosahedronGeometry(2.9, 1);
  const coreWireMat = new THREE.MeshBasicMaterial({ color: 0xffe680, wireframe: true, transparent: true, opacity: 0.35 });
  const coreWire = new THREE.Mesh(coreWireGeo, coreWireMat);
  rootGroup.add(coreWire);

  // Satelit 3 Pilar: LSI (Biru Langit), LRA (Emas), LLC (Hijau Zamrud)
  const satellites = [
    { color: 0x0ea5e9, radius: 6.2, speed: 0.012, size: 0.75, name: 'lsi', angle: 0 },
    { color: 0xd5a72c, radius: 8.5, speed: 0.008, size: 0.85, name: 'lra', angle: (Math.PI * 2) / 3 },
    { color: 0x10b981, radius: 10.8, speed: 0.006, size: 0.8, name: 'llc', angle: (Math.PI * 4) / 3 }
  ];

  const satGroup = new THREE.Group();
  rootGroup.add(satGroup);

  satellites.forEach(sat => {
    const ringGeo = new THREE.RingGeometry(sat.radius - 0.03, sat.radius + 0.03, 64);
    const ringMat = new THREE.MeshBasicMaterial({ color: sat.color, side: THREE.DoubleSide, transparent: true, opacity: 0.25 });
    const orbitRing = new THREE.Mesh(ringGeo, ringMat);
    orbitRing.rotation.x = Math.PI / 2.3;
    satGroup.add(orbitRing);

    const nodeGeo = new THREE.DodecahedronGeometry(sat.size, 0);
    const nodeMat = new THREE.MeshStandardMaterial({
      color: sat.color,
      roughness: 0.2,
      metalness: 0.7,
      emissive: sat.color,
      emissiveIntensity: 0.3
    });
    const node = new THREE.Mesh(nodeGeo, nodeMat);
    satGroup.add(node);
    sat.node = node;
  });

  // Partikel latar belakang menyerupai taburan bintang
  const particleCount = 200;
  const particleGeo = new THREE.BufferGeometry();
  const positions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount * 3; i += 3) {
    positions[i] = (Math.random() - 0.5) * 55;
    positions[i + 1] = (Math.random() - 0.5) * 35;
    positions[i + 2] = (Math.random() - 0.5) * 30 - 5;
  }
  particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const particleMat = new THREE.PointsMaterial({ color: 0xd5a72c, size: 0.12, transparent: true, opacity: 0.5 });
  const particleSystem = new THREE.Points(particleGeo, particleMat);
  scene.add(particleSystem);

  // Interaksi geser mouse dan layar sentuh
  let isDragging = false;
  let previousMousePos = { x: 0, y: 0 };
  container.addEventListener('mousedown', (e) => { isDragging = true; previousMousePos = { x: e.clientX, y: e.clientY }; });
  window.addEventListener('mouseup', () => { isDragging = false; });
  window.addEventListener('mousemove', (e) => {
    if (!isDragging) return;
    const deltaX = e.clientX - previousMousePos.x;
    const deltaY = e.clientY - previousMousePos.y;
    rootGroup.rotation.y += deltaX * 0.005;
    rootGroup.rotation.x += deltaY * 0.005;
    previousMousePos = { x: e.clientX, y: e.clientY };
  });

  container.addEventListener('touchstart', (e) => {
    if (e.touches.length === 1) {
      isDragging = true;
      previousMousePos = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    }
  }, { passive: true });
  window.addEventListener('touchend', () => { isDragging = false; });
  window.addEventListener('touchmove', (e) => {
    if (!isDragging || e.touches.length !== 1) return;
    const deltaX = e.touches[0].clientX - previousMousePos.x;
    const deltaY = e.touches[0].clientY - previousMousePos.y;
    rootGroup.rotation.y += deltaX * 0.005;
    rootGroup.rotation.x += deltaY * 0.005;
    previousMousePos = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  }, { passive: true });

  let isHeroVisible = true;
  const heroObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => isHeroVisible = entry.isIntersecting);
  }, { threshold: 0.05 });
  heroObserver.observe(container);

  function animateHero() {
    requestAnimationFrame(animateHero);
    if (!isHeroVisible) return;

    if (!isDragging) {
      rootGroup.rotation.y += 0.003;
      rootGroup.rotation.x = Math.sin(Date.now() * 0.0004) * 0.1;
    }

    coreMesh.rotation.y += 0.008;
    coreWire.rotation.y -= 0.005;

    satellites.forEach(sat => {
      sat.angle += sat.speed;
      sat.node.position.x = Math.cos(sat.angle) * sat.radius;
      sat.node.position.y = Math.sin(sat.angle) * (sat.radius * 0.42);
      sat.node.position.z = Math.sin(sat.angle) * (sat.radius * 0.9);
      sat.node.rotation.x += 0.015;
      sat.node.rotation.y += 0.02;
    });

    particleSystem.rotation.y += 0.0004;
    renderer.render(scene, camera);
  }
  animateHero();

  window.addEventListener('resize', () => {
    if (!container) return;
    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  });
}

// LSI 3D Scene: Laboratorium Analisis Data, Regresi & SEM 3D
function initLsi3dScene() {
  const container = document.getElementById('lsi3dContainer');
  if (!container || typeof THREE === 'undefined') return;

  // Use fallback dimensions immediately
  const width = container.clientWidth || 400;
  const height = container.clientHeight || 320;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
  camera.position.set(5.5, 4.8, 7.8);
  camera.lookAt(0, 0.3, 0);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  container.appendChild(renderer.domElement);

  const ambientLight = new THREE.AmbientLight(0xffffff, 0.95);
  scene.add(ambientLight);
  const cyanLight = new THREE.PointLight(0x0ea5e9, 3.5, 25);
  cyanLight.position.set(4, 6, 5);
  scene.add(cyanLight);
  const fillLight = new THREE.PointLight(0x38bdf8, 2, 20);
  fillLight.position.set(-4, -2, 4);
  scene.add(fillLight);

  const mainGroup = new THREE.Group();
  scene.add(mainGroup);

  // 1. Kisi bidang dasar dan sumbu koordinat kartesius X, Y, Z
  const gridHelper = new THREE.GridHelper(6, 6, 0x0ea5e9, 0x64748b);
  gridHelper.position.y = -1.2;
  mainGroup.add(gridHelper);

  // Sumbu X, Y, Z dengan warna khas
  const createAxis = (start, end, colorHex) => {
    const mat = new THREE.LineBasicMaterial({ color: colorHex, linewidth: 2 });
    const pts = [start, end];
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    return new THREE.Line(geo, mat);
  };
  mainGroup.add(createAxis(new THREE.Vector3(-3, -1.2, -3), new THREE.Vector3(3.5, -1.2, -3), 0x0ea5e9));
  mainGroup.add(createAxis(new THREE.Vector3(-3, -1.2, -3), new THREE.Vector3(-3, 2.5, -3), 0x10b981));
  mainGroup.add(createAxis(new THREE.Vector3(-3, -1.2, -3), new THREE.Vector3(-3, -1.2, 3.5), 0xf59e0b));

  // 2. Permukaan regresi matematis 3D yang melengkung
  const surfaceWidth = 4.2;
  const surfaceHeight = 4.2;
  const segments = 22;
  const planeGeo = new THREE.PlaneGeometry(surfaceWidth, surfaceHeight, segments, segments);
  planeGeo.rotateX(-Math.PI / 2);

  // Mengatur elevasi tinggi setiap titik berdasarkan formula regresi non-linier
  const pos = planeGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const y = Math.sin(x * 0.8) * Math.cos(z * 0.8) * 0.65 + (x * 0.18) - 0.2;
    pos.setY(i, y);
  }
  planeGeo.computeVertexNormals();

  const surfaceMat = new THREE.MeshStandardMaterial({
    color: 0x0284c7,
    roughness: 0.25,
    metalness: 0.35,
    transparent: true,
    opacity: 0.55,
    side: THREE.DoubleSide
  });
  const surfaceMesh = new THREE.Mesh(planeGeo, surfaceMat);
  mainGroup.add(surfaceMesh);

  const wireMat = new THREE.MeshBasicMaterial({ color: 0x7dd3fc, wireframe: true, transparent: true, opacity: 0.35 });
  const surfaceWire = new THREE.Mesh(planeGeo, wireMat);
  mainGroup.add(surfaceWire);

  // 3. Titik sebar sampel data empiris dengan garis residual
  const scatterPoints = [];
  const residualLinesGroup = new THREE.Group();
  mainGroup.add(residualLinesGroup);

  const sphereGeo = new THREE.SphereGeometry(0.08, 12, 12);
  for (let i = 0; i < 30; i++) {
    const sx = (Math.random() - 0.5) * 3.6;
    const sz = (Math.random() - 0.5) * 3.6;
    const regY = Math.sin(sx * 0.8) * Math.cos(sz * 0.8) * 0.65 + (sx * 0.18) - 0.2;
    const residual = (Math.random() - 0.5) * 0.65;
    const sy = regY + residual;

    const sMat = new THREE.MeshStandardMaterial({
      color: Math.abs(residual) < 0.2 ? 0x38bdf8 : 0x0ea5e9,
      emissive: 0x0284c7,
      emissiveIntensity: 0.4
    });
    const sMesh = new THREE.Mesh(sphereGeo, sMat);
    sMesh.position.set(sx, sy, sz);
    mainGroup.add(sMesh);
    scatterPoints.push({ mesh: sMesh, basePos: { x: sx, y: sy, z: sz }, offset: Math.random() * Math.PI });

    // Garis residual galat statistik untuk beberapa observasi
    if (i % 3 === 0) {
      const lineGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(sx, regY, sz),
        new THREE.Vector3(sx, sy, sz)
      ]);
      const lineMat = new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.5 });
      const resLine = new THREE.Line(lineGeo, lineMat);
      residualLinesGroup.add(resLine);
    }
  }

  // 4. Baris diagram kolom distribusi statistik
  const barsGroup = new THREE.Group();
  barsGroup.position.set(-1.8, -1.2, 1.8);
  const barGeo = new THREE.BoxGeometry(0.24, 1, 0.24);
  barGeo.translate(0, 0.5, 0);
  const bars = [];
  for (let bx = 0; bx < 3; bx++) {
    for (let bz = 0; bz < 3; bz++) {
      const bMat = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, metalness: 0.5, roughness: 0.3 });
      const bMesh = new THREE.Mesh(barGeo, bMat);
      bMesh.position.set(bx * 0.4, 0, bz * 0.4);
      barsGroup.add(bMesh);
      bars.push({ mesh: bMesh, phase: bx * 0.8 + bz * 0.5 });
    }
  }
  mainGroup.add(barsGroup);

  // 5. Cincin model jalur konstruk SEM
  const semOrbitGeo = new THREE.TorusGeometry(3.3, 0.025, 12, 64);
  const semOrbitMat = new THREE.MeshBasicMaterial({ color: 0x0ea5e9, transparent: true, opacity: 0.4 });
  const semOrbit = new THREE.Mesh(semOrbitGeo, semOrbitMat);
  semOrbit.rotation.x = Math.PI / 2.5;
  mainGroup.add(semOrbit);

  // Interaksi rotasi mouse dan sentuhan
  let isDragging = false;
  let prevMouse = { x: 0, y: 0 };
  container.addEventListener('mousedown', (e) => { isDragging = true; prevMouse = { x: e.clientX, y: e.clientY }; });
  window.addEventListener('mouseup', () => { isDragging = false; });
  window.addEventListener('mousemove', (e) => {
    if (!isDragging) return;
    const dx = e.clientX - prevMouse.x;
    const dy = e.clientY - prevMouse.y;
    mainGroup.rotation.y += dx * 0.008;
    mainGroup.rotation.x += dy * 0.008;
    prevMouse = { x: e.clientX, y: e.clientY };
  });

  container.addEventListener('touchstart', (e) => {
    if (e.touches.length === 1) {
      isDragging = true;
      prevMouse = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    }
  }, { passive: true });
  window.addEventListener('touchend', () => { isDragging = false; });
  window.addEventListener('touchmove', (e) => {
    if (!isDragging || e.touches.length !== 1) return;
    const dx = e.touches[0].clientX - prevMouse.x;
    const dy = e.touches[0].clientY - prevMouse.y;
    mainGroup.rotation.y += dx * 0.008;
    mainGroup.rotation.x += dy * 0.008;
    prevMouse = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  }, { passive: true });

  let isLsiVisible = false;
  const lsiObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => isLsiVisible = entry.isIntersecting);
  }, { threshold: 0.1 });
  lsiObserver.observe(container);

  let clock = 0;
  function animateLsi() {
    requestAnimationFrame(animateLsi);
    if (!isLsiVisible) return;
    clock += 0.025;

    if (!isDragging) {
      mainGroup.rotation.y += 0.004;
    }

    // Animasi berdenyut halus pada kolom frekuensi
    bars.forEach(b => {
      const height = Math.sin(clock + b.phase) * 0.4 + 0.8;
      b.mesh.scale.y = Math.max(0.15, height);
    });

    // Osilasi lembut pada titik sebar
    scatterPoints.forEach((sp, idx) => {
      sp.mesh.position.y = sp.basePos.y + Math.sin(clock + sp.offset) * 0.04;
    });

    semOrbit.rotation.z += 0.006;
    renderer.render(scene, camera);
  }
  animateLsi();

  window.addEventListener('resize', () => {
    if (!container) return;
    const w = container.clientWidth || 400;
    const h = container.clientHeight || 320;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  });
}

// Initialize scenes when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    initHeroScene();
    initLsi3dScene();
  });
} else {
  initHeroScene();
  initLsi3dScene();
}