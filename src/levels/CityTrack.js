import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export function createCityTrack(scene) {

    const loader = new GLTFLoader();

    loader.load(
        './assets/models/city/city.glb',

        (gltf) => {
            const city = gltf.scene;

            // Nombre del escenario
            city.name = 'Roadblock Rush City';

            // Posición inicial
            city.position.set(0, 0, 0);

            // Escala provisional
            city.scale.setScalar(1);

            // Agregamos la ciudad a la escena
            scene.add(city);

            console.log('Ciudad cargada correctamente:', city);
        },

        undefined,

        (error) => {
            console.error('Error al cargar la ciudad:', error);
        }
    );
}