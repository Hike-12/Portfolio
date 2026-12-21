"use client";
import React, { useEffect, useLayoutEffect, useRef } from 'react';
import { useTheme } from './ThemeContext';
import { useEasterEggs } from './EasterEggContext';

// Track Shift key for Gravity Inversion (White Hole)
let isShiftDown = false;
if (typeof window !== 'undefined') {
  window.addEventListener('keydown', (e) => { if (e.key === 'Shift') isShiftDown = true; });
  window.addEventListener('keyup', (e) => { if (e.key === 'Shift') isShiftDown = false; });
}

const ThreeBackground = () => {
  const { darkMode, isMounted } = useTheme();
  const { unlockEgg, unlockedEggs } = useEasterEggs();
  const threeCanvasRef = useRef(null);

  // Track dark mode across renders without triggering useEffect cleanup for animations
  const darkModeRef = useRef(darkMode);
  useLayoutEffect(() => {
    darkModeRef.current = darkMode;
  }, [darkMode]);

  const unlockEggRef = useRef(unlockEgg);
  useLayoutEffect(() => {
    unlockEggRef.current = unlockEgg;
  }, [unlockEgg]);

  const updateThreeColorsRef = useRef(null);

  // Trigger color changes smoothly without rebuilding WebGL Context
  useLayoutEffect(() => {
    if (updateThreeColorsRef.current) {
      updateThreeColorsRef.current(darkMode);
    }
  }, [darkMode]);

  // Initialize Three.js scene
  useEffect(() => {
    if (!isMounted || !threeCanvasRef.current || typeof window === 'undefined') return;

    // Respect prefers-reduced-motion
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    let animationId;
    let scene, camera, renderer, particlesMesh, particlesGeometry, particlesMaterial, starTexture;
    let lineMaterial, lineGeometry, lineMesh;
    let coronaTexture, coronaMaterial;
    let raycaster, mousePlane, mouseTarget;

    let mouseX = 0;
    let mouseY = 0;
    let isMouseDown = false;
    let holdTimer = 0;
    
    // Shockwave tracking
    let lastMouseWorldTarget;
    let shockwaveStrength = 0;
    let shockwaveOrigin;
    let shockwaveDir;

    // Stillness tracking for the eclipse
    let prevMouseX = 0;
    let prevMouseY = 0;
    let hasMouseMoved = false;
    let stillnessStartTime = null;

    const handleMouseMove = (event) => {
      mouseX = (event.clientX / window.innerWidth) * 2 - 1;
      mouseY = -(event.clientY / window.innerHeight) * 2 + 1;
      hasMouseMoved = true;
    };

    const handleTouchMove = (event) => {
      if (event.touches && event.touches.length > 0) {
        mouseX = (event.touches[0].clientX / window.innerWidth) * 2 - 1;
        mouseY = -(event.touches[0].clientY / window.innerHeight) * 2 + 1;
      }
    };

    const handleMouseDown = () => { 
      isMouseDown = true;
      holdTimer = 0;
    };
    const handleMouseUp = () => { 
      isMouseDown = false;
    };

    const handleResize = () => {
      if (camera && renderer) {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mouseup', handleMouseUp);
    window.addEventListener('touchstart', handleTouchMove, { passive: true });
    window.addEventListener('touchstart', handleMouseDown, { passive: true });
    window.addEventListener('touchend', handleMouseUp);
    window.addEventListener('resize', handleResize);

    import('three').then((THREE) => {
      try {
        scene = new THREE.Scene();
        camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
        renderer = new THREE.WebGLRenderer({
          canvas: threeCanvasRef.current,
          alpha: true,
          antialias: true,
          precision: 'highp',
          preserveDrawingBuffer: true
        });

        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

        particlesGeometry = new THREE.BufferGeometry();
        const particlesCount = 12000;
        const posArray = new Float32Array(particlesCount * 3);
        const originalPosArray = new Float32Array(particlesCount * 3);
        const velocities = new Float32Array(particlesCount * 3);
        const colors = new Float32Array(particlesCount * 3);

        for (let i = 0; i < particlesCount * 3; i += 3) {
          const x = (Math.random() - 0.5) * 10;
          const y = (Math.random() - 0.5) * 10;
          const z = (Math.random() - 0.5) * 10;
          
          posArray[i] = x;
          posArray[i + 1] = y;
          posArray[i + 2] = z;
          
          originalPosArray[i] = x;
          originalPosArray[i + 1] = y;
          originalPosArray[i + 2] = z;
        }

        particlesGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
        particlesGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

        let constellationOpacity = 0;
        let constellationVisibility = 1;
        updateThreeColorsRef.current = (isDark) => {
          const colorOptions = isDark ?
            ['#D4C9BE', '#789DBC', '#564256'] :
            ['#123458', '#789DBC', '#D4C9BE'];

          for (let i = 0; i < particlesCount * 3; i += 3) {
            const color = new THREE.Color(colorOptions[Math.floor(Math.random() * colorOptions.length)]);
            colors[i] = color.r;
            colors[i + 1] = color.g;
            colors[i + 2] = color.b;
          }
          if (particlesGeometry && particlesGeometry.attributes.color) {
            particlesGeometry.attributes.color.needsUpdate = true;
          }
          if (lineMaterial) {
            lineMaterial.color.set(isDark ? '#d4c9be' : '#123458');
            constellationOpacity = (isDark ? 0.095 : 0.06) * renderer.getPixelRatio();
            lineMaterial.opacity = constellationOpacity * constellationVisibility;
          }
          coronaMaterial?.color.set(isDark ? '#D8CFC4' : '#718296');
          if (renderer && scene && camera) {
            renderer.render(scene, camera);
          }
        };

        const starCanvas = document.createElement('canvas');
        starCanvas.width = starCanvas.height = 64;
        const starContext = starCanvas.getContext('2d');
        const glow = starContext.createRadialGradient(32, 32, 0, 32, 32, 32);
        glow.addColorStop(0, 'white');
        glow.addColorStop(0.35, 'rgba(255, 255, 255, 0.8)');
        glow.addColorStop(0.7, 'rgba(255, 255, 255, 0.22)');
        glow.addColorStop(1, 'rgba(255, 255, 255, 0)');
        starContext.fillStyle = glow;
        starContext.fillRect(0, 0, 64, 64);
        starTexture = new THREE.CanvasTexture(starCanvas);

        particlesMaterial = new THREE.PointsMaterial({
          size: 0.026,
          map: starTexture,
          vertexColors: true,
          transparent: true,
          depthWrite: false,
          opacity: 0.95,
          sizeAttenuation: true
        });

        particlesMesh = new THREE.Points(particlesGeometry, particlesMaterial);
        scene.add(particlesMesh);

        // Constellation lines setup
        lineMaterial = new THREE.LineBasicMaterial({
          color: 0xffffff,
          transparent: true,
          opacity: 0,
          depthWrite: false
        });
        lineGeometry = new THREE.BufferGeometry();
        const maxLines = 1500;
        const linePositions = new Float32Array(maxLines * 6);
        lineGeometry.setAttribute('position', new THREE.BufferAttribute(linePositions, 3));
        lineGeometry.setDrawRange(0, 0);
        lineMesh = new THREE.LineSegments(lineGeometry, lineMaterial);
        particlesMesh.add(lineMesh); // Share local space with particles

        // One camera-facing sprite keeps the glow circular and uses the existing render pass.
        const coronaCanvas = document.createElement('canvas');
        coronaCanvas.width = coronaCanvas.height = 128;
        const coronaContext = coronaCanvas.getContext('2d');
        const coronaGlow = coronaContext.createRadialGradient(64, 64, 0, 64, 64, 64);
        coronaGlow.addColorStop(0.44, 'rgba(255, 255, 255, 0)');
        coronaGlow.addColorStop(0.55, 'rgba(255, 255, 255, 0.12)');
        coronaGlow.addColorStop(0.64, 'rgba(255, 255, 255, 0.86)');
        coronaGlow.addColorStop(0.69, 'rgba(255, 255, 255, 0.24)');
        coronaGlow.addColorStop(0.98, 'rgba(255, 255, 255, 0)');
        coronaContext.fillStyle = coronaGlow;
        coronaContext.fillRect(0, 0, 128, 128);

        const shimmer = coronaContext.createConicGradient(0, 64, 64);
        shimmer.addColorStop(0, 'rgba(255, 255, 255, 0.65)');
        shimmer.addColorStop(0.23, '#fff');
        shimmer.addColorStop(0.52, 'rgba(255, 255, 255, 0.76)');
        shimmer.addColorStop(0.75, '#fff');
        shimmer.addColorStop(1, 'rgba(255, 255, 255, 0.65)');
        coronaContext.globalCompositeOperation = 'destination-in';
        coronaContext.fillStyle = shimmer;
        coronaContext.fillRect(0, 0, 128, 128);

        coronaTexture = new THREE.CanvasTexture(coronaCanvas);
        coronaMaterial = new THREE.SpriteMaterial({
          map: coronaTexture,
          transparent: true,
          depthWrite: false,
          depthTest: false,
          opacity: 0,
        });
        const corona = new THREE.Sprite(coronaMaterial);
        corona.visible = false;
        scene.add(corona);

        raycaster = new THREE.Raycaster();
        mousePlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
        mouseTarget = new THREE.Vector3();
        const constellationCenter = new THREE.Vector3();
        const localConstellationCenter = new THREE.Vector3();
        let hasConstellationCenter = false;
        let lastFrameTime = null;
        
        lastMouseWorldTarget = new THREE.Vector3();
        shockwaveOrigin = new THREE.Vector3();
        shockwaveDir = new THREE.Vector3();
        
        // Apply initial colors
        updateThreeColorsRef.current(darkModeRef.current);

        camera.position.z = 4;

        let lastScrollY = window.scrollY;
        let scrollMomentum = 0;
        let eclipseStartedAt = null;
        let eclipseReleasedAt = null;
        let releaseStrength = 0;
        let releaseDuration = 950;
        const coronaRotationInverse = new THREE.Matrix3();
        const coronaForce = new THREE.Vector3();
        const coronaLocalCenter = new THREE.Vector3();

        const animate = (now = performance.now()) => {
          animationId = requestAnimationFrame(animate);

          if (particlesMesh) {
            const frameDelta = lastFrameTime === null ? 0 : Math.max(0, Math.min(now - lastFrameTime, 50));
            lastFrameTime = now;
            const currentScrollY = window.scrollY;
            const deltaY = Math.abs(currentScrollY - lastScrollY);
            lastScrollY = currentScrollY;

            // Flywheel momentum: absorb chunky scroll ticks and smoothly decay
            scrollMomentum += deltaY;
            scrollMomentum *= 0.92; // 0.92 gives a buttery smooth slow-down

            // Base speed is 0.0005. Cap max bonus speed at 0.005 (10x speed)
            const rotationSpeed = 0.0005 + Math.min(scrollMomentum * 0.00004, 0.005);

            particlesMesh.rotation.x += rotationSpeed;
            particlesMesh.rotation.y += rotationSpeed * 1.5;

            const mouseEffect = 0.0003;
            particlesMesh.rotation.x += mouseY * mouseEffect;
            particlesMesh.rotation.y += mouseX * mouseEffect;

            // Target the cursor on the camera plane.
            const mouseVec = new THREE.Vector2(mouseX, mouseY);
            raycaster.setFromCamera(mouseVec, camera);
            raycaster.ray.intersectPlane(mousePlane, mouseTarget);
            
            // Screen space stillness tracking
            const screenDeltaX = mouseX - prevMouseX;
            const screenDeltaY = mouseY - prevMouseY;
            const screenSpeedSq = screenDeltaX * screenDeltaX + screenDeltaY * screenDeltaY;
            prevMouseX = mouseX;
            prevMouseY = mouseY;

            const isIntroActive = Boolean(document.querySelector('[role="status"]'));
            const isMouseMotionless = hasMouseMoved && !isIntroActive && screenSpeedSq < 0.00002 && !isMouseDown;

            const isTyping = document.activeElement?.matches('input, textarea');
            const hoveredElement = (isMouseMotionless || eclipseStartedAt !== null) && !isTyping
              ? document.elementFromPoint(
                (mouseX + 1) * window.innerWidth / 2,
                (1 - mouseY) * window.innerHeight / 2
              )
              : null;

            const isOverControl = hoveredElement?.closest('form, input, textarea, button, a');
            if (isMouseMotionless && hoveredElement && !isOverControl) {
              stillnessStartTime ??= now;
            } else {
              stillnessStartTime = null;
            }

            const isStaticEclipse = stillnessStartTime !== null && now - stillnessStartTime >= 5000;
            if (isStaticEclipse) {
              if (eclipseStartedAt === null) {
                eclipseStartedAt = now;
                eclipseReleasedAt = null;
              }
              corona.position.copy(mouseTarget);
            } else if (eclipseStartedAt !== null) {
              releaseStrength = Math.min((now - eclipseStartedAt) / 700, 1);
              releaseDuration = isTyping || isOverControl ? 260 : 950;
              eclipseReleasedAt = now;
              eclipseStartedAt = null;
            }

            const coronaRamp = isStaticEclipse ? Math.min((now - eclipseStartedAt) / 700, 1) : 0;
            const releaseFade = eclipseReleasedAt === null
              ? 0
              : releaseStrength * Math.max(0, 1 - (now - eclipseReleasedAt) / releaseDuration) ** 2;
            const isDark = darkModeRef.current;
            const coronaStrength = coronaRamp * (isDark ? 0.85 : 0.65);
            const pulse = Math.sin(now / 950);
            const ringRadius = 1.35 + 0.025 * pulse;
            const outerRadius = ringRadius + 0.9;
            const outerRadiusSq = outerRadius * outerRadius;
            const coronaDepth = 1.8;
            const coronaBounds = Math.hypot(outerRadius, coronaDepth);
            const coronaVisibility = coronaRamp + releaseFade;
            corona.visible = coronaVisibility > 0;
            if (corona.visible) {
              const expansion = isStaticEclipse ? 0 : 0.08 * (releaseStrength - releaseFade);
              corona.scale.setScalar((ringRadius + expansion) * 2 / 0.64);
              coronaMaterial.opacity = coronaVisibility * (isDark ? 0.68 : 0.27) * (1 + pulse * 0.08);
              coronaMaterial.rotation = now * 0.00012;
            }

            if (hasMouseMoved) {
              if (hasConstellationCenter) {
                // Keep the line cluster drifting behind the cursor without slowing the star effects.
                const followTime = isDark ? 180 : 280;
                constellationCenter.lerp(mouseTarget, 1 - Math.exp(-frameDelta / followTime));
              } else {
                constellationCenter.copy(mouseTarget);
                hasConstellationCenter = true;
              }
            }

            particlesMesh.worldToLocal(mouseTarget);
            const world = particlesMesh.matrixWorld.elements;
            if (corona.visible) {
              coronaRotationInverse.setFromMatrix4(particlesMesh.matrixWorld).transpose();
              coronaLocalCenter.copy(corona.position).applyMatrix3(coronaRotationInverse);
            }

            // Compute mouse velocity for the Kinetic Flare
            const mdx = mouseTarget.x - lastMouseWorldTarget.x;
            const mdy = mouseTarget.y - lastMouseWorldTarget.y;
            const mdz = mouseTarget.z - lastMouseWorldTarget.z;
            const mouseSpeedSq = mdx*mdx + mdy*mdy + mdz*mdz;

            // Check for a rapid flick / slash (Increased threshold so it's much less sensitive)
            if (mouseSpeedSq > 0.4 && !isMouseDown) { 
               const speed = Math.sqrt(mouseSpeedSq);
               // Trigger the vacuum wake with a softer multiplier
               shockwaveStrength = Math.min(speed * 4.0, 6.0); 
               shockwaveOrigin.copy(mouseTarget);
               shockwaveDir.set(mdx, mdy, mdz).normalize();
            }
            lastMouseWorldTarget.copy(mouseTarget);

            const positions = particlesGeometry.attributes.position.array;
            let needsUpdate = false;

            if (isMouseDown) {
              holdTimer++;
            }

            // Only trigger black hole/white hole if they hold for at least 0.5 seconds (30 frames)
            if (isMouseDown && holdTimer > 30) {
              if (holdTimer === 31) unlockEggRef.current('black_hole');
              
              for (let i = 0; i < 12000; i++) {
                const i3 = i * 3;
                const px = positions[i3];
                const py = positions[i3 + 1];
                const pz = positions[i3 + 2];
                
                const dx = mouseTarget.x - px;
                const dy = mouseTarget.y - py;
                const dz = mouseTarget.z - pz;
                
                const distSq = dx*dx + dy*dy + dz*dz;

                if (isShiftDown) {
                  // === THE WHITE HOLE (Zero-Gravity Fluid / Bioluminescence) ===
                  const force = Math.min(1.0 / (distSq + 0.5), 0.5); 
                  
                  // 1. Gentle Anti-Gravity (softly pushes particles away from the core)
                  velocities[i3] -= dx * force * 0.004;
                  velocities[i3+1] -= dy * force * 0.004;
                  velocities[i3+2] -= dz * force * 0.004;

                  // 2. Trigonometric Vector Flow Field (Creates beautiful, organic fluid turbulence)
                  // This makes the particles dance and weave like magical embers instead of moving in straight lines
                  const time = holdTimer * 0.05;
                  const noiseX = Math.sin(py * 1.2 + time) * Math.cos(pz * 1.2);
                  const noiseY = Math.cos(pz * 1.2 + time) * Math.sin(px * 1.2);
                  const noiseZ = Math.sin(px * 1.2 + time) * Math.cos(py * 1.2);
                  
                  velocities[i3] += noiseX * 0.015;
                  velocities[i3+1] += noiseY * 0.015;
                  velocities[i3+2] += noiseZ * 0.015;

                  // 3. Ethereal Friction (Float effortlessly)
                  velocities[i3] *= 0.98;
                  velocities[i3+1] *= 0.98;
                  velocities[i3+2] *= 0.98;
                  
                  // 4. Time Dilation (Update positions at 40% speed for cinematic slow motion)
                  positions[i3] += velocities[i3] * 0.4;
                  positions[i3+1] += velocities[i3+1] * 0.4;
                  positions[i3+2] += velocities[i3+2] * 0.4;
                } else {
                  // === THE BLACK HOLE (Event Horizon) ===
                  // Weaker force for a slower, cinematic 2-second suck-in
                  const force = Math.min(1.0 / (distSq + 1.0), 0.3);
                  
                  // Gravity pull
                  velocities[i3] += dx * force * 0.015;
                  velocities[i3+1] += dy * force * 0.015;
                  velocities[i3+2] += dz * force * 0.015;
                  
                  // Swirl force (cross product)
                  velocities[i3] += dy * force * 0.05;
                  velocities[i3+1] -= dx * force * 0.05;
                  
                  // Apply shockwave
                  if (shockwaveStrength > 0.05) {
                    const s_dx = px - shockwaveOrigin.x;
                    const s_dy = py - shockwaveOrigin.y;
                    const s_dz = pz - shockwaveOrigin.z;
                    const s_distSq = s_dx*s_dx + s_dy*s_dy + s_dz*s_dz;
                    
                    if (s_distSq > 0.01 && s_distSq < 1.0) { // Small tight pop radius
                      const blast = (1.0 - s_distSq) * shockwaveStrength * 0.2;
                      velocities[i3] += (s_dx / Math.sqrt(s_distSq)) * blast;
                      velocities[i3+1] += (s_dy / Math.sqrt(s_distSq)) * blast;
                      velocities[i3+2] += (s_dz / Math.sqrt(s_distSq)) * blast;
                    }
                  }
                  
                  // Viscous friction to allow graceful spiraling
                  velocities[i3] *= 0.94;
                  velocities[i3+1] *= 0.94;
                  velocities[i3+2] *= 0.94;
                  
                  positions[i3] += velocities[i3];
                  positions[i3+1] += velocities[i3+1];
                  positions[i3+2] += velocities[i3+2];
                }
              }
              
              if (shockwaveStrength > 0.01) {
                shockwaveStrength *= 0.85; // Decay the micro-shockwave
              }
              needsUpdate = true;
            } else {
              if (shockwaveStrength > 0.01) {
                shockwaveStrength *= 0.85; // Faster decay for the slicing force, so it's a sharp burst
              }

              for (let i = 0; i < 12000; i++) {
                const i3 = i * 3;
                
                const ox = originalPosArray[i3];
                const oy = originalPosArray[i3+1];
                const oz = originalPosArray[i3+2];
                
                const px = positions[i3];
                const py = positions[i3+1];
                const pz = positions[i3+2];

                if (corona.visible &&
                    Math.abs(px - coronaLocalCenter.x) < coronaBounds &&
                    Math.abs(py - coronaLocalCenter.y) < coronaBounds &&
                    Math.abs(pz - coronaLocalCenter.z) < coronaBounds) {
                  // Bend particles in the camera plane, independent of the rotating starfield.
                  const dx = world[0] * px + world[4] * py + world[8] * pz - corona.position.x;
                  const dy = world[1] * px + world[5] * py + world[9] * pz - corona.position.y;
                  const dz = world[2] * px + world[6] * py + world[10] * pz;
                  const distanceSq = dx * dx + dy * dy;

                  if (distanceSq < outerRadiusSq && Math.abs(dz) < coronaDepth) {
                    const distance = Math.sqrt(distanceSq);
                    const nx = dx / (distance + 0.0001);
                    const ny = dy / (distance + 0.0001);
                    const rimDistance = Math.abs(distance - ringRadius);

                    if (isStaticEclipse) {
                      const radial = (ringRadius - distance) * coronaStrength * (distance < ringRadius ? 0.048 : 0.03);
                      const orbit = 0.003 * coronaStrength;
                      coronaForce.set(nx * radial - ny * orbit, ny * radial + nx * orbit, -dz * 0.045 * coronaStrength);
                      coronaForce.applyMatrix3(coronaRotationInverse);

                      const homeSpring = 0.003 * (1 - coronaStrength);
                      velocities[i3] = (velocities[i3] + coronaForce.x + (ox - px) * homeSpring) * 0.89;
                      velocities[i3+1] = (velocities[i3+1] + coronaForce.y + (oy - py) * homeSpring) * 0.89;
                      velocities[i3+2] = (velocities[i3+2] + coronaForce.z + (oz - pz) * homeSpring) * 0.89;

                      positions[i3] += velocities[i3];
                      positions[i3+1] += velocities[i3+1];
                      positions[i3+2] += velocities[i3+2];
                      needsUpdate = true;
                      continue;
                    }

                    // A fading outward impulse disperses the rim before the home spring settles it.
                    const scatter = Math.max(0, 1 - rimDistance / 0.75) * releaseFade * 0.014;
                    coronaForce.set((nx - 0.28 * ny) * scatter, (ny + 0.28 * nx) * scatter, oz * scatter * 0.2);
                    coronaForce.applyMatrix3(coronaRotationInverse);
                    velocities[i3] += coronaForce.x;
                    velocities[i3+1] += coronaForce.y;
                    velocities[i3+2] += coronaForce.z;
                  }
                }

                // 1. Kinetic Vacuum Wake (pulling particles inward from rapid mouse flick)
                if (!isStaticEclipse && shockwaveStrength > 0.05) {
                  const s_dx = px - shockwaveOrigin.x;
                  const s_dy = py - shockwaveOrigin.y;
                  const s_dz = pz - shockwaveOrigin.z;
                  const s_distSq = s_dx*s_dx + s_dy*s_dy + s_dz*s_dz;

                  if (s_distSq > 0.01 && s_distSq < 4.0) {
                    const s_dist = Math.sqrt(s_distSq);
                    const normX = s_dx / s_dist;
                    const normY = s_dy / s_dist;
                    const normZ = s_dz / s_dist;

                    const vacuum = (4.0 - s_distSq) * shockwaveStrength * 0.15;
                    const swirlX = (normY * shockwaveDir.z - normZ * shockwaveDir.y);
                    const swirlY = (normZ * shockwaveDir.x - normX * shockwaveDir.z);
                    const swirlZ = (normX * shockwaveDir.y - normY * shockwaveDir.x);
                    const swirlForce = vacuum * 1.5;

                    velocities[i3] += -normX * vacuum + swirlX * swirlForce;
                    velocities[i3+1] += -normY * vacuum + swirlY * swirlForce;
                    velocities[i3+2] += -normZ * vacuum + swirlZ * swirlForce;
                  }
                }

                // 2. Spring Restore Force (smoothly floats particles back to original position)
                const dx = ox - px;
                const dy = oy - py;
                const dz = oz - pz;

                if (Math.abs(dx) > 0.01 || Math.abs(dy) > 0.01 || Math.abs(dz) > 0.01 ||
                    Math.abs(velocities[i3]) > 0.01 || Math.abs(velocities[i3+1]) > 0.01 || shockwaveStrength > 0.05) {

                  velocities[i3] += dx * 0.003;
                  velocities[i3+1] += dy * 0.003;
                  velocities[i3+2] += dz * 0.003;

                  velocities[i3] *= 0.82;
                  velocities[i3+1] *= 0.82;
                  velocities[i3+2] *= 0.82;

                  positions[i3] += velocities[i3];
                  positions[i3+1] += velocities[i3+1];
                  positions[i3+2] += velocities[i3+2];

                  needsUpdate = true;
                } else {
                  positions[i3] = ox;
                  positions[i3+1] = oy;
                  positions[i3+2] = oz;
                  velocities[i3] = 0;
                  velocities[i3+1] = 0;
                  velocities[i3+2] = 0;
                }
              }
            }

            if (needsUpdate) {
              particlesGeometry.attributes.position.needsUpdate = true;
            }

            const activeIndices = [];
            const activeRadius = 1.2 + 0.45 * coronaStrength;
            constellationVisibility = 1 - coronaVisibility;
            lineMaterial.opacity = constellationOpacity * constellationVisibility;
            const showConstellations = hasMouseMoved && lineMaterial.opacity > 0.003;
            if (showConstellations) particlesMesh.worldToLocal(localConstellationCenter.copy(constellationCenter));
            const radiusSq = activeRadius * activeRadius;

            // 1. Find particles near the drifting constellation center.
            for (let i = 0; showConstellations && i < 12000; i++) {
              const px = positions[i * 3];
              const py = positions[i * 3 + 1];
              const pz = positions[i * 3 + 2];
              
              const dx = px - localConstellationCenter.x;
              const dy = py - localConstellationCenter.y;
              const dz = pz - localConstellationCenter.z;
              
              if (dx * dx + dy * dy + dz * dz < radiusSq) {
                activeIndices.push(i);
                if (activeIndices.length > 120) break; // performance limit
              }
            }

            // 2. Connect close particles
            let vertexCount = 0;
            const connectDistSq = 0.6 * 0.6; 
            const linePositions = lineGeometry.attributes.position.array;

            for (let i = 0; i < activeIndices.length; i++) {
              const idxA = activeIndices[i];
              const ax = positions[idxA * 3];
              const ay = positions[idxA * 3 + 1];
              const az = positions[idxA * 3 + 2];
              
              for (let j = i + 1; j < activeIndices.length; j++) {
                const idxB = activeIndices[j];
                const bx = positions[idxB * 3];
                const by = positions[idxB * 3 + 1];
                const bz = positions[idxB * 3 + 2];
                
                const dx = ax - bx;
                const dy = ay - by;
                const dz = az - bz;
                
                if (dx*dx + dy*dy + dz*dz < connectDistSq) {
                  linePositions[vertexCount++] = ax;
                  linePositions[vertexCount++] = ay;
                  linePositions[vertexCount++] = az;
                  
                  linePositions[vertexCount++] = bx;
                  linePositions[vertexCount++] = by;
                  linePositions[vertexCount++] = bz;
                  
                  if (vertexCount >= 1500 * 6) break;
                }
              }
              if (vertexCount >= 1500 * 6) break;
            }

            lineGeometry.setDrawRange(0, vertexCount / 3);
            lineGeometry.attributes.position.needsUpdate = true;
          }

          if (renderer && scene && camera) {
            renderer.render(scene, camera);
          }
        };

        animate();

      } catch (error) {
        console.warn('Three.js initialization failed:', error);
      }
    }).catch(error => {
      console.warn('Failed to load Three.js:', error);
    });

    // Valid synchronous cleanup function returned by useEffect
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('touchstart', handleTouchMove);
      window.removeEventListener('touchstart', handleMouseDown);
      window.removeEventListener('touchend', handleMouseUp);
      window.removeEventListener('resize', handleResize);

      if (animationId) {
        cancelAnimationFrame(animationId);
      }

      if (particlesGeometry) particlesGeometry.dispose();
      if (particlesMaterial) particlesMaterial.dispose();
      if (starTexture) starTexture.dispose();
      if (coronaTexture) coronaTexture.dispose();
      if (coronaMaterial) coronaMaterial.dispose();
      if (lineGeometry) lineGeometry.dispose();
      if (lineMaterial) lineMaterial.dispose();
      if (renderer) {
        renderer.dispose();
        renderer.forceContextLoss();
      }
    };
  }, [isMounted]); // Remove darkMode from dependencies

  // Shooting stars effect
  useEffect(() => {
    if (!isMounted) return;

    // Respect prefers-reduced-motion
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const canvas = document.getElementById('shooting-stars-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let width = window.innerWidth;
    let height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;

    function resize() {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
    }
    window.addEventListener('resize', resize);

    const stars = [];
    const maxStars = 8;

    function spawnStar(originX, originY) {
      const isClick = originX !== undefined;
      // If clicked, shoot in any direction. Otherwise, fall diagonally.
      const angle = isClick ? (Math.random() * Math.PI * 2) : (Math.random() * Math.PI / 4 + Math.PI / 8);
      const speed = Math.random() * 8 + 6;
      
      const x = isClick ? originX : (Math.random() * width * 0.8 + width * 0.1);
      const y = isClick ? originY : (Math.random() * height * 0.2);
      
      stars.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        len: Math.random() * 80 + 80,
        life: 0,
        alpha: 1,
        isPhoton: false,
        thickness: Math.random() * 0.8 + 0.8,
        tailMultiplier: Math.random() * 4 + 6
      });
    }

    const triggerMeteorShower = ({ finale = true } = {}) => {
      const meteorCount = finale ? 400 : 60;
      for (let i = 0; i < meteorCount; i++) {
        // Uniform diagonal angle so they fall as a beautiful cohesive curtain
        const angle = (Math.random() * 0.2) + Math.PI / 4 + Math.PI / 8;
        // Even slower drift for increased majestic duration
        const speed = Math.random() * 1.8 + 1.2; 
        
        // Spread them wider and much higher up (up to 1.8x screen height) 
        // so the shower continues pouring in for a longer time
        const x = (Math.random() * width * 1.5) - width * 0.25;
        const y = -(Math.random() * height * 1.8) - 50; 
        
        stars.push({
          x, y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          // Massive length so they live long enough to cross the screen
          len: Math.random() * 500 + 400,
          life: 0,
          alpha: 1,
          isPhoton: false,
          isSlowMeteor: true,
          // Varied sizes (thickness) for depth
          thickness: Math.random() * 1.8 + 0.4,
          // Varied physical tail lengths
          tailMultiplier: Math.random() * 20 + 8
        });
      }
    };
    window.triggerMassiveMeteorShower = triggerMeteorShower;

    const handleStarClick = (e) => {
      // Don't spawn star if clicking on buttons or links or inside forms/widgets
      if (e.target && (e.target.closest('button') || e.target.closest('a') || e.target.closest('input') || e.target.closest('textarea') || e.target.closest('.fixed'))) {
        return;
      }
      spawnStar(e.clientX, e.clientY);
      if (unlockEggRef.current) {
        unlockEggRef.current('shooting_star');
      }
    };

    window.addEventListener('click', handleStarClick);

    let lastSpawn = 0;
    let animationId;
    
    function animate(ts) {
      ctx.clearRect(0, 0, width, height);

      if (stars.length < maxStars && ts - lastSpawn > 2000 + Math.random() * 2000) {
        spawnStar();
        lastSpawn = ts;
      }

      // Render stars
      for (let i = stars.length - 1; i >= 0; i--) {
        const s = stars[i];
        ctx.save();
        ctx.globalAlpha = s.alpha;
        ctx.strokeStyle = darkModeRef.current ? "#fff" : "#123458";
        
        // Use the individual star's thickness if available, otherwise fallback
        ctx.lineWidth = s.thickness ? s.thickness : (s.isPhoton ? 1.5 : 1.2);
        ctx.lineCap = "round";
        
        const tailMult = s.tailMultiplier ? s.tailMultiplier : (s.isPhoton ? 2 : 8);
        
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(s.x - s.vx * tailMult, s.y - s.vy * tailMult);
        ctx.stroke();
        ctx.restore();

        s.x += s.vx;
        s.y += s.vy;
        s.life += 1;
        
        if (s.isPhoton) {
          s.alpha -= 0.03;
        } else if (s.isSlowMeteor) {
          s.alpha -= 0.001; // Fade out extremely slowly (lasts ~1000 frames)
        } else {
          s.alpha -= 0.012; // Normal shooting star fade
        }

        if (s.life > s.len || s.alpha <= 0) {
          stars.splice(i, 1);
        }
      }

      animationId = requestAnimationFrame(animate);
    }
    animationId = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('click', handleStarClick);
      if (window.triggerMassiveMeteorShower === triggerMeteorShower) {
        delete window.triggerMassiveMeteorShower;
      }
      if (animationId) {
        cancelAnimationFrame(animationId);
      }
    };
  }, [isMounted]); // Stable dependencies: only runs once on mount

  return (
    <>
      <canvas
        ref={threeCanvasRef}
        className="fixed inset-0 w-full h-full z-0 opacity-40 pointer-events-none"
      />
      <canvas
        id="shooting-stars-canvas"
        className="fixed inset-0 w-full h-full z-0 pointer-events-none"
      />
    </>
  );
};

export default ThreeBackground;
