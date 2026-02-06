/**
 * Hero Scene Manager
 * Handles the Three.js scene for the landing page hero section.
 */
import { createWatchModel } from './watch_model.js';

const canvas = document.querySelector('#hero-canvas');

// Scene Setup
const scene = new THREE.Scene();
scene.background = null; // Transparent

// Camera
const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.set(0, 0, 10);

// Renderer
const renderer = new THREE.WebGLRenderer({
    canvas: canvas,
    alpha: true,
    antialias: true
});
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.25;

// Lights
const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
scene.add(ambientLight);

const spotLight = new THREE.SpotLight(0xffffff, 2);
spotLight.position.set(10, 10, 10);
spotLight.castShadow = true;
scene.add(spotLight);

const pointLight = new THREE.PointLight(0xD4AF37, 2); // Gold tint
pointLight.position.set(-5, -5, 5);
scene.add(pointLight);

// Load Model
let watch;
try {
    watch = createWatchModel();
    scene.add(watch);

    // Initial Position
    watch.rotation.x = 0;
    watch.rotation.y = -0.5;
} catch (e) {
    console.error("Error creating watch model:", e);
}

// Interactive Parallax
let mouseX = 0;
let mouseY = 0;
let targetX = 0;
let targetY = 0;

const windowHalfX = window.innerWidth / 2;
const windowHalfY = window.innerHeight / 2;

document.addEventListener('mousemove', (event) => {
    mouseX = (event.clientX - windowHalfX);
    mouseY = (event.clientY - windowHalfY);
});

// Scroll Interaction
let scrollY = 0;
window.addEventListener('scroll', () => {
    scrollY = window.scrollY;
});

// Animation Loop
const clock = new THREE.Clock();

function animate() {
    requestAnimationFrame(animate);

    const elapsedTime = clock.getElapsedTime();

    if (watch) {
        // Continuous gentle float
        watch.position.y = Math.sin(elapsedTime * 0.5) * 0.2;

        // Mouse Parallax (Ease in)
        targetX = mouseX * 0.001;
        targetY = mouseY * 0.001;

        watch.rotation.y += 0.05 * (targetX - watch.rotation.y);
        watch.rotation.x += 0.05 * (targetY - watch.rotation.x);

        // Auto spin slightly if idle? specific effect?
        // Let's add a slow global spin
        watch.rotation.y += 0.002;

        // Scroll effect: Move away/rotate as we scroll down
        // watch.rotation.z = scrollY * 0.001;
        // watch.position.z = -scrollY * 0.01;

        // Animate Second Hand
        const secondHand = watch.getObjectByName('secondHand');
        if (secondHand) {
            // -6 degrees per second = -Math.PI / 30 radians
            // Smooth sweep: -elapsedTime * (Math.PI / 30) * speedFactor
            // Ticking: simpler step logic, but smooth is premium
            secondHand.rotation.z = -elapsedTime;
        }
    }

    renderer.render(scene, camera);
}

animate();

// Resize Handler
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});
