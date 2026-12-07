import { useEffect, useRef } from "react";
import * as THREE from "three";
import { asset } from "./asset.js";

// Recreated first-screen disc stage for the A24 Films clone. The source draws
// its discs with a custom WebGL shader; this rebuild uses real textured discs on
// Three.js cylinders with an envelope-lit physical material, and the same
// two-disc (selected + next) composition with the carousel hidden behind them.

const N = 12;
const RADIUS = 1.5;
const DEPTH = 0.105;

// Pose anchors for the disc at carousel offset -2..2. Offset 0 is the selected
// disc; +1 is the next disc (the one peeking to the right), -1 the previous.
const POSES = [
  { pos: [-4.8, -0.9, -3.4], rot: [0.06, 1.02, 0.24], scale: 0.7, opacity: 0.0 },
  { pos: [-3.1, -0.38, -1.7], rot: [0.04, 0.68, 0.12], scale: 0.9, opacity: 0.0 },
  { pos: [0.35, 0.02, 0.0], rot: [0.02, 0.28, -0.05], scale: 1.0, opacity: 1.0 },
  { pos: [2.25, -0.2, -1.3], rot: [-0.03, -0.7, -0.15], scale: 0.92, opacity: 0.9 },
  { pos: [4.7, -0.5, -2.95], rot: [0.0, -0.95, -0.2], scale: 0.8, opacity: 0.0 }
];

const damp = (current, target, lambda, dt) => THREE.MathUtils.lerp(current, target, 1 - Math.exp(-lambda * dt));

function poseAt(offset) {
  if (offset <= -2) return POSES[0];
  if (offset >= 2) return POSES[4];
  const u = offset + 2;
  const i = Math.min(3, Math.floor(u));
  const t = u - i;
  const k = t * t * (3 - 2 * t);
  const a = POSES[i];
  const b = POSES[i + 1];
  const lerp = (x, y) => x + (y - x) * k;
  return {
    pos: [lerp(a.pos[0], b.pos[0]), lerp(a.pos[1], b.pos[1]), lerp(a.pos[2], b.pos[2])],
    rot: [lerp(a.rot[0], b.rot[0]), lerp(a.rot[1], b.rot[1]), lerp(a.rot[2], b.rot[2])],
    scale: lerp(a.scale, b.scale),
    opacity: lerp(a.opacity, b.opacity)
  };
}

function makeEnvironment(renderer) {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#e8e7e3";
  ctx.fillRect(0, 0, 1024, 512);

  // Bright studio softboxes: the source's discs sit on a light page, so the
  // foil needs white highlights and a few darker bands, not a night scene.
  const top = ctx.createRadialGradient(280, 80, 10, 280, 80, 430);
  top.addColorStop(0, "rgba(255,255,255,1)");
  top.addColorStop(0.42, "rgba(255,255,255,0.72)");
  top.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = top;
  ctx.fillRect(0, 0, 1024, 512);

  const cool = ctx.createRadialGradient(820, 210, 10, 820, 210, 330);
  cool.addColorStop(0, "rgba(205,216,228,0.85)");
  cool.addColorStop(0.55, "rgba(160,170,180,0.35)");
  cool.addColorStop(1, "rgba(160,170,180,0)");
  ctx.fillStyle = cool;
  ctx.fillRect(0, 0, 1024, 512);

  const floor = ctx.createLinearGradient(0, 300, 0, 512);
  floor.addColorStop(0, "rgba(190,188,180,0)");
  floor.addColorStop(1, "rgba(118,114,106,0.55)");
  ctx.fillStyle = floor;
  ctx.fillRect(0, 0, 1024, 512);

  const band = ctx.createLinearGradient(0, 0, 1024, 0);
  band.addColorStop(0, "rgba(255,255,255,0.26)");
  band.addColorStop(0.18, "rgba(255,255,255,0)");
  band.addColorStop(0.82, "rgba(90,86,78,0.16)");
  band.addColorStop(1, "rgba(90,86,78,0.3)");
  ctx.fillStyle = band;
  ctx.fillRect(0, 0, 1024, 512);

  const texture = new THREE.CanvasTexture(canvas);
  texture.mapping = THREE.EquirectangularReflectionMapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromEquirectangular(texture).texture;
  pmrem.dispose();
  texture.dispose();
  return env;
}

export default function DiscStage({ films, active, heroMode, onStep, onSelect, onActiveClick }) {
  const hostRef = useRef(null);
  const stateRef = useRef({ active, hero: heroMode, step: onStep, select: onSelect, open: onActiveClick });
  stateRef.current = { active, hero: heroMode, step: onStep, select: onSelect, open: onActiveClick };

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(33, 1, 0.1, 100);
    camera.position.set(0, 0, 9.2);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    host.appendChild(renderer.domElement);

    const environment = makeEnvironment(renderer);
    scene.environment = environment;
    scene.environmentIntensity = 1.0;

    scene.add(new THREE.AmbientLight(0xffffff, 0.8));
    const key = new THREE.DirectionalLight(0xfff6e8, 2.4);
    key.position.set(-5, 6, 7);
    scene.add(key);
    const fill = new THREE.DirectionalLight(0xdce8ff, 1.4);
    fill.position.set(6, 1.5, 4);
    scene.add(fill);
    const rim = new THREE.PointLight(0xffc986, 10, 26, 2);
    rim.position.set(-2.5, 1.2, 3.4);
    scene.add(rim);

    const world = new THREE.Group();
    scene.add(world);

    const loader = new THREE.TextureLoader();
    const discs = [];
    const pickables = [];

    const sideMaterial = () =>
      new THREE.MeshStandardMaterial({
        color: 0x8c7c58,
        metalness: 0.95,
        roughness: 0.33,
        envMapIntensity: 1.5,
        transparent: true
      });
    const backMaterial = () =>
      new THREE.MeshStandardMaterial({
        color: 0x141311,
        metalness: 0.7,
        roughness: 0.45,
        envMapIntensity: 0.7,
        transparent: true
      });
    const topMaterial = (map) =>
      new THREE.MeshPhysicalMaterial({
        map,
        color: 0xffffff,
        roughness: 0.38,
        metalness: 0.3,
        clearcoat: 0.55,
        clearcoatRoughness: 0.35,
        envMapIntensity: 1.15,
        transparent: true
      });

    const discGeometry = new THREE.CylinderGeometry(RADIUS, RADIUS, DEPTH, 160, 1, false);
    const rimGeometry = new THREE.TorusGeometry(RADIUS - 0.01, 0.022, 16, 192);
    const rimMaterial = new THREE.MeshStandardMaterial({
      color: 0x2e2a1f,
      metalness: 1,
      roughness: 0.24,
      envMapIntensity: 1.6,
      transparent: true
    });

    films.forEach((film, index) => {
      const pivot = new THREE.Group();
      pivot.userData.index = index;

      const placeholder = topMaterial(null);
      placeholder.color.set(0x2a2a2a);
      placeholder.metalness = 0.1;
      const mesh = new THREE.Mesh(discGeometry, [sideMaterial(), placeholder, backMaterial()]);
      mesh.rotation.x = Math.PI / 2;
      mesh.userData.index = index;

      const rim = new THREE.Mesh(rimGeometry, rimMaterial.clone());
      rim.position.z = DEPTH / 2 + 0.002;
      rim.userData.index = index;

      pivot.add(mesh, rim);
      world.add(pivot);
      discs.push({ pivot, mesh, rim, top: placeholder });
      pickables.push(mesh, rim);

      loader.load(
        asset(`assets/discs/${film.slug}.webp`),
        (texture) => {
          texture.colorSpace = THREE.SRGBColorSpace;
          texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
          const top = topMaterial(texture);
          mesh.material[1] = top;
          discs[index].top = top;
        },
        undefined,
        () => {}
      );
    });

    // A soft contact shadow keeps the disc from looking pasted onto the light page.
    const shadowCanvas = document.createElement("canvas");
    shadowCanvas.width = 256;
    shadowCanvas.height = 256;
    const sctx = shadowCanvas.getContext("2d");
    const sg = sctx.createRadialGradient(128, 128, 8, 128, 128, 124);
    sg.addColorStop(0, "rgba(0,0,0,0.58)");
    sg.addColorStop(0.38, "rgba(0,0,0,0.32)");
    sg.addColorStop(0.72, "rgba(0,0,0,0.08)");
    sg.addColorStop(1, "rgba(0,0,0,0)");
    sctx.fillStyle = sg;
    sctx.fillRect(0, 0, 256, 256);
    const shadowTexture = new THREE.CanvasTexture(shadowCanvas);
    shadowTexture.colorSpace = THREE.SRGBColorSpace;
    const shadowGeometry = new THREE.PlaneGeometry(RADIUS * 3.25, RADIUS * 3.25);
    const shadowMaterial = new THREE.MeshBasicMaterial({
      map: shadowTexture,
      transparent: true,
      opacity: 0.22,
      depthWrite: false
    });
    const shadow = new THREE.Mesh(shadowGeometry, shadowMaterial);
    shadow.position.z = -0.3;
    shadow.renderOrder = -1;
    world.add(shadow);

    let width = 1;
    let height = 1;
    const resize = () => {
      width = Math.max(1, host.clientWidth);
      height = Math.max(1, host.clientHeight);
      camera.aspect = width / height;
      camera.fov = width < 720 ? 38 : 33;
      camera.position.z = width < 720 ? 10.4 : 9.2;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(host);

    const pointer = new THREE.Vector2(-10, -10);
    const raycaster = new THREE.Raycaster();
    const mouse = { x: 0, y: 0, down: false, startX: 0, startY: 0, moved: false };
    let hovered = -1;
    let current = active;
    let hover = 0;

    const setPointerFromEvent = (event) => {
      const rect = host.getBoundingClientRect();
      mouse.x = event.clientX - rect.left;
      mouse.y = event.clientY - rect.top;
      pointer.x = (mouse.x / rect.width) * 2 - 1;
      pointer.y = -(mouse.y / rect.height) * 2 + 1;
    };

    const pick = () => {
      raycaster.setFromCamera(pointer, camera);
      const hit = raycaster.intersectObjects(pickables, false)[0];
      if (!hit) return -1;
      return hit.object.userData.index;
    };

    const onPointerMove = (event) => {
      setPointerFromEvent(event);
      if (mouse.down && Math.hypot(mouse.x - mouse.startX, mouse.y - mouse.startY) > 7) {
        mouse.moved = true;
      }
      if (!mouse.down) hovered = pick();
      host.style.cursor = hovered >= 0 ? "pointer" : "grab";
    };
    const onPointerDown = (event) => {
      setPointerFromEvent(event);
      mouse.down = true;
      mouse.moved = false;
      mouse.startX = mouse.x;
      mouse.startY = mouse.y;
      host.style.cursor = "grabbing";
    };
    const onPointerUp = (event) => {
      setPointerFromEvent(event);
      const wasDown = mouse.down;
      mouse.down = false;
      host.style.cursor = hovered >= 0 ? "pointer" : "grab";
      if (!wasDown || mouse.moved) return;
      const index = pick();
      if (index < 0) return;
      if (index === stateRef.current.active) stateRef.current.open?.();
      else stateRef.current.select?.(index);
    };
    const onPointerLeave = () => {
      pointer.set(-10, -10);
      mouse.down = false;
      hovered = -1;
      host.style.cursor = "grab";
    };

    let wheel = 0;
    const onWheel = (event) => {
      event.preventDefault();
      const delta = Math.abs(event.deltaY) > Math.abs(event.deltaX) ? event.deltaY : event.deltaX;
      wheel += delta;
      while (Math.abs(wheel) >= 110) {
        const dir = Math.sign(wheel);
        wheel -= dir * 110;
        stateRef.current.step?.(dir);
      }
    };

    host.addEventListener("pointermove", onPointerMove);
    host.addEventListener("pointerdown", onPointerDown);
    host.addEventListener("pointerup", onPointerUp);
    host.addEventListener("pointerleave", onPointerLeave);
    host.addEventListener("wheel", onWheel, { passive: false });

    let last = performance.now(); let elapsed = 0;
    let heroMix = 0;
    let raf = 0;
    const frame = () => {
      const now = performance.now(); const dt = Math.min(0.05, (now - last) / 1000); last = now; elapsed += dt;
      const t = elapsed;
      const target = stateRef.current.active;
      heroMix = damp(heroMix, stateRef.current.hero ? 1 : 0, 4.2, dt);

      let delta = target - current;
      delta = ((delta + N / 2) % N + N) % N - N / 2;
      current += delta * Math.min(1, dt * 7.5);
      if (Math.abs(delta) < 0.0005) current = target;

      hover = damp(hover, hovered >= 0 ? 1 : 0, 6, dt);
      world.rotation.y = damp(world.rotation.y, pointer.x * 0.035, 3, dt);
      world.rotation.x = damp(world.rotation.x, -pointer.y * 0.022, 3, dt);

      let activeDisc = null;
      discs.forEach((disc, i) => {
        let offset = ((i - current + N / 2) % N + N) % N - N / 2;
        const pose = poseAt(offset);
        const isActive = Math.abs(offset) < 0.5;
        const lift = isActive ? hover * 0.08 : 0;
        let px = pose.pos[0];
        let py = pose.pos[1];
        let pz = pose.pos[2];
        let rx = pose.rot[0];
        let ry = pose.rot[1];
        let rz = pose.rot[2];
        let scale = pose.scale * (isActive ? 1 + hover * 0.012 : 1);
        if (isActive) {
          px = THREE.MathUtils.lerp(px, 0.52, heroMix);
          py = THREE.MathUtils.lerp(py, 0.0, heroMix);
          pz = THREE.MathUtils.lerp(pz, 0, heroMix);
          rx = THREE.MathUtils.lerp(rx, 0.02, heroMix);
          ry = THREE.MathUtils.lerp(ry, 0.32, heroMix);
          rz = THREE.MathUtils.lerp(rz, -0.05, heroMix);
          scale = THREE.MathUtils.lerp(scale, 1.0, heroMix);
        }
        const opacity = isActive ? pose.opacity : pose.opacity * (1 - heroMix);
        disc.pivot.position.set(px, py + Math.sin(t * 0.55 + i) * 0.018 + lift, pz + lift);
        disc.pivot.rotation.set(rx, ry, rz);
        disc.pivot.scale.setScalar(scale);
        disc.pivot.visible = opacity > 0.015;
        disc.top.opacity = opacity;
        disc.mesh.material[0].opacity = opacity;
        disc.mesh.material[2].opacity = opacity;
        disc.rim.material.opacity = opacity;
        if (isActive && opacity > 0.2) {
          activeDisc = disc;
        }
      });

      if (activeDisc) {
        const p = activeDisc.pivot.position;
        shadow.visible = true;
        shadow.position.set(p.x + 0.08, p.y - 0.12, p.z - 0.3);
        shadow.scale.setScalar(activeDisc.pivot.scale.x * THREE.MathUtils.lerp(1.0, 1.08, heroMix));
        shadowMaterial.opacity = 0.2;
      } else {
        shadow.visible = false;
      }

      renderer.render(scene, camera);
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      host.removeEventListener("pointermove", onPointerMove);
      host.removeEventListener("pointerdown", onPointerDown);
      host.removeEventListener("pointerup", onPointerUp);
      host.removeEventListener("pointerleave", onPointerLeave);
      host.removeEventListener("wheel", onWheel);
      discs.forEach(({ pivot }) => {
        pivot.traverse((child) => {
          if (child.geometry) child.geometry.dispose?.();
          if (child.material) {
            const mats = Array.isArray(child.material) ? child.material : [child.material];
            mats.forEach((m) => {
              m.map?.dispose?.();
              m.dispose?.();
            });
          }
        });
      });
      discGeometry.dispose();
      rimGeometry.dispose();
      rimMaterial.dispose();
      shadowGeometry.dispose();
      shadowMaterial.dispose();
      shadowTexture.dispose();
      environment.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) host.removeChild(renderer.domElement);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [films]);

  return <div ref={hostRef} className="disc-stage" aria-hidden="true" />;
}
