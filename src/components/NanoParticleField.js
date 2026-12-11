import React, { useEffect, useRef } from "react";
import * as THREE from "three";

export default function NanoParticleField() {
  const mountRef = useRef(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(
      55,
      container.clientWidth / container.clientHeight,
      0.1,
      100
    );

    camera.position.z = 8;

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
    });

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setClearColor(0x000000, 0);

    container.appendChild(renderer.domElement);

    const isMobile = window.innerWidth < 768;
    const particleCount = isMobile ? 900 : 2200;

    const positions = new Float32Array(particleCount * 3);
    const originalPositions = new Float32Array(particleCount * 3);
    const velocities = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);

    const cyan = new THREE.Color("#00f7ff");
    const teal = new THREE.Color("#087f8c");
    const blue = new THREE.Color("#315bff");

    for (let i = 0; i < particleCount; i++) {
      const phi = Math.acos(-1 + (2 * i) / particleCount);
      const theta = Math.sqrt(particleCount * Math.PI) * phi;

      const radius = 1.8 + Math.random() * 0.18;

      const x = radius * Math.sin(phi) * Math.cos(theta);
      const y = radius * Math.sin(phi) * Math.sin(theta);
      const z = radius * Math.cos(phi);

      const index = i * 3;

      positions[index] = x;
      positions[index + 1] = y;
      positions[index + 2] = z;

      originalPositions[index] = x;
      originalPositions[index + 1] = y;
      originalPositions[index + 2] = z;

      const color = Math.random() > 0.75
        ? blue
        : Math.random() > 0.5
          ? cyan
          : teal;

      colors[index] = color.r;
      colors[index + 1] = color.g;
      colors[index + 2] = color.b;
    }

    const geometry = new THREE.BufferGeometry();

    geometry.setAttribute(
      "position",
      new THREE.BufferAttribute(positions, 3)
    );

    geometry.setAttribute(
      "color",
      new THREE.BufferAttribute(colors, 3)
    );

    const particleMaterial = new THREE.PointsMaterial({
      size: isMobile ? 0.035 : 0.045,
      vertexColors: true,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true,
    });

    const particles = new THREE.Points(geometry, particleMaterial);

    const core = new THREE.Group();
    core.add(particles);

    scene.add(core);

    const ringMaterial = new THREE.MeshBasicMaterial({
      color: 0x00eaff,
      wireframe: true,
      transparent: true,
      opacity: 0.2,
      blending: THREE.AdditiveBlending,
    });

    const ring1 = new THREE.Mesh(
      new THREE.TorusGeometry(2.15, 0.008, 8, 140),
      ringMaterial
    );

    ring1.rotation.x = 1.1;
    ring1.rotation.y = 0.4;

    const ring2 = new THREE.Mesh(
      new THREE.TorusGeometry(2.35, 0.006, 8, 140),
      ringMaterial.clone()
    );

    ring2.material.opacity = 0.12;
    ring2.rotation.x = -0.8;
    ring2.rotation.y = 0.9;

    core.add(ring1, ring2);

    const mouse = new THREE.Vector2(100, 100);
    const raycaster = new THREE.Raycaster();

    const mousePlane = new THREE.Plane(
      new THREE.Vector3(0, 0, 1),
      0
    );

    const mouseWorld = new THREE.Vector3();

    let burst = 0;
    let animationId;
    let frame = 0;

    const pointerMove = (event) => {
      const rect = container.getBoundingClientRect();

      mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const pointerClick = () => {
      burst = 1;
    };

    container.addEventListener("pointermove", pointerMove);
    container.addEventListener("pointerdown", pointerClick);

    const resizeObserver = new ResizeObserver(() => {
      const width = container.clientWidth;
      const height = container.clientHeight;

      if (!width || !height) return;

      camera.aspect = width / height;
      camera.updateProjectionMatrix();

      renderer.setSize(width, height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    });

    resizeObserver.observe(container);

    const clock = new THREE.Clock();

    const animate = () => {
      animationId = requestAnimationFrame(animate);

      const elapsed = clock.getElapsedTime();

      if (frame++ % 2 === 0) {
        raycaster.setFromCamera(mouse, camera);
        raycaster.ray.intersectPlane(mousePlane, mouseWorld);

        const radius = 1.15;
        const radiusSquared = radius * radius;

        for (let i = 0; i < particleCount; i++) {
          const index = i * 3;

          let x = positions[index];
          let y = positions[index + 1];
          let z = positions[index + 2];

          const dx = x - mouseWorld.x;
          const dy = y - mouseWorld.y;
          const distanceSquared = dx * dx + dy * dy;

          if (distanceSquared < radiusSquared) {
            const distance = Math.sqrt(distanceSquared) || 0.001;
            const force = (1 - distance / radius) * 0.055;

            velocities[index] += (dx / distance) * force;
            velocities[index + 1] += (dy / distance) * force;
            velocities[index + 2] += (Math.random() - 0.5) * force;
          }

          if (burst > 0.01) {
            const ox = originalPositions[index];
            const oy = originalPositions[index + 1];
            const oz = originalPositions[index + 2];

            const length = Math.sqrt(ox * ox + oy * oy + oz * oz) || 1;

            velocities[index] += (ox / length) * burst * 0.045;
            velocities[index + 1] += (oy / length) * burst * 0.045;
            velocities[index + 2] += (oz / length) * burst * 0.045;
          }

          velocities[index] *= 0.94;
          velocities[index + 1] *= 0.94;
          velocities[index + 2] *= 0.94;

          positions[index] += velocities[index];
          positions[index + 1] += velocities[index + 1];
          positions[index + 2] += velocities[index + 2];

          positions[index] += (originalPositions[index] - positions[index]) * 0.018;
          positions[index + 1] += (originalPositions[index + 1] - positions[index + 1]) * 0.018;
          positions[index + 2] += (originalPositions[index + 2] - positions[index + 2]) * 0.018;
        }

        geometry.attributes.position.needsUpdate = true;
      }

      burst *= 0.94;

      core.rotation.y = elapsed * 0.12;
      core.rotation.x = Math.sin(elapsed * 0.25) * 0.12;

      ring1.rotation.z = elapsed * 0.18;
      ring2.rotation.z = -elapsed * 0.12;

      particles.rotation.y = Math.sin(elapsed * 0.2) * 0.08;

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animationId);

      container.removeEventListener("pointermove", pointerMove);
      container.removeEventListener("pointerdown", pointerClick);

      resizeObserver.disconnect();

      geometry.dispose();
      particleMaterial.dispose();
      ring1.geometry.dispose();
      ring2.geometry.dispose();
      ringMaterial.dispose();
      ring2.material.dispose();

      renderer.dispose();

      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div className="nano-particle-field" ref={mountRef} />;
}