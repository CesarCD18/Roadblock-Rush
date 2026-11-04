import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';


export function createDesertTrack(scene, level) {

    const loader = new GLTFLoader();

    return new Promise((resolve, reject) => {

        loader.load(
            level.world,

            (gltf) => {
                const world = gltf.scene;
                world.name = 'Desierto';

                scene.add(world);

                console.log('Desierto cargado correctamente:', world);
                resolve(world);
            },

            undefined,

            (error) => {
                console.error('Error al cargar el desierto:', error);
                reject(error);
            }
        );
    });
}
