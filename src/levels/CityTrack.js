import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
export async function createCityTrack(scene) {
    const gltf = await new GLTFLoader().loadAsync('./assets/models/city/city.glb');
    gltf.scene.name = 'Roadblock Rush City';
    scene.add(gltf.scene);
    return gltf.scene;
}