// ROADBLOCK RUSH - NIVEL 1

export const level1 = {

    name: 'Circuito urbano - Nivel 1',

    // Posición inicial del BMW
    start: {
        x: 32.12,
        y: 0,
        z: 146.10,
        rotation: 0
    },

    timeLimit: 60,

    // Radio provisional de detección
    checkpointRadius: 8,

    // Checkpoints en orden
    checkpoints: [
        { x: 32.12, y: 0, z: 61.40 },
        { x: -68.18, y: 0, z: 58.47 },
        { x: -69.13, y: 0, z: -9.28 },
        { x: 137.68, y: 0, z: -11.52 },
        { x: 139.92, y: 0, z: -168.82 },
        { x: 92.81, y: 0, z: -171.01 }
    ],

    // Puntos de referencia para anticipar las curvas
    turnPoints: [
        { x: 31.19, z: 58.63, direction: 'left' },
        { x: -69.81, z: 59.94, direction: 'right' },
        { x: -70.83, z: -11.35, direction: 'right' },
        { x: 140.55, z: -10.44, direction: 'left' },
        { x: 141.07, z: -171.23, direction: 'left' },
        { x: 90.18, z: -171.84, direction: 'left' }
    ],

    // Meta
    finish: {
        x: 90.03,
        y: 0,
        z: 137.73
    }
};