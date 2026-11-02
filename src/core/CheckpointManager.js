export class CheckpointManager {

    constructor(level) {
        this.level = level;
        this.currentCheckpoint = 0;
        this.finished = false;

        this.outsideCorridor = false;
        this.missedCheckpoint = false;
        this.warningCheckpointIndex = -1;
    }

    update(carPosition) {

        if (this.finished) return;

        const checkpoints = this.level.checkpoints;

        const target =
            this.currentCheckpoint < checkpoints.length
                ? checkpoints[this.currentCheckpoint]
                : this.level.finish;

        // Distancia horizontal entre el BMW y el punto
        const dx = carPosition.x - target.x;
        const dz = carPosition.z - target.z;

        const distance = Math.sqrt(dx * dx + dz * dz);

        if (distance <= this.level.checkpointRadius) {

            if (this.currentCheckpoint < checkpoints.length) {

                this.currentCheckpoint++;

                console.log(
                    `Checkpoint ${this.currentCheckpoint}/${checkpoints.length} completado`
                );

            } else {

                this.finished = true;
                console.log('¡Nivel 1 completado!');
            }
        }
    }

    isCheckpointMissed(carPosition) {

        if (this.finished) return false;

        const checkpoints = this.level.checkpoints;

        if (this.currentCheckpoint >= checkpoints.length) {
            return false;
        }

        const target = checkpoints[this.currentCheckpoint];

        // Punto desde el cual comienza el tramo actual
        const previous = this.currentCheckpoint === 0
            ? this.level.start
            : checkpoints[this.currentCheckpoint - 1];

        const segmentX = target.x - previous.x;
        const segmentZ = target.z - previous.z;

        const carX = carPosition.x - target.x;
        const carZ = carPosition.z - target.z;

        // Proyección de la posición del BMW sobre el tramo
        const passedDistance =
            (carX * segmentX + carZ * segmentZ) /
            Math.hypot(segmentX, segmentZ);

        // Distancia lateral del BMW respecto al tramo
        const segmentLength = Math.hypot(segmentX, segmentZ);

        if (segmentLength === 0) {
            return false;
        }

        const lateralDistance = Math.abs(
            segmentX * (carPosition.z - previous.z) -
            segmentZ * (carPosition.x - previous.x)
        ) / segmentLength;

        // Detectar si sobrepasó el checkpoint
        const checkpointPassed = passedDistance > 12;

        // Detectar si se alejó lateralmente del recorrido
        const lateralDeviation = lateralDistance > 20;

        // Activar advertencia si ocurre cualquiera de los casos
        return checkpointPassed || lateralDeviation;
    }

    getDistanceToCorridor(carPosition) {

        const route = this.level.routePoints;

        if (!route || route.length < 2) {
            return 0;
        }

        // Tramo correspondiente al checkpoint pendiente
        const index = Math.min(
            this.currentCheckpoint,
            route.length - 2
        );

        const start = route[index];
        const end = route[index + 1];

        const dx = end.x - start.x;
        const dz = end.z - start.z;

        const lengthSquared = dx * dx + dz * dz;

        if (lengthSquared === 0) {
            return Math.hypot(
                carPosition.x - start.x,
                carPosition.z - start.z
            );
        }

        // Proyección del BMW sobre el tramo
        const t = Math.max(0, Math.min(1,
            (
                (carPosition.x - start.x) * dx +
                (carPosition.z - start.z) * dz
            ) / lengthSquared
        ));

        // Punto más cercano del corredor
        const closestX = start.x + t * dx;
        const closestZ = start.z + t * dz;

        // Distancia del BMW al eje del corredor
        return Math.hypot(
            carPosition.x - closestX,
            carPosition.z - closestZ
        );
    }

    updateNavigationWarning(carPosition) {

        if (this.finished) {
            this.outsideCorridor = false;
            this.missedCheckpoint = false;
            return false;
        }

        const distance = this.getDistanceToCorridor(carPosition);

        // Tolerancia para salir y regresar al corredor
        if (this.outsideCorridor) {
            if (distance <= this.level.corridorRecoveryWidth) {
                this.outsideCorridor = false;
            }
        } else {
            if (distance > this.level.corridorWidth) {
                this.outsideCorridor = true;
            }
        }

        return this.outsideCorridor;
    }
}