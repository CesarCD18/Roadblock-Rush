
export class RaceTimer {

    constructor(timeLimit) {

        // Tiempo máximo disponible en segundos
        this.timeLimit = timeLimit;

        // Tiempo restante de la carrera
        this.timeRemaining = timeLimit;

        // Estado del cronómetro
        this.running = false;

        // Indica si se agotó el tiempo
        this.timeUp = false;
    }

    // Iniciar el cronómetro
    start() {
        if (this.timeUp) return;

        this.running = true;
    }

    // Actualizar el tiempo en cada fotograma
    update(delta) {

        if (!this.running || this.timeUp) return;

        this.timeRemaining -= delta;

        // Evitar que el tiempo sea negativo
        if (this.timeRemaining <= 0) {
            this.timeRemaining = 0;
            this.timeUp = true;
            this.running = false;

            console.log('¡Tiempo agotado! Carrera perdida.');
        }
    }

    // Detener el cronómetro
    stop() {
        this.running = false;
    }

    // Reiniciar el cronómetro
    reset() {
        this.timeRemaining = this.timeLimit;
        this.running = false;
        this.timeUp = false;
    }

    // Obtener el tiempo en formato MM:SS
    getFormattedTime() {

        const totalSeconds = Math.ceil(this.timeRemaining);

        const minutes = Math.floor(totalSeconds / 60);
        const seconds = totalSeconds % 60;

        return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    }
}
