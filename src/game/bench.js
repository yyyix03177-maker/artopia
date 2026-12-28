
import * as THREE from 'three';

export function createBench(room, group, x, z, rotation = 0) {

  const bench = new THREE.Group();

  const wood = '#79563e';
  const darkWood = '#513d30';

  function box(w, h, d, px, py, pz, color) {

    const object = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, d),
      new THREE.MeshStandardMaterial({
        color,
        roughness: 0.9
      })
    );

    object.position.set(px, py, pz);
    bench.add(object);

    return object;
  }

  // 椅座
  box(5, 0.3, 1.8, 0, 1.1, 0, wood);

  // 椅背
  box(5, 1.1, 0.2, 0, 1.8, -0.8, wood);

  // 軟墊
  box(4.8, 0.2, 1.5, 0, 1.35, 0, '#9aabb8');

  // 椅腳
  for (const dx of [-2, 2]) {
    box(0.3, 1, 1.5, dx, 0.5, 0, darkWood);
  }

  // 扶手
  for (const dx of [-2.4, 2.4]) {
    box(0.18, 0.65, 0.18, dx, 1.55, 0.65, wood);
    box(0.25, 0.18, 1.65, dx, 1.9, 0, wood);
  }

  bench.position.set(x, 0, z);
  bench.rotation.y = rotation;

  group.add(bench);

  const forward = new THREE.Vector3(0, 0, 1);

  forward.applyAxisAngle(
    new THREE.Vector3(0, 1, 0),
    rotation
  );

  room.interactables.push({
    name: '坐下休息',

    position: new THREE.Vector3(
      x + forward.x * 1.5,
      0,
      z + forward.z * 1.5
    ),

    action: {
      type: 'bench',

      seat: {
        x,
        y: 1.45,
        z,
        yaw: rotation + Math.PI
      },

      exit: {
        x: x + forward.x * 2.5,
        y: 0,
        z: z + forward.z * 2.5
      }
    }
  });

  return bench;
}
