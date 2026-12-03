// Rotating asteroid in the hero section, drawn with three.js (https://threejs.org)

const asteroidCanvas = document.getElementById('asteroid');

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
camera.position.z = 5;

const renderer = new THREE.WebGLRenderer({ canvas: asteroidCanvas, alpha: true, antialias: true });
renderer.setPixelRatio(window.devicePixelRatio);

// lights: one "sun" from the upper left, plus a tiny bit of fill
const sun = new THREE.DirectionalLight(0xfff0e0, 1.25);
sun.position.set(-3, 3.5, 3);
scene.add(sun);
scene.add(new THREE.AmbientLight(0xffffff, 0.05));

// start with a ball made of triangles, then push the points in and out
const geometry = new THREE.IcosahedronGeometry(1, 7);
const points = geometry.attributes.position;

const craters = [
  { center: new THREE.Vector3(0.6, 0.5, 0.6).normalize(), size: 0.55, depth: 0.12 },
  { center: new THREE.Vector3(-0.7, 0.2, 0.7).normalize(), size: 0.4, depth: 0.09 },
  { center: new THREE.Vector3(0.1, -0.8, 0.6).normalize(), size: 0.5, depth: 0.1 },
  { center: new THREE.Vector3(-0.5, -0.4, -0.8).normalize(), size: 0.6, depth: 0.13 },
  { center: new THREE.Vector3(0.8, -0.1, -0.6).normalize(), size: 0.45, depth: 0.1 },
  { center: new THREE.Vector3(-0.2, 0.9, -0.4).normalize(), size: 0.5, depth: 0.11 }
];

for (let i = 0; i < points.count; i++) {
  const p = new THREE.Vector3().fromBufferAttribute(points, i).normalize();

  // lumps
  let r = 1;
  r += 0.13 * Math.sin(p.x * 1.9 + p.y * 1.1 + 1.0);
  r += 0.08 * Math.sin(p.y * 2.7 - p.z * 1.6 + 2.0);
  r += 0.05 * Math.sin(p.z * 3.9 + p.x * 2.4 + 4.0);
  r += 0.03 * Math.sin(p.x * 5.5 - p.y * 4.8 + 0.5);

  // craters
  for (const crater of craters) {
    const d = p.distanceTo(crater.center) / crater.size;
    if (d < 1) r -= crater.depth * (1 - d * d);
  }

  // stretched so it's potato shaped instead of round
  points.setXYZ(i, p.x * r * 1.22, p.y * r * 0.98, p.z * r * 0.9);
}
geometry.computeVertexNormals();

const material = new THREE.MeshStandardMaterial({
  color: 0xb3a199,
  roughness: 0.9,
  metalness: 0.1,
  flatShading: true
});
const asteroid = new THREE.Mesh(geometry, material);
asteroid.rotation.x = 0.38;
asteroid.rotation.z = 0.22;
scene.add(asteroid);

function resizeAsteroid() {
  renderer.setSize(asteroidCanvas.clientWidth, asteroidCanvas.clientWidth, false);
}
window.addEventListener('resize', resizeAsteroid);
resizeAsteroid();

// drag the asteroid with the mouse (or a finger) to spin it
let dragging = false;
let lastX = 0;
let lastY = 0;

asteroidCanvas.addEventListener('pointerdown', function (event) {
  dragging = true;
  lastX = event.clientX;
  lastY = event.clientY;
  asteroidCanvas.setPointerCapture(event.pointerId);
});

asteroidCanvas.addEventListener('pointermove', function (event) {
  if (!dragging) return;
  asteroid.rotation.y += (event.clientX - lastX) * 0.01;
  asteroid.rotation.x += (event.clientY - lastY) * 0.01;
  lastX = event.clientX;
  lastY = event.clientY;
});

asteroidCanvas.addEventListener('pointerup', function () { dragging = false; });
asteroidCanvas.addEventListener('pointercancel', function () { dragging = false; });

function animate() {
  // keeps slowly turning on its own unless someone is holding it
  if (!dragging) asteroid.rotation.y += 0.0037;
  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}
animate();
