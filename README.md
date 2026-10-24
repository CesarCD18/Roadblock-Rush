# Apex Racing 3D

Juego de carreras 3D en el navegador, hecho con JavaScript y Three.js. Controlas un BMW en distintos circuitos, esquivas obstáculos y compites contra coches rivales.

## Cómo ejecutarlo

Los módulos ES requieren un servidor local (no funciona abriendo el HTML con doble clic):

```bash
cd apex-racing-3d
python3 -m http.server 8000
# o: npx serve .
```

Luego abre `http://localhost:8000`.

## Controles

| Tecla | Acción |
|-------|--------|
| W / ↑ | Acelerar |
| S / ↓ | Frenar / marcha atrás |
| A / ← | Girar a la izquierda |
| D / → | Girar a la derecha |
| Espacio | Freno de mano |
| P | Pausa |

## Estructura

```
apex-racing-3d/
├── index.html          Página principal
├── README.md           Instrucciones del proyecto
├── assets/
│   ├── models/         BMW, rivales y obstáculos
│   ├── textures/       Texturas
│   └── audio/          Sonidos
├── src/
│   ├── main.js         Inicialización del juego
│   ├── Game.js         Estados y bucle principal
│   ├── core/           Escena, cámara y renderizador
│   ├── entities/       Jugador y coches rivales
│   ├── controls/       Lectura del teclado
│   ├── physics/        Colisiones y movimiento
│   ├── levels/         Circuitos y progresión
│   └── ui/             HUD, menús y resultados
├── styles/
│   └── main.css        Estilos principales
└── docs/               GDD, diagramas y pruebas
```

## Estados del juego

`MENU` → `PLAYING` → `PAUSED` → `RESULTS`

## Hoja de ruta

- [ ] Escena, cámara y renderizador (`core/`)
- [ ] Carga del BMW y movimiento básico (`entities/`, `controls/`)
- [ ] Colisiones con obstáculos y rivales (`physics/`)
- [ ] Primer circuito y sistema de vueltas (`levels/`)
- [ ] HUD, menú y pantalla de resultados (`ui/`)
- [ ] Audio y texturas finales
- [ ] Documentación y pruebas (`docs/`)
