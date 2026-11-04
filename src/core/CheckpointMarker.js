import * as THREE from 'three';

// Marcador 3D del checkpoint activo


export class CheckpointMarker {

    constructor(scene, radius = 6) {

        this.radius = radius;
        this.group = new THREE.Group();
        this.group.visible = false;

        this.beamMaterial = new THREE.MeshBasicMaterial({
            color: 0x00c8ff,
            transparent: true,
            opacity: 0.22,
            side: THREE.DoubleSide,
            depthWrite: false
        });

        this.ringMaterial = new THREE.MeshBasicMaterial({
            color: 0x00c8ff,
            transparent: true,
            opacity: 0.85,
            side: THREE.DoubleSide,
            depthWrite: false
        });

        // Haz de luz vertical
        const beam = new THREE.Mesh(
            new THREE.CylinderGeometry(radius, radius, 30, 24, 1, true),
            this.beamMaterial
        );
        beam.position.y = 15;

        // Anillo en el suelo
        const ring = new THREE.Mesh(
            new THREE.RingGeometry(radius - 0.7, radius, 40),
            this.ringMaterial
        );
        ring.rotation.x = -Math.PI / 2;
        ring.position.y = 0.12;

        this.group.add(beam, ring);
        scene.add(this.group);
    }

    // Colocar el marcador (la meta se muestra en verde)
    setTarget(point, isFinish = false) {

        this.group.position.set(point.x, point.y || 0, point.z);

        const color = isFinish ? 0x55ff88 : 0x00c8ff;
        this.beamMaterial.color.setHex(color);
        this.ringMaterial.color.setHex(color);

        this.group.visible = true;
    }

    hide() {
        this.group.visible = false;
    }

    update(time) {
        // Pulso suave
        this.beamMaterial.opacity = 0.18 + Math.sin(time * 3) * 0.06;
    }
}
