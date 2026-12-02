import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { centreSticker, addCoordinateAxes } from './notation-model.js';
import { moveSpec } from './moves.js';

const HOME = new THREE.Vector3(5.3, 4.4, 7.3);
const FACES = [
  ['R', [1,0,0], '#eb5845'], ['L', [-1,0,0], '#ff963d'],
  ['U', [0,1,0], '#f6c62b'], ['D', [0,-1,0], '#f7f7ef'],
  ['F', [0,0,1], '#3180dd'], ['B', [0,0,-1], '#19ad79']
];

export class CubeViewer {
  constructor(container, { labels = false, preview = false, muteLastLayer = false } = {}) {
    this.container = container;
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(37, 1, 0.1, 100);
    this.camera.position.copy(HOME);
    this.renderer = new THREE.WebGLRenderer({alpha:true, antialias:true});
    this.renderer.setPixelRatio(preview ? 1 : Math.min(devicePixelRatio, 2));
    const canvas = this.renderer.domElement;
    canvas.setAttribute('aria-label','可拖拽观察的三阶魔方');
    container.append(canvas);
    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.enablePan = false;
    this.controls.enableDamping = true;
    this.controls.minDistance = 5.5;
    this.controls.maxDistance = 14;
    this.controls.update();
    this.scene.add(new THREE.HemisphereLight(0xffffff, 0xe1e5ef, 2.1));
    const light = new THREE.DirectionalLight(0xffffff,1.55);
    light.position.set(-3,7,6);
    this.scene.add(light);
    this.root = new THREE.Group();
    this.scene.add(this.root);
    this.resources = [];
    this.pieces = [];
    this.build(labels);
    if (muteLastLayer) this.muteLastLayer();
    if (labels) addCoordinateAxes(this.root, this.resources);
    if (preview) {
      this.camera.aspect = 1.2;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(288, 240);
      return;
    }
    this.observer = new ResizeObserver(() => {
      const w = container.clientWidth, h = container.clientHeight;
      if (!w || !h) return;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w,h);

    });
    this.observer.observe(container);
    this.renderer.setAnimationLoop(time => {
      if (this.turn) this.advance(time);
      this.controls.update();
      this.renderer.render(this.scene,this.camera);
    });
  }

  build(labels) {
    const body = new RoundedBoxGeometry(.995,.995,.995,2,.083);
    const shell = new THREE.MeshStandardMaterial({color:0x19252a,roughness:.5});
    const tile = new RoundedBoxGeometry(.908,.908,.028,3,.014);
    this.resources.push(body,shell,tile);
    const faces = FACES.map(([letter,normal,color]) => {
      const material = new THREE.MeshStandardMaterial({color,roughness:.46});
      this.resources.push(material);
      const centre = labels
        ? centreSticker(letter, color, this.renderer.capabilities.getMaxAnisotropy(), this.resources)
        : material;
      return { normal: new THREE.Vector3(...normal), material, centre };
    });
    for (let x=-1;x<=1;x++) for (let y=-1;y<=1;y++) for (let z=-1;z<=1;z++) {
      if (!x && !y && !z) continue;
      const piece = new THREE.Mesh(body,shell);
      piece.position.set(x,y,z);
      piece.userData.home = piece.position.clone();
      for (const {normal,material,centre} of faces) {
        if (piece.position.dot(normal) !== 1) continue;
        const sticker = new THREE.Mesh(tile, piece.position.lengthSq() === 1 ? centre : material);
        sticker.position.copy(normal).multiplyScalar(.498);
        sticker.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),normal);
        piece.add(sticker);
      }
      this.root.add(piece); this.pieces.push(piece);
    }
  }

  muteLastLayer() {
    const gray = new THREE.MeshStandardMaterial({ color: '#9ca4ab', roughness: .46 });
    this.resources.push(gray);
    for (const piece of this.pieces) {
      // Use the solved layer so the F2L pair keeps its colours while on top.
      if (piece.userData.home.y !== 1) continue;
      for (const sticker of piece.children) sticker.material = gray;
    }
  }

  start(token) {
    const spec = moveSpec(token);
    const pivot = new THREE.Group();
    this.root.add(pivot);
    for (const piece of this.pieces) if (spec.includes(piece.position)) pivot.attach(piece);
    return {pivot,axis:spec.axis, angle:spec.quarters*Math.PI/2};
  }

  finish({pivot,axis,angle}) {
    pivot.rotation[axis] = angle;
    for (const piece of [...pivot.children]) {
      this.root.attach(piece);
      piece.position.round();
    }
    pivot.removeFromParent();
  }

  animate(token) {
    return new Promise(resolve => {
      this.turn = {...this.start(token),start:performance.now(),resolve};
    });
  }

  advance(time) {
    const t = Math.min(1,Math.max(0,(time-this.turn.start)/410));
    this.turn.pivot.rotation[this.turn.axis] = this.turn.angle*t*t*(3-2*t);
    if (t === 1) this.stopTurn();
  }

  stopTurn() {
    if (!this.turn) return;
    this.finish(this.turn);
    this.turn.resolve();
    this.turn = null;
  }

  setState(tokens = []) {
    this.stopTurn();
    for (const piece of this.pieces) {
      piece.position.copy(piece.userData.home); piece.quaternion.identity();
    }
    for (const token of tokens) this.finish(this.start(token));
  }

  resetView() {
    // Clear the remaining drag inertia before restoring the saved camera pose.
    this.controls.enableDamping = false;
    this.controls.update();
    this.controls.reset();
    this.controls.enableDamping = true;
  }

  dispose() {
    this.renderer.setAnimationLoop(null);
    this.stopTurn();

    this.controls.dispose();
    this.observer?.disconnect();
    this.resources.forEach(resource => resource.dispose());
    this.renderer.dispose();
    this.renderer.forceContextLoss();
  }
}

