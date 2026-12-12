import * as THREE from 'three';

const WIDTHS = {
  motorway: 7.8, motorway_link: 5.5,
  trunk: 7.0, trunk_link: 5.2,
  primary: 6.0, primary_link: 4.6,
  secondary: 5.2, secondary_link: 4.2,
  tertiary: 4.2
};

function roadMesh(points, width, material) {
  const vertices = [];
  const indices = [];
  for (let i = 0; i < points.length; i++) {
    const p = points[i];
    const before = points[Math.max(0, i - 1)];
    const after = points[Math.min(points.length - 1, i + 1)];
    const dx = after.x - before.x;
    const dz = after.z - before.z;
    const length = Math.hypot(dx, dz) || 1;
    const nx = -dz / length * width / 2;
    const nz = dx / length * width / 2;
    vertices.push(p.x + nx, 0.035, p.z + nz, p.x - nx, 0.035, p.z - nz);
    if (i > 0) {
      const a = (i - 1) * 2, b = i * 2;
      indices.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return new THREE.Mesh(geometry, material);
}

export async function loadTurkeyRoadNetwork(scene) {
  const response = await fetch('./assets/turkey-roads.json');
  if (!response.ok) throw new Error(`Turkey road data HTTP ${response.status}`);
  const data = await response.json();
  const group = new THREE.Group();
  group.name = 'OpenStreetMap Turkey road network';
  const materials = {
    motorway: new THREE.MeshStandardMaterial({ color: 0x33383b, roughness: .95 }),
    trunk: new THREE.MeshStandardMaterial({ color: 0x3a3d3f, roughness: .96 }),
    primary: new THREE.MeshStandardMaterial({ color: 0x484a49, roughness: .98 }),
    secondary: new THREE.MeshStandardMaterial({ color: 0x575753, roughness: .98 }),
    tertiary: new THREE.MeshStandardMaterial({ color: 0x62615b, roughness: 1 })
  };
  // Local equirectangular projection: the selected corridor fits the current playable scene.
  const project = ([lon, lat]) => ({
    x: (lat - 40.60) * 120,
    z: -(lon - 30.00) * 120
  });
  let count = 0;
  for (const road of data.roads) {
    const category = road.class.startsWith('motorway') ? 'motorway'
      : road.class.startsWith('trunk') ? 'trunk'
      : road.class.startsWith('primary') ? 'primary'
      : road.class.startsWith('secondary') ? 'secondary' : 'tertiary';
    const points = road.points.map(project);
    if (points.length < 2) continue;
    const mesh = roadMesh(points, WIDTHS[road.class] || WIDTHS[category], materials[category]);
    mesh.userData = { osmWayId: road.id, name: road.name, highway: road.class };
    mesh.receiveShadow = true;
    group.add(mesh);
    count++;
  }
  scene.add(group);
  console.info(`Loaded ${count} OpenStreetMap road segments for ${data.region.join(', ')}`);
  const badge = document.createElement('div');
  badge.id = 'map-attribution';
  badge.textContent = 'Harita: © OpenStreetMap katkıcıları · İstanbul–Ankara koridoru';
  document.body.appendChild(badge);
  return { group, count, metadata: data };
}
