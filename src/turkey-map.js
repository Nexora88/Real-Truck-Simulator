import * as THREE from 'three';

const WIDTHS = {
  motorway: 3.6, motorway_link: 2.7,
  trunk: 3.4, trunk_link: 2.7,
  primary: 3.1, primary_link: 2.6,
  secondary: 2.8, secondary_link: 2.4,
  tertiary: 2.3
};

function appendRoad(buffers, points, width) {
  const base = buffers.vertices.length / 3;
  for (let i = 0; i < points.length; i++) {
    const p = points[i];
    const before = points[Math.max(0, i - 1)];
    const after = points[Math.min(points.length - 1, i + 1)];
    const dx = after.x - before.x;
    const dz = after.z - before.z;
    const length = Math.hypot(dx, dz) || 1;
    const nx = -dz / length * width / 2;
    const nz = dx / length * width / 2;
    buffers.vertices.push(p.x + nx, 0.035, p.z + nz, p.x - nx, 0.035, p.z - nz);
    if (i > 0) {
      const a = base + (i - 1) * 2, b = base + i * 2;
      buffers.indices.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }
}

function buildRoadMesh(buffers, material) {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(buffers.vertices, 3));
  geometry.setIndex(buffers.indices);
  geometry.computeVertexNormals();
  const mesh = new THREE.Mesh(geometry, material);
  mesh.frustumCulled = true;
  mesh.receiveShadow = true;
  return mesh;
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
  // About 0.39 world units per real metre; route begins at the Istanbul city centre.
  const project = ([lon, lat]) => ({
    x: (lat - 41.0082) * 430,
    z: -(lon - 28.9784) * 430
  });
  const buffers = Object.fromEntries(Object.keys(materials).map(key => [key, { vertices: [], indices: [] }]));
  let count = 0;
  for (const road of data.roads) {
    const category = road.class.startsWith('motorway') ? 'motorway'
      : road.class.startsWith('trunk') ? 'trunk'
      : road.class.startsWith('primary') ? 'primary'
      : road.class.startsWith('secondary') ? 'secondary' : 'tertiary';
    const points = road.points.map(project);
    if (points.length < 2) continue;
    appendRoad(buffers[category], points, WIDTHS[road.class] || WIDTHS[category]);
    count++;
  }
  // Merge all OSM ways by road class: five draw calls instead of ~100,000.
  for (const category of Object.keys(buffers)) {
    if (buffers[category].indices.length) group.add(buildRoadMesh(buffers[category], materials[category]));
  }

  let routeCurve = null;
  let routeLengthMeters = 0;
  if (data.route?.points?.length >= 2) {
    const routePoints = data.route.points.map(([lon, lat]) => {
      const p = project([lon, lat]);
      return new THREE.Vector3(p.x, 0.10, p.z);
    });
    routeCurve = new THREE.CatmullRomCurve3(routePoints, false, 'centripetal');
    routeLengthMeters = Number(data.route.distance_m) || 0;
    const routeLine = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(routeCurve.getPoints(Math.max(300, routePoints.length * 2))),
      new THREE.LineDashedMaterial({ color: 0xf3c96c, dashSize: 1.5, gapSize: 1.1, transparent: true, opacity: .9 })
    );
    routeLine.computeLineDistances();
    routeLine.frustumCulled = false;
    group.add(routeLine);
  }

  scene.add(group);
  console.info(`Loaded ${count} OSM road segments; route ${data.route?.name || 'not available'}`);
  const badge = document.createElement('div');
  badge.id = 'map-attribution';
  badge.textContent = 'Harita: © OpenStreetMap katkıcıları · ODbL-1.0 · İstanbul–Ankara';
  document.body.appendChild(badge);
  return { group, count, metadata: data, routeCurve, routeLengthMeters };
}
