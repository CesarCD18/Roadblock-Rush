import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export async function createCityTrack(scene, collisionWorld) {
    const loader = new GLTFLoader();

    // Carga el modelo de los obstaculos
    const [cityGLTF, obstaclesGLTF] = await Promise.all([
        loader.loadAsync('./assets/models/city/city.glb'),
        loader.loadAsync(
            './assets/models/obstacles/City_Obst.glb'
        )
    ]);

    const city = cityGLTF.scene;
    city.name = 'Roadblock Rush City';

    const obstacles = obstaclesGLTF.scene;
    obstacles.name = 'City Obstacles';

    scene.add(city);
    scene.add(obstacles);

    collisionWorld.registerCityObstacles(obstacles);

    console.log(
        'Obstáculos de Blender cargados:',
        obstacles
    );
    return city;
}