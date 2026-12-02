import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const COLORS = {
  U: 0xf2f1ec,
  D: 0xf5c518,
  F: 0x2f9e5b,
  B: 0x2f6fd0,
  R: 0xd64536,
  L: 0xe8862e
};

const DARK = 0x1c1c1a;
const HOME = new THREE.Vector3(4.65, 4.0, 6.35);

export class CubeViewer {
  constructor(container, opts = {}) {
    this.container = container;
    this.size = opts.size || 3;
    this.cubieSize = opts.cubieSize || 0.96;

    this.scene = new THREE.Scene();

    this.camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
    this.camera.position.copy(HOME);
    this.camera.lookAt(0, 0, 0);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    const canvas = this.renderer.domElement;
    canvas.style.display = 'block';
    canvas.style.touchAction = 'none';
    canvas.style.cursor = 'grab';
    container.appendChild(canvas);

    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.09;
    this.controls.enablePan = false;
    this.controls.rotateSpeed = 0.85;
    this.controls.zoomSpeed = 0.7;
    this.controls.minDistance = 5;
    this.controls.maxDistance = 12;
    this.controls.minPolarAngle = 0.12;
    this.controls.maxPolarAngle = Math.PI - 0.12;

    this.addLights();

    this.group = new THREE.Group();
    this.scene.add(this.group);
    this.build();

    this.onPointerDown = () => { canvas.style.cursor = 'grabbing'; };
    this.onPointerUp = () => { canvas.style.cursor = 'grab'; };
    canvas.addEventListener('pointerdown', this.onPointerDown);
    window.addEventListener('pointerup', this.onPointerUp);

    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(container);
    this.resize();

    this.frame = null;
    this.tick = this.tick.bind(this);
    this.tick();
  }

  addLights() {
    this.scene.add(new THREE.HemisphereLight(0xffffff, 0xcfcabd, 3.1));

    const key = new THREE.DirectionalLight(0xffffff, 2.5);
    key.position.set(6, 9, 7);
    this.scene.add(key);

    const fill = new THREE.DirectionalLight(0xffffff, 1.0);
    fill.position.set(-7, -3, -6);
    this.scene.add(fill);

    const rim = new THREE.DirectionalLight(0xffffff, 0.6);
    rim.position.set(-4, 6, -8);
    this.scene.add(rim);
  }

  build() {
    const n = this.size;
    const offset = (n - 1) / 2;

    const geometry = new THREE.BoxGeometry(
      this.cubieSize,
      this.cubieSize,
      this.cubieSize
    );

    const dark = new THREE.MeshStandardMaterial({
      color: DARK,
      roughness: 0.6,
      metalness: 0.04
    });

    const mats = {};
    Object.keys(COLORS).forEach((key) => {
      mats[key] = new THREE.MeshStandardMaterial({
        color: COLORS[key],
        roughness: 0.42,
        metalness: 0.02
      });
    });

    this.geometry = geometry;
    this.materials = [dark, ...Object.values(mats)];

    for (let x = 0; x < n; x++) {
      for (let y = 0; y < n; y++) {
        for (let z = 0; z < n; z++) {
          const outer =
            x === 0 || x === n - 1 ||
            y === 0 || y === n - 1 ||
            z === 0 || z === n - 1;
          if (!outer) continue;

          const faces = [
            x === n - 1 ? mats.R : dark,
            x === 0 ? mats.L : dark,
            y === n - 1 ? mats.U : dark,
            y === 0 ? mats.D : dark,
            z === n - 1 ? mats.F : dark,
            z === 0 ? mats.B : dark
          ];

          const mesh = new THREE.Mesh(geometry, faces);
          mesh.position.set(x - offset, y - offset, z - offset);
          this.group.add(mesh);
        }
      }
    }
  }

  resetView() {
    this.camera.position.copy(HOME);
    this.controls.target.set(0, 0, 0);
    this.controls.update();
  }

  resize() {
    const w = this.container.clientWidth;
    const h = this.container.clientHeight;
    if (!w || !h) return;

    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(w, h);
  }

  tick() {
    this.frame = requestAnimationFrame(this.tick);
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    cancelAnimationFrame(this.frame);
    this.resizeObserver.disconnect();

    const canvas = this.renderer.domElement;
    canvas.removeEventListener('pointerdown', this.onPointerDown);
    window.removeEventListener('pointerup', this.onPointerUp);

    this.controls.dispose();

    this.geometry.dispose();
    this.materials.forEach((m) => m.dispose());

    this.renderer.dispose();
    if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
  }
}
