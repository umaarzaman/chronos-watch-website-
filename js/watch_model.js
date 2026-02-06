/**
 * Procedural 3D Watch Generator
 * Uses Three.js primitives to build a detailed watch.
 */

export function createWatchModel() {
    const watchGroup = new THREE.Group();

    // Materials
    const textureLoader = new THREE.TextureLoader();

    // We strive for high quality PBR materials
    const metalSilver = new THREE.MeshStandardMaterial({
        color: 0xeaeaea,
        metalness: 0.9,
        roughness: 0.2,
    });

    const metalGold = new THREE.MeshStandardMaterial({
        color: 0xD4AF37,
        metalness: 1.0,
        roughness: 0.15,
    });

    const obsidian = new THREE.MeshStandardMaterial({
        color: 0x111111,
        metalness: 0.1,
        roughness: 0.1,
    });

    const glass = new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        metalness: 0,
        roughness: 0,
        transmission: 0.9,
        transparent: true,
        thickness: 0.5,
    });

    const glowMaterial = new THREE.MeshBasicMaterial({
        color: 0x00ff00,
    });

    // --- 1. The Main Case ---
    const caseGeo = new THREE.CylinderGeometry(2.2, 2.2, 0.5, 64);
    const watchCase = new THREE.Mesh(caseGeo, metalGold);
    watchCase.rotation.x = Math.PI / 2;
    watchGroup.add(watchCase);

    // Bezel (Top ring)
    const bezelGeo = new THREE.TorusGeometry(2.2, 0.15, 16, 100);
    const bezel = new THREE.Mesh(bezelGeo, metalGold);
    watchGroup.add(bezel);

    // --- 2. The Dial (Face) ---
    const faceGeo = new THREE.CircleGeometry(2.1, 64);
    const face = new THREE.Mesh(faceGeo, obsidian);
    face.position.z = 0.26; // Slightly above case center
    watchGroup.add(face);

    // --- 3. Hour Markers ---
    for (let i = 0; i < 12; i++) {
        const markerGeo = new THREE.BoxGeometry(0.1, 0.4, 0.05);
        const marker = new THREE.Mesh(markerGeo, metalGold);

        const angle = (i / 12) * Math.PI * 2;
        const radius = 1.7;

        marker.position.set(
            Math.cos(angle) * radius,
            Math.sin(angle) * radius,
            0.28
        );
        marker.rotation.z = angle - Math.PI / 2;

        watchGroup.add(marker);
    }

    // --- 4. Hands ---
    // Center Pin
    const pinGeo = new THREE.CylinderGeometry(0.1, 0.1, 0.1, 32);
    const pin = new THREE.Mesh(pinGeo, metalGold);
    pin.rotation.x = Math.PI / 2;
    pin.position.z = 0.35;
    watchGroup.add(pin);

    // Hour Hand
    const hourHandGeo = new THREE.BoxGeometry(0.15, 1.2, 0.05);
    hourHandGeo.translate(0, 0.4, 0); // Pivot adjustment
    const hourHand = new THREE.Mesh(hourHandGeo, metalSilver);
    hourHand.position.z = 0.32;
    hourHand.rotation.z = -Math.PI / 6; // 10 o'clockish
    watchGroup.add(hourHand);

    // Minute Hand
    const minuteHandGeo = new THREE.BoxGeometry(0.1, 1.8, 0.05);
    minuteHandGeo.translate(0, 0.8, 0); // Pivot
    const minuteHand = new THREE.Mesh(minuteHandGeo, metalSilver);
    minuteHand.position.z = 0.33;
    minuteHand.rotation.z = Math.PI / 3; // 10 minutes approx
    watchGroup.add(minuteHand);

    // Second Hand
    const secondHandGeo = new THREE.BoxGeometry(0.04, 1.9, 0.02);
    secondHandGeo.translate(0, 0.5, 0);
    const secondHand = new THREE.Mesh(secondHandGeo, new THREE.MeshBasicMaterial({ color: 0xff0000 }));
    secondHand.position.z = 0.34;
    secondHand.name = "secondHand"; // For animation
    watchGroup.add(secondHand);

    // --- 5. Glass Cover ---
    const glassGeo = new THREE.CylinderGeometry(2.3, 2.3, 0.1, 64);
    const glassMesh = new THREE.Mesh(glassGeo, glass);
    glassMesh.rotation.x = Math.PI / 2;
    glassMesh.position.z = 0.4;
    watchGroup.add(glassMesh);

    // --- 6. Crown (Side button) ---
    const crownGeo = new THREE.CylinderGeometry(0.3, 0.3, 0.4, 32);
    const crown = new THREE.Mesh(crownGeo, metalGold);
    crown.rotation.z = Math.PI / 2;
    crown.position.set(2.4, 0, 0);
    watchGroup.add(crown);

    // --- 7. Lugs & Strap ---
    // Simple representation of lugs
    const lugGeo = new THREE.BoxGeometry(0.8, 1.2, 0.5);
    const topLugs = new THREE.Mesh(lugGeo, metalGold);
    topLugs.position.set(0, 2.5, -0.1);
    watchGroup.add(topLugs);

    const bottomLugs = topLugs.clone();
    bottomLugs.position.set(0, -2.5, -0.1);
    watchGroup.add(bottomLugs);

    // Straps (Curved approximation using Tube or sections)
    // For simplicity without curve complexity, use flat scaled boxes rotated
    const strapMat = new THREE.MeshStandardMaterial({
        color: 0x4a3c31,
        roughness: 0.8,
        name: 'strapMat'
    });

    const topStrapGeo = new THREE.BoxGeometry(1.8, 4, 0.2);
    const topStrap = new THREE.Mesh(topStrapGeo, strapMat);
    topStrap.position.set(0, 4.5, -0.3);
    topStrap.rotation.x = -0.2; // Curve down a bit
    watchGroup.add(topStrap);

    const bottomStrap = topStrap.clone();
    bottomStrap.position.set(0, -4.5, -0.3);
    bottomStrap.rotation.x = 0.2;
    watchGroup.add(bottomStrap);

    return watchGroup;
}
