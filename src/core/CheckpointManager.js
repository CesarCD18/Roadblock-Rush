export class CheckpointManager {

    constructor(level) {
        this.level = level;
        this.currentCheckpoint = 0;
        this.finished = false;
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
}