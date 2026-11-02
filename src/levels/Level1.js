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

    // Margen permitido desde el centro del recorrido
    corridorWidth: 15,

    // Distancia para recuperar el estado normal
    corridorRecoveryWidth: 12,

    // Checkpoints
    checkpoints: [
        { x: 32.12, y: 0, z: 61.40 },
        { x: -68.18, y: 0, z: 58.47 },
        { x: -69.13, y: 0, z: -9.28 },
        { x: 137.68, y: 0, z: -11.52 },
        { x: 139.92, y: 0, z: -168.82 },
        { x: 92.81, y: 0, z: -171.01 }
    ],

    // Para anticipar curvas
    turnPoints: [
        { x: 31.19, z: 58.63, direction: 'left' },
        { x: -69.81, z: 59.94, direction: 'right' },
        { x: -70.83, z: -11.35, direction: 'right' },
        { x: 140.55, z: -10.44, direction: 'left' },
        { x: 141.07, z: -171.23, direction: 'left' },
        { x: 90.18, z: -171.84, direction: 'left' }
    ],

    // Esto es para el pasadiso
    routePoints: [
        { x: 32.12, z: 146.10 },   // Inicio
        { x: 31.19, z: 58.63 },    // Curva 1
        { x: -69.81, z: 59.94 },   // Curva 2
        { x: -70.83, z: -11.35 },  // Curva 3
        { x: 140.55, z: -10.44 },  // Curva 4
        { x: 141.07, z: -171.23 }, // Curva 5
        { x: 90.18, z: -171.84 },  // Curva 6
        { x: 90.03, z: 157.73 }    // Meta
    ],

    // Meta
    finish: {
        x: 90.03,
        y: 0,
        z: 147.73
    }
};