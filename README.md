# Roadblock Rush

Videojuego de carreras 3D contrarreloj desarrollado con JavaScript y Three.js. El jugador conduce un BMW M4 por dos niveles: Ciudad y Desierto.

## Tecnologías

- JavaScript, HTML5 y CSS3
- Three.js 0.160.0
- Blender para editar modelos 3D

## Funcionalidades

- Dos niveles con cronómetro y cuenta regresiva.
- Checkpoints en orden y flecha de navegación.
- Obstáculos y detección de colisiones.
- Medallas y récords guardados en el almacenamiento local del navegador (`localStorage`).
- Menú principal con fondo animado.

## Controles

- **W / ↑:** acelerar
- **S / ↓:** frenar o retroceder
- **A / D / ← / →:** girar

## Cómo ejecutar

Se requiere un navegador de escritorio, conexión a internet para cargar Three.js desde jsDelivr y un servidor local. Desde la carpeta del proyecto, ejecuta:

```bash
python -m http.server 8000