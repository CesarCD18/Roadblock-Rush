import * as THREE from 'three';

export function createTestTrack(scene) {

    // Dimensiones de la pista ovalada
    const outerX = 55;
    const outerZ = 35;

    const innerX = 37;
    const innerZ = 17;

    const segments = 128;

    // Creamos los vértices de la carretera
    const vertices = [];
    const indices = [];

    for (let i = 0; i <= segments; i++) {

        const angle = (i / segments) * Math.PI * 2;

        const cos = Math.cos(angle);
        const sin = Math.sin(angle);

        // Borde exterior
        vertices.push(
            cos * outerX,
            0.03,
            sin * outerZ
        );

        // Borde interior
        vertices.push(
            cos * innerX,
            0.03,
            sin * innerZ
        );

        if (i < segments) {
            const a = i * 2;
            const b = a + 1;
            const c = a + 2;
            const d = a + 3;

            indices.push(a, b, c);
            indices.push(b, d, c);
        }
    }

    // Construimos la geometría
    const geometry = new THREE.BufferGeometry();

    geometry.setAttribute(
        'position',
        new THREE.Float32BufferAttribute(vertices, 3)
    );

    geometry.setIndex(indices);
    geometry.computeVertexNormals();

    // Material del asfalto
    const asphalt = new THREE.MeshStandardMaterial({
        color: 0x252525,
        roughness: 0.95,
        side: THREE.DoubleSide
    });

    const track = new THREE.Mesh(geometry, asphalt);

    scene.add(track);

    return track;
}