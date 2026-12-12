import * as THREE from 'three';

export function createThreeDCockpit(camera) {
  const cabin = new THREE.Group();
  cabin.name = '3D European truck cockpit';
  cabin.visible = false;
  const dark = new THREE.MeshStandardMaterial({ color: 0x171d20, roughness: .72 });
  const trim = new THREE.MeshStandardMaterial({ color: 0x343c40, roughness: .48, metalness: .35 });
  const rubber = new THREE.MeshStandardMaterial({ color: 0x090c0e, roughness: .95 });
  const glass = new THREE.MeshPhysicalMaterial({ color: 0x7898a5, roughness: .16, metalness: .12, transparent: true, opacity: .24 });
  const screen = new THREE.MeshStandardMaterial({ color: 0x172a2c, emissive: 0x0b5551, emissiveIntensity: .65, roughness: .3 });
  const chrome = new THREE.MeshStandardMaterial({ color: 0xaab4b7, metalness: .82, roughness: .22 });
  const amber = new THREE.MeshStandardMaterial({ color: 0xffc56b, emissive: 0x8b4a10, emissiveIntensity: .5 });
  const add = (geometry, material, position, rotation = null) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(...position);
    if (rotation) mesh.rotation.set(...rotation);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    cabin.add(mesh);
    return mesh;
  };
  // Deep wrap-around dashboard and instrument binnacle.
  add(new THREE.BoxGeometry(2.75, .36, .62), dark, [0, -.86, -1.62]);
  add(new THREE.BoxGeometry(2.55, .14, .42), trim, [0, -.64, -1.72]);
  add(new THREE.BoxGeometry(.92, .34, .28), dark, [0, -.48, -1.78]);
  add(new THREE.BoxGeometry(.56, .24, .035), screen, [0, -.48, -1.625]);
  add(new THREE.BoxGeometry(.38, .13, .035), screen, [.82, -.72, -1.48]);
  // Steering wheel with hub, spokes and textured rim.
  add(new THREE.TorusGeometry(.39, .045, 12, 48), rubber, [-.55, -.58, -1.08]);
  add(new THREE.CylinderGeometry(.105, .105, .07, 24), trim, [-.55, -.58, -1.08], [Math.PI / 2, 0, 0]);
  add(new THREE.BoxGeometry(.055, .68, .055), chrome, [-.55, -.58, -1.075]);
  add(new THREE.BoxGeometry(.68, .05, .05), chrome, [-.55, -.58, -1.075]);
  add(new THREE.BoxGeometry(.18, .12, .045), dark, [-.55, -.58, -1.02]);
  // Three illuminated instrument dials.
  for (const [x, y, radius] of [[-.18, -.47, .105], [.08, -.47, .105], [.34, -.47, .105]]) {
    add(new THREE.CylinderGeometry(radius, radius, .025, 32), rubber, [x, y, -1.60], [Math.PI / 2, 0, 0]);
    add(new THREE.CircleGeometry(radius * .78, 32), amber, [x, y, -1.581]);
  }
  // Windscreen frame, A-pillars, side window edges and door cards.
  for (const x of [-1.34, 1.34]) {
    add(new THREE.BoxGeometry(.10, 1.35, .13), trim, [x, -.02, -3.65], [0, 0, x < 0 ? -.12 : .12]);
    add(new THREE.BoxGeometry(.12, .72, .15), dark, [x, -.78, -1.95]);
    add(new THREE.BoxGeometry(.06, .06, 1.35), chrome, [x * .96, .55, -3.62]);
  }
  add(new THREE.BoxGeometry(2.58, .08, .12), trim, [0, .64, -3.62]);
  add(new THREE.PlaneGeometry(2.45, 1.08), glass, [0, .02, -3.70]);
  // Side mirrors with reflective faces and support arms.
  for (const side of [-1, 1]) {
    add(new THREE.BoxGeometry(.06, .06, .55), chrome, [side * 1.42, .17, -2.6], [0, side * .18, 0]);
    add(new THREE.BoxGeometry(.28, .42, .12), dark, [side * 1.52, .28, -2.88]);
    add(new THREE.BoxGeometry(.23, .35, .025), glass, [side * 1.52, .28, -2.805]);
    add(new THREE.BoxGeometry(.34, .12, .24), dark, [side * 1.27, -.92, -1.2]);
  }
  // Gear selector, cup holder, vents and tactile console switches.
  add(new THREE.BoxGeometry(.32, .18, .48), dark, [.78, -.86, -1.12]);
  add(new THREE.CylinderGeometry(.045, .06, .28, 16), chrome, [.78, -.63, -1.1]);
  add(new THREE.SphereGeometry(.09, 16, 12), rubber, [.78, -.48, -1.1]);
  for (let i = 0; i < 5; i++) add(new THREE.BoxGeometry(.16, .025, .035), chrome, [.84 + i * .07, -.53, -1.59]);
  add(new THREE.CylinderGeometry(.12, .12, .045, 24), dark, [1.02, -.85, -1.2]);
  camera.add(cabin);
  return cabin;
}
