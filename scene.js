import * as THREE from 'three';

export function initAntigravityScene() {
    const canvas = document.getElementById('antigravity-canvas');
    if (!canvas) return;

    // --- 1. Environment ---
    const renderer = new THREE.WebGLRenderer({
        canvas: canvas,
        antialias: true,
        alpha: false,
        premultipliedAlpha: false
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x000000, 1);

    const scene = new THREE.Scene();
    
    // PerspectiveCamera: 60mm equivalent FOV (~22 degrees for telephoto compression)
    const camera = new THREE.PerspectiveCamera(22, window.innerWidth / window.innerHeight, 0.1, 1000);
    const initialCameraZ = 50;
    camera.position.set(0, 0, initialCameraZ);

    const clock = new THREE.Clock();

    // Scroll interaction setup
    window.scrollProgress = 0;
    window.addEventListener('scroll', () => {
        const maxScroll = document.body.scrollHeight - window.innerHeight;
        window.scrollProgress = maxScroll > 0 ? window.scrollY / maxScroll : 0;
    });

    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });

    // --- 2. Central Wireframe Structure ---
    const centralGroup = new THREE.Group();
    scene.add(centralGroup);

    const wireframeMaterial = new THREE.LineBasicMaterial({
        color: 0xffffff,
        opacity: 0.10,
        transparent: true,
        depthWrite: false
    });

    // Outer icosahedron (radius ~5, detail 1)
    const icosaGeo = new THREE.IcosahedronGeometry(5, 1);
    const icosaLines = new THREE.LineSegments(new THREE.WireframeGeometry(icosaGeo), wireframeMaterial);
    centralGroup.add(icosaLines);

    // Inner dodecahedron (radius ~3.5)
    const dodecaGeo = new THREE.DodecahedronGeometry(3.5, 0);
    const dodecaLines = new THREE.LineSegments(new THREE.WireframeGeometry(dodecaGeo), wireframeMaterial);
    centralGroup.add(dodecaLines);

    // Innermost octahedron (radius ~2)
    const octaGeo = new THREE.OctahedronGeometry(2, 0);
    const octaLines = new THREE.LineSegments(new THREE.WireframeGeometry(octaGeo), wireframeMaterial);
    centralGroup.add(octaLines);

    // Box wireframe (3x3x3)
    const boxGeo = new THREE.BoxGeometry(3, 3, 3);
    const boxLines = new THREE.LineSegments(new THREE.WireframeGeometry(boxGeo), wireframeMaterial);
    centralGroup.add(boxLines);

    // Extract vertices for potential connection lines
    const allVertices = [];
    [icosaGeo, dodecaGeo, octaGeo, boxGeo].forEach(geo => {
        const posAttribute = geo.getAttribute('position');
        for (let i = 0; i < posAttribute.count; i++) {
            allVertices.push(new THREE.Vector3().fromBufferAttribute(posAttribute, i));
        }
    });

    // --- 3. Particle Field ---
    const particleCount = 4000; // 3000-5000 range
    const particleGeo = new THREE.BufferGeometry();
    
    const particlePositions = new Float32Array(particleCount * 3);
    const particleSizes = new Float32Array(particleCount);
    const particleWobbles = new Float32Array(particleCount * 2); // [amplitude, frequency]
    const particleSpeeds = new Float32Array(particleCount);

    const spread = 80;
    for (let i = 0; i < particleCount; i++) {
        // Density gradient: more particles spawned in lower Y region, thinning toward top
        // pow(random, 2) biases towards 0. 
        const yBias = Math.pow(Math.random(), 2);
        const y = (yBias * spread) - (spread / 2);
        
        particlePositions[i * 3] = (Math.random() - 0.5) * spread;
        particlePositions[i * 3 + 1] = y;
        particlePositions[i * 3 + 2] = (Math.random() - 0.5) * spread;

        // Depth-of-field simulation via size: 0.1 to 1.5
        particleSizes[i] = 0.1 + Math.random() * 1.4;

        // Speed varies: slower near center (0.01-0.03), faster at edges (0.05-0.15)
        const distFromCenter = Math.sqrt(
            Math.pow(particlePositions[i * 3], 2) + 
            Math.pow(particlePositions[i * 3 + 2], 2)
        );
        const edgeFactor = Math.min(1.0, distFromCenter / (spread / 2));
        particleSpeeds[i] = 0.01 + Math.random() * 0.02 + edgeFactor * 0.12; 

        // Horizontal sine-wave wobble: amplitude (0.5-2.0) and frequency
        particleWobbles[i * 2] = 0.5 + Math.random() * 1.5;     // amplitude
        particleWobbles[i * 2 + 1] = 0.5 + Math.random() * 2.0; // frequency
    }

    particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    particleGeo.setAttribute('size', new THREE.BufferAttribute(particleSizes, 1));
    particleGeo.setAttribute('wobble', new THREE.BufferAttribute(particleWobbles, 2));
    particleGeo.setAttribute('speed', new THREE.BufferAttribute(particleSpeeds, 1));

    const particleMaterial = new THREE.ShaderMaterial({
        uniforms: {
            time: { value: 0 },
            cameraPos: { value: camera.position }
        },
        vertexShader: `
            uniform float time;
            uniform vec3 cameraPos;
            
            attribute float size;
            attribute vec2 wobble;
            attribute float speed;
            
            varying float vOpacity;

            void main() {
                vec3 pos = position;
                
                // Horizontal sine-wave wobble
                pos.x += sin(time * wobble.y) * wobble.x;
                pos.z += cos(time * wobble.y) * wobble.x;
                
                vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
                gl_Position = projectionMatrix * mvPosition;
                
                // Depth-of-field simulation (size scales by distance)
                float dist = length(cameraPos - pos);
                gl_PointSize = size * (250.0 / dist);
                
                // Opacity varies by distance from camera: near=high, far=low (3-8%)
                // Distance map: 0->~0.15, 80->0.03
                vOpacity = mix(0.15, 0.03, min(dist / 80.0, 1.0));
            }
        `,
        fragmentShader: `
            varying float vOpacity;
            
            void main() {
                // Circular gaussian falloff
                vec2 center = gl_PointCoord - vec2(0.5);
                float dist = length(center);
                
                // Discard outside radius
                if (dist > 0.5) discard;
                
                // Gaussian falloff
                float strength = exp(-dist * dist * 16.0);
                gl_FragColor = vec4(1.0, 1.0, 1.0, strength * vOpacity);
            }
        `,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending
    });

    const particleSystem = new THREE.Points(particleGeo, particleMaterial);
    scene.add(particleSystem);

    // --- 4. Orbiting Platonic Solids ---
    const orbiters = [];
    const orbiterMaterial = new THREE.LineBasicMaterial({
        color: 0xffffff,
        opacity: 0.07,
        transparent: true,
        depthWrite: false
    });

    const createOrbiter = (geometry, orbitRadius, period, tiltX, tiltZ, updateFn) => {
        const mesh = new THREE.LineSegments(new THREE.WireframeGeometry(geometry), orbiterMaterial);
        scene.add(mesh);
        orbiters.push({ mesh, orbitRadius, period, tiltX, tiltZ, updateFn });
    };

    // Icosahedron: tumbling rotation
    createOrbiter(new THREE.IcosahedronGeometry(0.8, 0), 7.5, 20, 15 * Math.PI/180, 0, (mesh, t) => {
        mesh.rotation.x += 0.01;
        mesh.rotation.y += 0.015;
    });
    
    // Octahedron: slow spin
    createOrbiter(new THREE.OctahedronGeometry(0.7, 0), 10, 35, 45 * Math.PI/180, 0, (mesh, t) => {
        mesh.rotation.y += 0.005;
    });

    // Tetrahedron: fast precise rotation
    createOrbiter(new THREE.TetrahedronGeometry(0.6, 0), 4, 12, 0, 0, (mesh, t) => {
        mesh.rotation.x += 0.02;
        mesh.rotation.z += 0.02;
    });

    // Torus: gyroscopic precession
    createOrbiter(new THREE.TorusGeometry(0.6, 0.2, 8, 16), 12.5, 50, 80 * Math.PI/180, 0, (mesh, t) => {
        mesh.rotation.y += 0.01;
        mesh.rotation.z += 0.01;
    });

    // Cube: wobbling orbit, spinning on diagonal axis
    createOrbiter(new THREE.BoxGeometry(1, 1, 1), 6, 25, 0, 0, (mesh, t) => {
        mesh.rotation.x += 0.01;
        mesh.rotation.y += 0.01;
        mesh.rotation.z += 0.01;
        // Wobbling orbit drift applied in main update loop below
    });

    // --- 5. Connection Lines (Neural Network Web) ---
    const maxConnections = 60; // 40-60 lines
    const connectionLinesMat = new THREE.LineBasicMaterial({
        color: 0xffffff,
        opacity: 0.035,
        transparent: true,
        depthWrite: false
    });
    
    const connectionGeo = new THREE.BufferGeometry();
    const segmentsPerLine = 20; // Resolution of catenary curve
    const connectionPositions = new Float32Array(maxConnections * segmentsPerLine * 3);
    connectionGeo.setAttribute('position', new THREE.BufferAttribute(connectionPositions, 3));
    connectionGeo.setDrawRange(0, 0);
    const connectionSystem = new THREE.Line(connectionGeo, connectionLinesMat);
    scene.add(connectionSystem);

    let lastConnectionUpdate = 0;

    const updateConnections = () => {
        const points = [];
        
        // Include orbiter positions
        orbiters.forEach(o => points.push(o.mesh.position.clone()));
        
        // Include some central structure vertices
        centralGroup.updateMatrixWorld();
        for (let i = 0; i < 30; i++) {
            const v = allVertices[Math.floor(Math.random() * allVertices.length)].clone();
            v.applyMatrix4(centralGroup.matrixWorld);
            points.push(v);
        }

        // We could also pick random particles if we wanted, but performance-wise central and orbiters look cleaner
        
        const currentConnectionsCount = 40 + Math.floor(Math.random() * 20); // 40-60
        
        let posIndex = 0;
        for(let i=0; i<currentConnectionsCount; i++) {
            const p1 = points[Math.floor(Math.random() * points.length)];
            const p2 = points[Math.floor(Math.random() * points.length)];
            
            // Catenary curve (quadratic bezier with sag)
            const mid = p1.clone().lerp(p2, 0.5);
            mid.y -= p1.distanceTo(p2) * 0.15; // sag
            
            const curve = new THREE.QuadraticBezierCurve3(p1, mid, p2);
            const curvePoints = curve.getPoints(segmentsPerLine - 1);
            
            curvePoints.forEach(p => {
                connectionPositions[posIndex++] = p.x;
                connectionPositions[posIndex++] = p.y;
                connectionPositions[posIndex++] = p.z;
            });
        }
        
        connectionGeo.attributes.position.needsUpdate = true;
        connectionGeo.setDrawRange(0, currentConnectionsCount * segmentsPerLine);
    };
    updateConnections();

    // --- 6. Background Glow ---
    const createGlow = (radius, opacity) => {
        const canvas = document.createElement('canvas');
        canvas.width = 256;
        canvas.height = 256;
        const context = canvas.getContext('2d');
        
        const gradient = context.createRadialGradient(128, 128, 0, 128, 128, 128);
        gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
        gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
        
        context.fillStyle = gradient;
        context.fillRect(0, 0, 256, 256);
        
        const texture = new THREE.CanvasTexture(canvas);
        const material = new THREE.SpriteMaterial({
            map: texture,
            color: 0xffffff,
            transparent: true,
            opacity: opacity,
            blending: THREE.AdditiveBlending,
            depthWrite: false
        });
        const sprite = new THREE.Sprite(material);
        sprite.scale.set(radius * 2, radius * 2, 1);
        return { sprite, baseOpacity: opacity };
    };

    const mainGlow = createGlow(20, 0.015);
    mainGlow.sprite.position.set(0, 0, -10);
    scene.add(mainGlow.sprite);

    const glowSpots = [
        createGlow(12, 0.008),
        createGlow(15, 0.005)
    ];
    glowSpots[0].sprite.position.set(-15, 12, -8);
    glowSpots[1].sprite.position.set(18, -10, -5);
    glowSpots.forEach(g => scene.add(g.sprite));

    // --- 7. Post-processing (Film Grain) ---
    const noiseGeo = new THREE.PlaneGeometry(2, 2);
    const noiseMat = new THREE.ShaderMaterial({
        uniforms: {
            time: { value: 0 }
        },
        vertexShader: `
            void main() {
                gl_Position = vec4(position, 1.0);
            }
        `,
        fragmentShader: `
            uniform float time;
            float random(vec2 st) {
                return fract(sin(dot(st.xy, vec2(12.9898,78.233))) * 43758.5453123);
            }
            void main() {
                // ~0.3% opacity noise
                float noise = random(gl_FragCoord.xy / vec2(1000.0) + mod(time, 10.0));
                gl_FragColor = vec4(vec3(noise), 0.003); 
            }
        `,
        transparent: true,
        depthTest: false,
        depthWrite: false,
        blending: THREE.AdditiveBlending
    });
    const noiseScene = new THREE.Scene();
    const noiseCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const noiseQuad = new THREE.Mesh(noiseGeo, noiseMat);
    noiseScene.add(noiseQuad);

    // --- 8. Animation Loop ---
    let cameraZOffset = 0;
    
    const animate = () => {
        requestAnimationFrame(animate);
        
        const time = clock.getElapsedTime();

        // 1. Camera push in
        cameraZOffset += 0.005;
        if (cameraZOffset > 15) {
            // Smoothly ease back if it gets too close (simple modulo approach for demo)
            cameraZOffset = cameraZOffset % 15;
        }

        // 9. Scroll Interaction parallax
        // Scroll pulls camera back up to 25 units
        const parallaxDepth = window.scrollProgress * 25;
        camera.position.z = initialCameraZ - cameraZOffset + parallaxDepth;

        // 2. Central structure
        centralGroup.rotation.y = time * ((2 * Math.PI) / 30); // 1 rev per 30s
        centralGroup.rotation.x = Math.sin(time * 0.2) * (3 * Math.PI / 180); // 3-deg tilt oscillation

        // 3. Particle field
        particleMaterial.uniforms.time.value = time;
        particleMaterial.uniforms.cameraPos.value.copy(camera.position);
        
        const pPositions = particleGeo.attributes.position.array;
        const pSpeeds = particleGeo.attributes.speed.array;
        
        // Scroll interaction: speed decreases slightly
        const speedMult = Math.max(0.2, 1.0 - (window.scrollProgress * 0.6));
        
        for (let i = 0; i < particleCount; i++) {
            // Drift UPWARD
            pPositions[i * 3 + 1] += pSpeeds[i] * speedMult;
            
            // Wrap around
            if (pPositions[i * 3 + 1] > spread / 2) {
                pPositions[i * 3 + 1] = -spread / 2;
                pPositions[i * 3] = (Math.random() - 0.5) * spread;
                pPositions[i * 3 + 2] = (Math.random() - 0.5) * spread;
            }
        }
        particleGeo.attributes.position.needsUpdate = true;

        // 4. Orbiters
        orbiters.forEach((orbiter, index) => {
            const angle = (time / orbiter.period) * Math.PI * 2;
            let x = Math.cos(angle) * orbiter.orbitRadius;
            let z = Math.sin(angle) * orbiter.orbitRadius;
            let y = 0;

            // Apply tilts
            if (orbiter.tiltX !== 0) {
                const tempY = y * Math.cos(orbiter.tiltX) - z * Math.sin(orbiter.tiltX);
                const tempZ = y * Math.sin(orbiter.tiltX) + z * Math.cos(orbiter.tiltX);
                y = tempY;
                z = tempZ;
            }
            if (orbiter.tiltZ !== 0) {
                const tempX = x * Math.cos(orbiter.tiltZ) - y * Math.sin(orbiter.tiltZ);
                const tempY = x * Math.sin(orbiter.tiltZ) + y * Math.cos(orbiter.tiltZ);
                x = tempX;
                y = tempY;
            }

            // Specific adjustment for Cube (index 4) - wobbling orbit
            if (index === 4) {
                y += Math.sin(time * 1.5) * 2.0; 
            }

            orbiter.mesh.position.set(x, y, z);
            orbiter.updateFn(orbiter.mesh, time);
        });

        // 5. Connection Lines (semi-static updates)
        // Swap out a few lines periodically
        if (time - lastConnectionUpdate > 0.5) {
            updateConnections();
            lastConnectionUpdate = time;
        }

        // 6. Background Glow
        // Pulsing between 0.015 and 0.03 over 8-12 seconds
        const pulseCycle = (Math.sin(time * (Math.PI * 2 / 10)) + 1) / 2; // 0 to 1 over 10s
        mainGlow.sprite.material.opacity = 0.015 + (pulseCycle * 0.015);

        // 7. Post-processing noise
        noiseMat.uniforms.time.value = time;

        // Render main scene
        renderer.autoClear = true;
        renderer.render(scene, camera);
        
        // Render noise pass
        renderer.autoClear = false;
        renderer.render(noiseScene, noiseCamera);
    };

    animate();
}

// Auto-initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAntigravityScene);
} else {
    initAntigravityScene();
}
