import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { Arbusto } from './Arbusto.js'

// Obstáculos pequeños: colisión sólida, pérdida de velocidad y parpadeo del BMW.
export class CollisionWorld {
    constructor() { this.boxes = []; this.moving = []; this.cooldown = 0; this.flash = 0; this.ray = new THREE.Raycaster(); }
    setWorld(world, level, number) {
        this.world = world; this.level = level; this.number = number;
        this.cityMeshes = [];
        world.updateMatrixWorld(true);
        if (number === 1) world.traverse(mesh => {
            if (mesh.isMesh) this.cityMeshes.push({mesh,box:new THREE.Box3().setFromObject(mesh)});
        });
    }
    async load(scene, level, number) {
        const loader = new GLTFLoader();
        const placements = number === 1 ? [
            ['barrera',33.8,115,3.2,0], ['barrera',-17,61,3.2,Math.PI/2],
            ['barrera',-72,26,3.2,0], ['barrera',35,-12,3.2,Math.PI/2],
            ['barrera',142,-85,3.2,0], ['barrera',88,20,3.2,0], ['barrera',92,100,3.2,0]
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
            if (this.boxes.some(b => {
                const x = THREE.MathUtils.clamp(p.x,b.min.x,b.max.x);
                const z = THREE.MathUtils.clamp(p.z,b.min.z,b.max.z);
                return Math.hypot(p.x-x,p.z-z) < 0.85;
            })) return true;
            const rolling = this.touchingMoving(p, back);
            if (rolling) { rolling.bounce(); return true; }   
            if (this.number === 2 && !this.insideDesert(p)) return true;
        }
        if (this.number === 1 && this.world) {
            // Rayos a media altura ignoran el asfalto y detectan las fachadas reales.
            const distance = previous.distanceTo(car.position);
            const near = this.cityMeshes.filter(({box}) => box.max.y >= car.position.y+0.8 && box.min.y <= car.position.y+0.8 && box.distanceToPoint(car.position) < 5).map(item=>item.mesh);
            for (let i=0;i<8;i++) {
                const direction = new THREE.Vector3(Math.sin(i*Math.PI/4),0,Math.cos(i*Math.PI/4));
                this.ray.set(new THREE.Vector3(car.position.x,car.position.y+0.8,car.position.z), direction);
                this.ray.far = 1.8 + distance;
                if (this.ray.intersectObjects(near,false).length) return true;
            }
        }
        return false;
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