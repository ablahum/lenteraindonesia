// Three.js 3D Scene Initialization for LSI
if (typeof THREE !== 'undefined') {
  function initLsi() {
    console.log("LSI initLsi called");
    const container = document.getElementById('lsi3dContainer');
    if (!container) return;

    if (container.querySelector('canvas')) return; // already initialized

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

    const mainGroup = new THREE.Group();
    scene.add(mainGroup);

    const gridHelper = new THREE.GridHelper(6, 6, 0x0ea5e9, 0x64748b);
    gridHelper.position.y = -1.2;
    mainGroup.add(gridHelper);

    // Surface
    const planeGeo = new THREE.PlaneGeometry(4.2, 4.2, 22, 22);
    planeGeo.rotateX(-Math.PI / 2);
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
    mainGroup.add(new THREE.Mesh(planeGeo, surfaceMat));

    // Scatter points
    const sphereGeo = new THREE.SphereGeometry(0.08, 12, 12);
    for (let i = 0; i < 30; i++) {
      const sx = (Math.random() - 0.5) * 3.6;
      const sz = (Math.random() - 0.5) * 3.6;
      const regY = Math.sin(sx * 0.8) * Math.cos(sz * 0.8) * 0.65 + (sx * 0.18) - 0.2;
      const sy = regY + (Math.random() - 0.5) * 0.65;
      const sMesh = new THREE.Mesh(sphereGeo, new THREE.MeshStandardMaterial({ color: 0x38bdf8 }));
      sMesh.position.set(sx, sy, sz);
      mainGroup.add(sMesh);
    }

    // Interaction
    let isDragging = false;
    let prevMouse = { x: 0, y: 0 };
    container.addEventListener('mousedown', (e) => { isDragging = true; prevMouse = { x: e.clientX, y: e.clientY }; });
    window.addEventListener('mouseup', () => { isDragging = false; });
    window.addEventListener('mousemove', (e) => {
      if (!isDragging) return;
      mainGroup.rotation.y += (e.clientX - prevMouse.x) * 0.008;
      mainGroup.rotation.x += (e.clientY - prevMouse.y) * 0.008;
      prevMouse = { x: e.clientX, y: e.clientY };
    });

    function animate() {
      requestAnimationFrame(animate);
      if (!isDragging) {
        mainGroup.rotation.y += 0.004;
      }
      renderer.render(scene, camera);
    }
    animate();
  }

  if (document.readyState === 'complete' || document.readyState === 'interactive') {
    initLsi();
  } else {
    window.addEventListener('DOMContentLoaded', initLsi);
  }
  
  // Also try immediate call
  setTimeout(initLsi, 100);
}
