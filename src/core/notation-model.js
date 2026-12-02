import * as THREE from 'three';

function glyphTexture(letter, ink, background) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (background) {
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, 256, 256);
  }
  ctx.font = 'bold 164px Arial';
  const metrics = ctx.measureText(letter);
  ctx.fillStyle = ink;
  ctx.textAlign = 'center';
  const baseline = 128 + (metrics.actualBoundingBoxAscent - metrics.actualBoundingBoxDescent) / 2;
  ctx.fillText(letter, 128, baseline);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function centreSticker(letter, color, anisotropy, resources) {
  const ink = ['U', 'D'].includes(letter) ? '#253443' : '#ffffff';
  const map = glyphTexture(letter, ink, color);
  map.anisotropy = anisotropy;
  const material = new THREE.MeshStandardMaterial({ map, roughness: .46 });
  resources.push(map, material);
  return material;
}

export function addCoordinateAxes(root, resources) {
  const origin = new THREE.Vector3();
  const length = 2.65;
  const axes = [
    ['X', new THREE.Vector3(1, 0, 0), '#b53b36'],
    ['Y', new THREE.Vector3(0, 1, 0), '#0f785b'],
    ['Z', new THREE.Vector3(0, 0, 1), '#315ddd']
  ];
  for (const [letter, direction, color] of axes) {
    const arrow = new THREE.ArrowHelper(direction, origin, length, color, .19, .11);
    root.add(arrow);
    resources.push(arrow);

    // Show the buried part of each axis as a light construction line.
    const geometry = new THREE.BufferGeometry().setFromPoints([origin, direction.clone().multiplyScalar(length)]);
    const dashed = new THREE.LineDashedMaterial({
      color, dashSize: .065, gapSize: .09, transparent: true, opacity: .40,
      depthFunc: THREE.GreaterDepth, depthWrite: false
    });
    const line = new THREE.Line(geometry, dashed);
    line.computeLineDistances();
    root.add(line);
    resources.push(geometry, dashed);

    const map = glyphTexture(letter, color);
    const material = new THREE.SpriteMaterial({ map, depthWrite: false });
    const label = new THREE.Sprite(material);
    label.position.copy(direction).multiplyScalar(length + .16);
    label.scale.setScalar(.36);
    root.add(label);
    resources.push(map, material);
  }
  const geometry = new THREE.SphereGeometry(.032, 12, 8);
  const material = new THREE.MeshBasicMaterial({color: '#536075', depthTest: false, transparent: true, opacity: .8});
  const centre = new THREE.Mesh(geometry, material);
  centre.renderOrder = 1;
  root.add(centre);
  resources.push(geometry, material);
}
