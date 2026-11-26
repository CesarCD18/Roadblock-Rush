import * as THREE from 'three';
import { CollisionWorld } from './physics/CollisionWorld.js';
import { saveResult, formatTime } from './core/Progress.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
//import { createTestTrack } from './levels/TestTrack.js';
import { level1 } from './levels/Level1.js';
import { CheckpointManager } from './core/CheckpointManager.js';
import { RaceTimer } from './core/RaceTimer.js';

import { createCityTrack } from './levels/CityTrack.js';
import { CheckpointMarker } from './core/CheckpointMarker.js';

import { level2 } from './levels/Level2.js';
import { createDesertTrack } from './levels/DesertTrack.js';

const levelNumber =
    new URLSearchParams(window.location.search).get('level') === '2'
        ? 2
        : 1;

const collisionWorld = new CollisionWorld();
let raceReady = false;
let raceStarted = false;
let raceCountdownValue = 3;
let raceCountdownElapsed = 0;
let startSignalRemaining = 0;
const currentLevel = levelNumber === 2 ? level2 : level1;

const scene = new THREE.Scene();

// Cielo panorámico
const skyLoader = new THREE.TextureLoader();

skyLoader.load(
    './assets/textures/sky.webp',
    (texture) => {
        texture.mapping = THREE.EquirectangularReflectionMapping;
        texture.colorSpace = THREE.SRGBColorSpace;

        scene.background = texture;
        scene.environment = texture;
    },
    undefined,
    (error) => {
        console.error('Error al cargar el cielo:', error);
    }
);

// Llamamos a la pista
const trackReady = (
    levelNumber === 2
        ? createDesertTrack(scene, currentLevel)
        : createCityTrack(scene, collisionWorld)
).then((world) => {
    collisionWorld.setWorld(world, currentLevel, levelNumber);
    return world;
});

const obstaclesReady =
    collisionWorld.load(scene, currentLevel, levelNumber);

trackReady.catch(() => {});

// Evita rechazos sin gestionar mientras termina de cargar el BMW.
obstaclesReady.catch(() => {});

// Llamamos al checkpoint
const checkpointManager = new CheckpointManager(currentLevel);

const marker = new CheckpointMarker(scene);
let lastMarkerIndex = -1;

function updateMarker() {

    const index = checkpointManager.currentCheckpoint;
    
    if (index === lastMarkerIndex) return;
    lastMarkerIndex = index;

    if (index < currentLevel.checkpoints.length) {
        marker.setTarget(currentLevel.checkpoints[index], false);   
    } else {
        marker.setTarget(currentLevel.finish, true);                
    }
}


// Llamamos al cronometro N1
const raceTimer = new RaceTimer(currentLevel.timeLimit);
const raceIntro = document.getElementById('race-intro');
const raceCountdownElement = document.getElementById('race-countdown');

const raceTimeElement = document.getElementById('race-time');

const checkpointCountElement = document.getElementById('checkpoint-count');

const speedElement = document.getElementById('speed-value');

// Elementos del sistema de navegación
const navigationDistance = document.getElementById('navigation-distance');
const navigationTarget = document.getElementById('navigation-target');

const navigationArrow = document.getElementById('navigation-arrow');

// Elementos de la pantalla de resultado
const resultScreen = document.getElementById('result-screen');
const resultTitle = document.getElementById('result-title');
const resultMessage = document.getElementById('result-message');
const resultTime = document.getElementById('result-time');
const retryButton = document.getElementById('retry-button');
const nextLevelButton = document.getElementById('next-level-button');

nextLevelButton.addEventListener('click', () => {
    if (!checkpointManager.finished || levelNumber !== 1) return;

    const url = new URL(window.location.href);
    url.searchParams.set('level', '2');
    window.location.href = url.href;
});

// Control para mostrar el resultado una sola vez
let resultShown = false;

//Pista de prueba
//createTestTrack(scene);

const camera = new THREE.PerspectiveCamera(
    60,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
);
camera.position.set(0, 3, 7);

const renderer = new THREE.WebGLRenderer({
    antialias: true
});

renderer.outputColorSpace = THREE.SRGBColorSpace;

// Controla mejor las altas luces y conserva detalle en la carrocería.
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;

renderer.setSize(
    window.innerWidth,  // Tamaño de la pantalla
    window.innerHeight  // Tamaño de la pantalla
);

document.body.appendChild(renderer.domElement);

const ambientLight = new THREE.HemisphereLight(
    0xffffff,
    0x59616b,
    1.5
);

scene.add(ambientLight);

const sunLight = new THREE.DirectionalLight(
    0xffffff,
    2.5
);

sunLight.position.set(5, 12, 8);

scene.add(sunLight);

// Luz de relleno para que el auto conserve detalle en las zonas oscuras.
const fillLight = new THREE.DirectionalLight(0xc9e4ff, 0.85);
fillLight.position.set(-8, 6, -5);
scene.add(fillLight);

function beginRaceCountdown() {
    raceReady = true;
    raceStarted = false;
    raceCountdownValue = 3;
    raceCountdownElapsed = 0;
    startSignalRemaining = 0;
    raceTimer.reset();
    raceCountdownElement.textContent = '3';
    raceIntro.classList.remove('go');
    raceIntro.hidden = false;
    document.getElementById('loading').hidden = true;
}

function updateRaceCountdown(delta) {
    if (!raceReady || raceStarted) return;

    raceCountdownElapsed += delta;
    if (raceCountdownElapsed < 1) return;

    raceCountdownElapsed -= 1;

    if (raceCountdownValue > 1) {
        raceCountdownValue -= 1;
        raceCountdownElement.textContent = String(raceCountdownValue);
        raceCountdownElement.classList.remove('countdown-pop');
        void raceCountdownElement.offsetWidth;
        raceCountdownElement.classList.add('countdown-pop');
        return;
    }

    raceStarted = true;
    raceTimer.start();
    raceCountdownElement.textContent = '¡EMPIEZA!';
    raceIntro.classList.add('go');
    raceCountdownElement.classList.remove('countdown-pop');
    void raceCountdownElement.offsetWidth;
    raceCountdownElement.classList.add('countdown-pop');
    startSignalRemaining = 0.75;

    // No conservar aceleración que el jugador haya mantenido durante la cuenta.
    for (const key in keys) keys[key] = false;
}

// Creamos un suelo de prueba
const geometry = new THREE.PlaneGeometry(150, 150);

const material = new THREE.MeshStandardMaterial({
    color: 0x347a35,
    side: THREE.DoubleSide
});

const ground = new THREE.Mesh(geometry, material);

// Rotamos el suelo para que quede horizontal
ground.rotation.x = -Math.PI / 2;

//scene.add(ground);

// Creamos el cargador de modelos 3D.
const loader = new GLTFLoader();

// Modelo 3D de la meta
let finishLine = null;

loader.load(
    './assets/models/city/meta.glb',
    (gltf) => {
        finishLine = gltf.scene;
        finishLine.name = 'FinishLine';

        // Ubicación de la meta del nivel 1
        finishLine.position.set(
            currentLevel.finish.x,
            currentLevel.finish.y + 0.2,
            currentLevel.finish.z + -10
        );

        finishLine.rotation.set(0, 0, 0);

        // Oculta hasta completar todos los checkpoints
        finishLine.visible = false;

        scene.add(finishLine);

        console.log('Meta 3D cargada correctamente:', finishLine);
    },
    undefined,
    (error) => {
        console.error('Error al cargar la meta:', error);
    }
);

// Variable donde guardaremos el modelo del BMW.
let car;

const keys = {};

// Detectamos cuando el jugador presiona una tecla
window.addEventListener('keydown', (event) => {
    keys[event.key.toLowerCase()] = true;
});

window.addEventListener('blur', () => { for (const key in keys) keys[key] = false; });
window.addEventListener('keyup', (event) => {
    keys[event.key.toLowerCase()] = false;
});

let speed = 0;

// Configuración del movimiento
const acceleration = 8;
const braking = 12;
const friction = 4;

const maxSpeed = 25;
const maxReverseSpeed = -6;

// Velocidad de giro del vehículo
const turnSpeed = 1.8;

// Reloj para calcular el tiempo entre fotogramas
const clock = new THREE.Clock();

function updateCar(delta) {

    // Si el BMW todavía no ha cargado, no hacemos nada
    if (!car) return;

    collisionWorld.update(delta, car);
    const previousPosition = car.position.clone();
    const previousRotation = car.rotation.y;

    if (keys['w'] || keys['arrowup']) {speed += acceleration * delta;}

    if (keys['s'] || keys['arrowdown']) {speed -= braking * delta;}

    // El coche pierde velocidad cuando no aceleramos ni frenamos
    if (!keys['w'] && !keys['arrowup'] && !keys['s'] && !keys['arrowdown']) {

        if (speed > 0) {
            speed = Math.max(0, speed - friction * delta);
        }
        if (speed < 0) {
            speed = Math.min(0, speed + friction * delta);
        }
    }

    // Limitamos la velocidad máxima y la marcha atrás
    speed = THREE.MathUtils.clamp(
        speed,
        maxReverseSpeed,
        maxSpeed
    );

    if (Math.abs(speed) > 0.1) {

        // Al retroceder, el sentido de giro se invierte
        const direction = Math.sign(speed);

        if (keys['a'] || keys['arrowleft']) {
            car.rotation.y += turnSpeed * delta * direction;
        }

        if (keys['d'] || keys['arrowright']) {
            car.rotation.y -= turnSpeed * delta * direction;
        }
    }

    // Mostrar la posición para el checkpoint
    if (keys['p']) {

        const x = car.position.x.toFixed(2);
        const y = car.position.y.toFixed(2);
        const z = car.position.z.toFixed(2);

        console.log(
            `Checkpoint: { x: ${x}, y: ${y}, z: ${z} }`
        );

        console.log(
            `Rotación BMW: ${car.rotation.y.toFixed(2)}`
        );

        // Evita que se repita mientras mantenemos presionada P
        keys['p'] = false;
    }

    const forward = new THREE.Vector3(0, 0, -1);
    forward.applyQuaternion(car.quaternion);

    const distance = speed * delta;

    const steps = Math.max(
        1,
        Math.ceil(Math.abs(distance) / 0.2)
    );

    const stepDistance = distance / steps;
    let collided = false;

    for (let i = 0; i < steps; i++) {
        const stepStart = car.position.clone();

        car.position.addScaledVector(forward, stepDistance);

        if (collisionWorld.collides(car, stepStart)) {
            collided = true;
            break;
        }
    }

    if (collided) {
        car.position.copy(previousPosition);
        car.rotation.y = previousRotation;

        if (collisionWorld.hit(car)) {
            speed *= 0.25;
        } else {
            speed *= Math.exp(-8 * delta);
        }
    }
}

function updateCamera(delta) {

    if (!car) return;

    const offset = new THREE.Vector3(0, 3, 7);
    // Adaptamos a la posición del coche
    offset.applyQuaternion(car.quaternion);

    // Sumamos la posición actual del vehículo
    const desiredPosition = car.position.clone().add(offset);

    // Movimiento suave de la cámara
    const smoothness = 1 - Math.exp(-5 * delta);

    camera.position.lerp(desiredPosition, smoothness);

    const target = car.position.clone();
    target.y += 1;

    camera.lookAt(target);
}



// Cargamos el modelo desde la carpeta assets.
loader.load(
    './assets/models/cars/bmw_m4.glb',

    // Esta función se ejecuta cuando el modelo termina de cargar.
    (gltf) => {
        car = gltf.scene;
        car.name = 'BMW M4 CSL';

        // Posición y orientación inicial del nivel seleccionado
        const start = currentLevel.start;

        car.position.set(start.x, start.y, start.z);
        car.rotation.y = start.rotation;

        car.scale.setScalar(1);
        car.traverse((object) => {
            if (!object.isMesh) return;

            const materials = Array.isArray(object.material)
                ? object.material
                : [object.material];

            for (const material of materials) {
                if (!/^car[_ .-]?paint/i.test(material.name || '')) continue;

                material.metalness = 0.62;
                material.roughness = 0.24;
                material.envMapIntensity = 1.2;
                material.needsUpdate = true;
            }
        });

        scene.add(car);

        Promise.all([trackReady, obstaclesReady])
            .then(beginRaceCountdown)
            .catch((error) => {
                console.error('Error al preparar la carrera:', error);
                document.getElementById('loading').hidden = true;
                resultShown = true;
                resultTitle.textContent = 'ERROR DE CARGA';
                resultMessage.textContent = 'No se pudo cargar el escenario.';
                resultTime.textContent = '';
                resultScreen.classList.remove('hidden');
            });

        camera.lookAt(car.position);
        console.log('BMW cargado correctamente:', car);
    },
    undefined,
    (error) => {
        console.error('Error al cargar el BMW:', error);
        document.getElementById('loading').textContent = 'No se pudo cargar el BMW. Recarga la página para reintentar.';
    }
);

// Mostrar pantalla de victoria o derrota
function showResult(victory) {

    if (resultShown) return;

    resultShown = true;

    nextLevelButton.hidden = !(victory && levelNumber === 1);

    // Detener el cronómetro
    raceTimer.stop();

    // Detener el vehículo
    speed = 0;
    if (car) car.visible = true;
    document.getElementById('impact-message').hidden = true;

    // Cambiar entre diseño azul y rojo
    resultScreen.classList.toggle('defeat', !victory);

    if (victory) {

        resultTitle.textContent = levelNumber === 2 ? '¡DESAFÍO COMPLETADO!' : '¡VICTORIA!';
        resultMessage.textContent = `¡Nivel ${levelNumber} completado!`;

        const elapsed = currentLevel.timeLimit - raceTimer.timeRemaining;
        const result = saveResult(levelNumber, elapsed, currentLevel.timeLimit);
        resultTime.textContent = `Tu tiempo: ${formatTime(elapsed)} · Récord: ${formatTime(result.best)}`;
        document.getElementById('result-medal').textContent = `${result.medal.toUpperCase()}${result.isBest ? ' · NUEVO RÉCORD' : ''}`;
        if (levelNumber === 2) {
            document.getElementById('final-summary').textContent = result.summary;
        }

    } else {

        resultTitle.textContent = 'DEFEAT';
        resultMessage.textContent = '¡Se agotó el tiempo!';

        resultTime.textContent = 'Tiempo restante: 00:00';
    }

    // Mostrar la pantalla
    resultScreen.classList.remove('hidden');
}

// Botón para reiniciar el nivel
retryButton.addEventListener('click', () => {
    window.location.reload();
});

// Calcular la distancia de anticipación según la velocidad
function getWarningDistance() {

    const speedKmH = Math.abs(speed) * 3.6;

    if (speedKmH > 60) {
        return 65;
    }

    if (speedKmH > 30) {
        return 40;
    }

    return 20;
}

// Bucle principal de animación
function animate() {
    requestAnimationFrame(animate);
    const delta = Math.min(clock.getDelta(), 0.05);

    updateRaceCountdown(delta);

    if (raceStarted) raceTimer.update(delta);

    if (startSignalRemaining > 0) {
        startSignalRemaining = Math.max(0, startSignalRemaining - delta);
        if (startSignalRemaining === 0) {
            raceIntro.hidden = true;
            raceIntro.classList.remove('go');
            raceCountdownElement.classList.remove('countdown-pop');
        }
    }

    if (raceTimeElement) {
        raceTimeElement.textContent = raceTimer.getFormattedTime();

        // Cambiar a rojo cuando queden 10 segundos o menos
        if (raceTimer.timeRemaining <= 10) {
            raceTimeElement.style.color = '#ff4444';
        }
    }

    // Mostrar checkpoints completados
    if (checkpointCountElement) {
        checkpointCountElement.textContent =
            `${checkpointManager.currentCheckpoint}/${currentLevel.checkpoints.length}`;
    }

    // Navegación y anticipación de curvas
    if (car && navigationArrow && navigationDistance && navigationTarget) {

        const checkpointIndex = checkpointManager.currentCheckpoint;
        const totalCheckpoints = currentLevel.checkpoints.length;

        // Objetivo actual de la carrera
        const target = checkpointIndex < totalCheckpoints
            ? currentLevel.checkpoints[checkpointIndex]
            : currentLevel.finish;

        // Distancia al objetivo
        const dx = target.x - car.position.x;
        const dz = target.z - car.position.z;

        const distance = Math.hypot(dx, dz);

        // Punto de giro correspondiente al checkpoint actual
        const turnPoint = currentLevel.turnPoints[checkpointIndex];

        // Valores predeterminados
        let arrowSymbol = '↑';
        let displayedDistance = distance;

        if (turnPoint && turnPoint.direction !== 'straight') {

            const turnDx = turnPoint.x - car.position.x;
            const turnDz = turnPoint.z - car.position.z;

            const turnDistance = Math.hypot(turnDx, turnDz);

            const warningDistance = getWarningDistance();

            // Dirección en la que debe salir el BMW después del giro
            const nextTarget = checkpointIndex + 1 < totalCheckpoints
                ? currentLevel.checkpoints[checkpointIndex + 1]
                : currentLevel.finish;

            const nextDx = nextTarget.x - turnPoint.x;
            const nextDz = nextTarget.z - turnPoint.z;

            const nextAngle = Math.atan2(nextDx, -nextDz);

            // Diferencia entre la orientación del BMW y el siguiente tramo
            const headingDifference = Math.atan2(
                Math.sin(car.rotation.y - nextAngle),
                Math.cos(car.rotation.y - nextAngle)
            );

            // Consideramos completado el giro cuando el BMW está orientado aproximadamente hacia el siguiente tramo
            const turnCompleted = Math.abs(headingDifference) < 0.35;

            // Mostrar la curva únicamente si está cerca y el BMW todavía no ha completado el giro
            if (turnDistance <= warningDistance && !turnCompleted) {

                arrowSymbol = turnPoint.direction === 'left'
                    ? '↰'
                    : '↱';

                displayedDistance = turnDistance;
            }
        }

        // Detectar si el BMW sobrepasó el checkpoint obligatorio
        const checkpointMissed =
            checkpointManager.updateNavigationWarning(car.position);

        // Activar o desactivar el color rojo
        navigationArrow.classList.toggle('return-warning', checkpointMissed);

        // Cambiar el diseño de la flecha según la dirección
        navigationArrow.classList.remove('turn-left', 'turn-right');

        if (arrowSymbol === '↰') {
            navigationArrow.classList.add('turn-left');
        } else if (arrowSymbol === '↱') {
            navigationArrow.classList.add('turn-right');
        }

        if (arrowSymbol === '↑' || checkpointMissed) {

            // Dirección real del objetivo respecto al BMW
            const targetAngle = Math.atan2(-dx, -dz);

            let angleDifference = car.rotation.y - targetAngle;

            angleDifference = Math.atan2(
                Math.sin(angleDifference),
                Math.cos(angleDifference)
            );

            navigationArrow.style.transform =
                `rotate(${angleDifference}rad)`;

        } else {

            // Mantener la flecha de giro sin rotación adicional
            navigationArrow.style.transform = 'rotate(0deg)';
        }

        // Actualizar distancia
        navigationDistance.textContent =
            `${Math.round(displayedDistance)} m`;

        // Actualizar checkpoint o meta
        navigationTarget.textContent = checkpointMissed
            ? 'REGRESA AL CHECKPOINT'
            : checkpointIndex < totalCheckpoints
                ? `CHECKPOINT ${checkpointIndex + 1}/${totalCheckpoints}`
                : 'META';
    }

    // Comprobar si terminó la carrera
    if (raceStarted && !resultShown && !raceTimer.timeUp && !checkpointManager.finished) {

        //Hacer funcionar el cronometro
        updateCar(delta);

        if (car) {
            checkpointManager.update(car.position);
            updateMarker();

            if (
                finishLine &&
                checkpointManager.currentCheckpoint === currentLevel.checkpoints.length
            ) {
                finishLine.visible = true;
            }
        }
    }

    // Detener el cronómetro cuando se alcanza la meta
    if (checkpointManager.finished) {
        raceTimer.stop();
    }

    // Comprobar victoria o derrota
    if (checkpointManager.finished) {

        showResult(true);

    } else if (raceTimer.timeUp) {

        showResult(false);
    }

    if (speedElement) {
        speedElement.textContent = Math.round(Math.abs(speed) * 3.6);
    }

    // Ocultar el marcador al terminar la carrera
    if (checkpointManager.finished || raceTimer.timeUp) {
    marker.hide();
    }

    marker.update(clock.elapsedTime);   

    updateCamera(delta);
    renderer.render(scene, camera);
}

// Iniciamos la animación
animate();

// Adaptamos la escena cuando cambia el tamaño de la ventana
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();

    renderer.setSize(
        window.innerWidth,
        window.innerHeight
    );
});
