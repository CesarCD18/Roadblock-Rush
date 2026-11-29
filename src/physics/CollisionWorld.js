import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { Arbusto } from './Arbusto.js'
import { OBB } from 'three/addons/math/OBB.js';

// Obstáculos pequeños: colisión sólida, pérdida de velocidad y parpadeo del BMW.
export class CollisionWorld {
    constructor() {
        this.boxes = [];
        this.moving = [];
        this.cooldown = 0;
        this.flash = 0;

        this.cityBoundary = null;

        this.ray = new THREE.Raycaster();

        // Superficies permitidas del nivel 1.
        this.cityGround = [];

        // Rayo independiente del que detecta fachadas.
        this.groundRay = new THREE.Raycaster(
            new THREE.Vector3(),
            new THREE.Vector3(0, -1, 0),
            0,
            2
        );

        this.groundHits = [];

        this.groundTolerance = [
            [0, 0],
            [0.15, 0],
            [-0.15, 0],
            [0, 0.15],
            [0, -0.15]
        ];

        this.groundSamples = [
            [0, 0],
            [0.7, 0],
            [-0.7, 0],
            [0, 0.7],
            [0, -0.7]
        ];

        this.cityObstacles = [];
        this.carObstacleSphere = new THREE.Sphere(
            new THREE.Vector3(),
            0.85
        );
    }

    setWorld(world, level, number) {
        this.world = world; this.level = level; this.number = number;
        this.cityMeshes = [];
        world.updateMatrixWorld(true);
        if (number === 1) world.traverse(mesh => {
            if (mesh.isMesh) this.cityMeshes.push({mesh,box:new THREE.Box3().setFromObject(mesh)});
        });

        this.cityGround = [];
        this.cityBoundary = null;

        if (number === 1) {
            this.registerCityGround(world);
            this.buildCityBoundary();
        }
    }

    // Registrar las superficies de pistas
    registerCityGround(world) {
        this.cityGround = [];

        world.updateMatrixWorld(true);

        world.traverse((mesh) => {
            if (!mesh.isMesh) return;

            let current = mesh;
            let belongsToRoad = false;

            while (current && current !== world) {
                if (/^Road_/i.test(current.name)) {
                    belongsToRoad = true;
                    break;
                }
                current = current.parent;
            }

            const materials = Array.isArray(mesh.material)
                ? mesh.material
                : [mesh.material];

            const belongsToGrass = materials.every(material =>
                /^Cesped_verde_profundo(?:\.\d+)?$/i.test(
                    material.name
                )
            );

            if (!belongsToRoad && !belongsToGrass) return;

            const box = new THREE.Box3().setFromObject(mesh);

            if (box.isEmpty()) return;

            if (box.min.y < -0.4 || box.max.y > 0.6) return;

            this.cityGround.push({ mesh, box });
        });

        if (this.cityGround.length === 0) {
            throw new Error(
                'No se encontraron pistas ni césped para calcular el perímetro.'
            );
        }

        console.log(
            'Superficies de pistas y césped:',
            this.cityGround.length
        );
    }

    registerCityObstacles(root) {
        this.cityObstacles = [];

        root.updateWorldMatrix(true, true);

        // Cada hijo principal del archivo es un conjunto:
        // Barrera, Conos o Llantas.
        for (const object of root.children) {
            if (!/^(Barrera|Conos|Llantas)/i.test(object.name)) {
                continue;
            }

            const inverse = object.matrixWorld.clone().invert();
            const localBounds = new THREE.Box3();
            const meshBounds = new THREE.Box3();
            const relativeMatrix = new THREE.Matrix4();

            object.traverse((mesh) => {
                if (!mesh.isMesh) return;

                if (!mesh.geometry.boundingBox) {
                    mesh.geometry.computeBoundingBox();
                }

                // Calcular los límites en coordenadas del conjunto.
                relativeMatrix.multiplyMatrices(
                    inverse,
                    mesh.matrixWorld
                );

                meshBounds
                    .copy(mesh.geometry.boundingBox)
                    .applyMatrix4(relativeMatrix);

                localBounds.union(meshBounds);
            });

            if (localBounds.isEmpty()) continue;

            const collider = new OBB()
                .fromBox3(localBounds)
                .applyMatrix4(object.matrixWorld);

            localBounds
                .getCenter(collider.center)
                .applyMatrix4(object.matrixWorld);

            this.cityObstacles.push({
                name: object.name,
                collider
            });
        }

        if (this.cityObstacles.length === 0) {
            throw new Error(
                'No se encontraron conjuntos de obstáculos para sus colisiones.'
            );
        }

        console.log(
            'Obstáculos con colisión:',
            this.cityObstacles.length
        );
    }

    async load(scene, level, number) {
        const loader = new GLTFLoader();
        const placements = number === 1 ? [
            
        ] : [
            ['conos',-2,180,2.8,0], ['ruedas',2,222,1.8,0],
            ['conos',43,267,2.8,0], ['ruedas',88,300,1.8,0],
            ['ruedas',5,333,1.8,0], ['conos',-68,375,2.8,0],
            ['ruedas',12,417,1.8,0], ['conos',68,447,2.8,0],
            ['ruedas',0,473,1.8,0], ['conos',-48,520,2.8,0],
            ['ruedas',40,563,1.8,0], ['conos',98,600,2.8,0],
            ['ruedas',45,637,1.8,0], ['conos',2,675,2.8,0]
        ];
        const models = {};
        await Promise.all([...new Set(placements.map(p => p[0]))].map(async name => {
            models[name] = (await loader.loadAsync(`./assets/models/obstacles/${name}.glb`)).scene;
        }));
        for (const [name,x,z,width,angle] of placements) {
            const model = models[name].clone(true);
            const group = new THREE.Group(); group.add(model);
            model.updateMatrixWorld(true);
            let box = new THREE.Box3().setFromObject(model);
            const size = box.getSize(new THREE.Vector3());
            model.scale.multiplyScalar(width / Math.max(size.x, size.z));
            model.updateMatrixWorld(true); box.setFromObject(model);
            const center = box.getCenter(new THREE.Vector3());
            model.position.sub(new THREE.Vector3(center.x, box.min.y, center.z));
            group.rotation.y = angle; group.position.set(x,0.04,z); scene.add(group);
            group.updateMatrixWorld(true);
            this.boxes.push(new THREE.Box3().setFromObject(group));
        }
        await this.loadArbustos(scene, level, loader);
    }
    // Matorrales rodantes 
    async loadArbustos(scene, level, loader) {
        if (!level.Arbusto || !level.Arbusto.length) return;
        const base = (await loader.loadAsync('./assets/models/obstacles/bola_ramas.glb')).scene;
        for (const config of level.Arbusto) {
            const arbusto = new Arbusto(config);
            const model = base.clone(true);

          
            model.updateMatrixWorld(true);
            const box = new THREE.Box3().setFromObject(model);
            const size = box.getSize(new THREE.Vector3());
            model.scale.multiplyScalar(arbusto.radius * 2 / Math.max(size.x, size.y, size.z));
            model.updateMatrixWorld(true); box.setFromObject(model);
            model.position.sub(box.getCenter(new THREE.Vector3()));
            const pivot = new THREE.Group(); pivot.add(model);   // gira al rodar
            const group = new THREE.Group(); group.add(pivot);   // se desplaza por la pista
            scene.add(group);
            arbusto.attach(group, pivot);
            this.moving.push(arbusto);
        }
    }

    touchingMoving(p, back) {
        return this.moving.find(t => t.touches(p.x, p.z, 0.85) || t.touches(p.x + back.x * 0.5, p.z + back.z * 0.5, 0.85));
    }
    collides(car, previous) {
        // Tres círculos siguen la orientación del coche; no dependen del tamaño del GLB.
        const back = previous.clone().sub(car.position);
        for (const offset of [-1.25,0,1.25]) {
            const p = new THREE.Vector3(0,0,offset).applyQuaternion(car.quaternion).add(car.position);

            if (this.number === 1) {
                this.carObstacleSphere.center.set(
                    p.x,
                    car.position.y + 0.8,
                    p.z
                );

                const hit = this.cityObstacles.find(({ collider }) =>
                    collider.intersectsSphere(this.carObstacleSphere)
                );

                if (hit) {
                    this.lastBlockedMesh = hit.name;
                    return true;
                }
            }

            if (this.boxes.some(b => {
                const x = THREE.MathUtils.clamp(p.x,b.min.x,b.max.x);
                const z = THREE.MathUtils.clamp(p.z,b.min.z,b.max.z);
                return Math.hypot(p.x-x,p.z-z) < 0.85;
            })) return true;
            const rolling = this.touchingMoving(p, back);
            if (rolling) { rolling.bounce(); return true; }   
            if (this.number === 2 && !this.insideDesert(p)) return true;

            if (this.number === 1 && !this.insideCity(p)) return true;
        }

        if (this.number === 1 && this.world) {
            const radius = 0.85;
            const height = car.position.y + 0.8;

            for (const offset of [-1.25, 0, 1.25]) {
                const center = new THREE.Vector3(0, 0, offset)
                    .applyQuaternion(car.quaternion)
                    .add(car.position);

                center.y = height;

                const nearby = this.cityMeshes
                    .filter(({ box }) =>
                        box.min.y <= height &&
                        box.max.y >= height &&
                        box.distanceToPoint(center) <= radius + 0.05
                    )
                    .map(({ mesh }) => mesh);

                for (let i = 0; i < 16; i++) {
                    const angle = i * Math.PI / 8;

                    const direction = new THREE.Vector3(
                        Math.sin(angle),
                        0,
                        Math.cos(angle)
                    );

                    this.ray.set(center, direction);
                    this.ray.near = 0;
                    this.ray.far = radius;

                    const hits = this.ray.intersectObjects(
                        nearby,
                        false
                    );

                    if (hits.length > 0) {
                        this.lastBlockedMesh = hits[0].object.name;
                        return true;
                    }
                }
            }
        }
        return false;
    }

    // Metodo para determinar los limites del mapa
    hasCityGround(x, z) {
        const margin = 0.15;

        // Consultar únicamente superficies cercanas al punto.
        const nearby = this.cityGround
            .filter(({ box }) =>
                x >= box.min.x - margin &&
                x <= box.max.x + margin &&
                z >= box.min.z - margin &&
                z <= box.max.z + margin
            )
            .map(({ mesh }) => mesh);

        if (nearby.length === 0) return false;

        for (const [dx, dz] of this.groundTolerance) {
            this.groundRay.ray.origin.set(x + dx, 1, z + dz);
            this.groundHits.length = 0;

            this.groundRay.intersectObjects(
                nearby,
                false,
                this.groundHits
            );

            if (this.groundHits.length > 0) return true;
        }

        return false;
    }

    // Metodo para construir el perímetro de la ciudad
    buildCityBoundary() {
        const cellSize = 0.5;
        const bounds = new THREE.Box3();

        for (const { box } of this.cityGround) {
            bounds.union(box);
        }

        const minX = bounds.min.x - 2;
        const minZ = bounds.min.z - 2;

        const width = Math.ceil(
            (bounds.max.x - minX + 2) / cellSize
        );

        const depth = Math.ceil(
            (bounds.max.z - minZ + 2) / cellSize
        );

        const count = width * depth;

        const road = new Uint8Array(count);
        const exterior = new Uint8Array(count);
        const queue = new Int32Array(count);

        for (let z = 0; z < depth; z++) {
            const worldZ = minZ + (z + 0.5) * cellSize;

            for (let x = 0; x < width; x++) {
                const worldX = minX + (x + 0.5) * cellSize;

                if (this.hasCityGround(worldX, worldZ)) {
                    road[z * width + x] = 1;
                }
            }
        }

        let head = 0;
        let tail = 0;

        const visit = (x, z) => {
            if (
                x < 0 || x >= width ||
                z < 0 || z >= depth
            ) {
                return;
            }

            const index = z * width + x;

            if (road[index] || exterior[index]) return;

            exterior[index] = 1;
            queue[tail++] = index;
        };

        for (let x = 0; x < width; x++) {
            visit(x, 0);
            visit(x, depth - 1);
        }

        for (let z = 0; z < depth; z++) {
            visit(0, z);
            visit(width - 1, z);
        }

        while (head < tail) {
            const index = queue[head++];

            const x = index % width;
            const z = Math.floor(index / width);

            visit(x - 1, z);
            visit(x + 1, z);
            visit(x, z - 1);
            visit(x, z + 1);
        }

        this.cityBoundary = {
            minX,
            minZ,
            width,
            depth,
            cellSize,
            exterior
        };

        console.log('Perímetro exterior de la ciudad preparado.');
    }

    // Metodo para determinar si un punto está dentro de la ciudad
    insideCity(p) {
        const boundary = this.cityBoundary;

        if (!boundary) return false;

        for (const [dx, dz] of this.groundSamples) {
            const x = Math.floor(
                (p.x + dx - boundary.minX) / boundary.cellSize
            );

            const z = Math.floor(
                (p.z + dz - boundary.minZ) / boundary.cellSize
            );

            if (
                x < 0 || x >= boundary.width ||
                z < 0 || z >= boundary.depth
            ) {
                return false;
            }

            const index = z * boundary.width + x;

            if (boundary.exterior[index]) {
                return false;
            }
        }
        return true;
    }

    insideDesert(p) {
        if (p.z <= 115 && p.z >= -94 && Math.abs(p.x) <= 94) return true;
        const points = this.level.bounds.centerline;
        const limit = this.level.bounds.trackHalfWidth - 0.85;
        for(let i=1;i<points.length;i++) {
            const [ax,az] = points[i-1], [bx,bz] = points[i];
            const dx=bx-ax,dz=bz-az;
            const t=THREE.MathUtils.clamp(((p.x-ax)*dx+(p.z-az)*dz)/(dx*dx+dz*dz || 1),0,1);
            if (Math.hypot(p.x-ax-t*dx,p.z-az-t*dz)<=limit) return true;
        }
        return false;
    }
    hit(car) {
        if(this.cooldown>0) return false;
        this.cooldown=1.2; this.flash=1.2;
        document.getElementById('impact-message').hidden=false;
        return true;
    }
    update(delta,car) {
        for (const t of this.moving) t.update(delta);
        this.cooldown=Math.max(0,this.cooldown-delta);
        this.flash=Math.max(0,this.flash-delta);
        car.visible=this.flash===0 || Math.floor(this.flash*12)%2===0;
        document.getElementById('impact-message').hidden=this.flash===0;
    }
}