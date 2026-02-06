/**
 * Product Viewer
 * Interactive 3D viewer with OrbitControls and Customization.
 */
import { createWatchModel } from './watch_model.js';

const canvas = document.querySelector('#product-canvas');
let renderer, scene, camera, controls, watch;

function init() {
    if (!canvas) return;

    // Scene
    scene = new THREE.Scene();

    // Camera
    camera = new THREE.PerspectiveCamera(45, canvas.clientWidth / canvas.clientHeight, 0.1, 100);
    camera.position.set(0, 0, 8);

    // Renderer
    renderer = new THREE.WebGLRenderer({
        canvas: canvas,
        alpha: true,
        antialias: true
    });
    renderer.setSize(canvas.clientWidth, canvas.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ReinhardToneMapping;
    renderer.toneMappingExposure = 2;

    // Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 1.5);
    dirLight.position.set(5, 5, 5);
    scene.add(dirLight);

    const backLight = new THREE.PointLight(0xD4AF37, 1);
    backLight.position.set(-5, 0, -5);
    scene.add(backLight);

    // Model
    watch = createWatchModel();
    // Default rotation for best view
    watch.rotation.x = 0;
    watch.rotation.y = -0.5;
    scene.add(watch);

    // Controls
    if (typeof THREE.OrbitControls !== 'undefined') {
        controls = new THREE.OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;
        controls.dampingFactor = 0.05;
        controls.enableZoom = true;
        controls.minDistance = 4;
        controls.maxDistance = 12;
    } else {
        console.warn('OrbitControls not loaded');
    }

    // Resize
    window.addEventListener('resize', onWindowResize);

    animate();
}

function onWindowResize() {
    if (!canvas) return;
    camera.aspect = canvas.clientWidth / canvas.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(canvas.clientWidth, canvas.clientHeight);
}

function animate() {
    requestAnimationFrame(animate);

    if (controls) controls.update();

    // Slow Idle Spin
    if (watch && (!controls || !controls.enableDamping)) {
        // Only if not controlled, but OrbitControls usually handles this.
        // We'll leave it static unless moved for "premium" feel (no auto spin on detail page usually)
    }

    renderer.render(scene, camera);
}

// Customization API
export function updateStrapMaterial(type) {
    if (!watch) return;

    const strap = watch.children.find(c => c.material && c.material.name === 'strapMat');
    // Note: In our model, we had two strap meshes (top/bottom). We need to find all or specific ones.
    // The createWatchModel didn't explicitly name them 'strap', but we can traverse.

    let color = 0x4a3c31; // leather
    let roughness = 0.8;
    let metalness = 0.0;

    if (type === 'silver') {
        color = 0xe0e0e0;
        roughness = 0.2;
        metalness = 0.9;
    } else if (type === 'black') {
        color = 0x111111;
        roughness = 0.4;
        metalness = 0.1;
    }

    watch.traverse((child) => {
        if (child.isMesh && child.material.name === 'strapMat') {
            // We use GSAP for smooth color transition
            gsap.to(child.material.color, {
                r: new THREE.Color(color).r,
                g: new THREE.Color(color).g,
                b: new THREE.Color(color).b,
                duration: 0.5
            });
            child.material.roughness = roughness;
            child.material.metalness = metalness;
            child.material.needsUpdate = true;
        }
    });
}

// Make globally available via window for inline onclicks if module export fails
window.updateStrapMaterial = updateStrapMaterial;

init();
