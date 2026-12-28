
import * as THREE from 'three';

export function createSceneManager(scene, player) {

  const scenes = {};
  let currentScene = null;

  function register(name, builder) {
    scenes[name] = builder;
  }

  function goTo(name) {

    if (!scenes[name]) {
      console.error('找不到場景：', name);
      return;
    }

    if (currentScene) {
      scene.remove(currentScene.group);

      currentScene.group.traverse(object => {
        if (object.isMesh) {
          object.geometry?.dispose();

          const materials = Array.isArray(object.material)
            ? object.material
            : [object.material];

          materials.forEach(material => material?.dispose());
        }
      });
    }

    const group = new THREE.Group();
    scene.add(group);

    const result = scenes[name](group);

    currentScene = {
      name,
      group,
      interactables: result.interactables || [],
      update: result.update || (() => {})
    };

    player.position.set(0, 0, 10);

    document.getElementById('game-panel').style.display = 'none';
    document.getElementById('interaction-hint').style.display = 'none';
  }

  function getInteractables() {
    return currentScene?.interactables || [];
  }

  function update() {
    currentScene?.update();
  }

  return {
    register,
    goTo,
    getInteractables,
    update
  };
}
