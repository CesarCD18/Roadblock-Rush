

export class Arbusto {

    constructor(config) {

        this.radius = (config.diameter || 1.8) / 2;
        this.speed = config.speed || 5;

        this.fromX = config.from.x;
        this.fromZ = config.from.z;

        const dx = config.to.x - config.from.x;
        const dz = config.to.z - config.from.z;

        this.length = Math.hypot(dx, dz);

        // Dirección unitaria del recorrido
        this.ux = this.length > 0 ? dx / this.length : 1;
        this.uz = this.length > 0 ? dz / this.length : 0;

        // Distancia recorrida 
        this.distance = (config.phase || 0) * this.length;
        this.previousDistance = this.distance;
        this.direction = 1;

        // Metros rodados 
        this.rolled = 0;

    
        this.knock = 0;

        this.x = 0;
        this.z = 0;
        this.group = null;
        this.pivot = null;

        this.place();
    }

    // Enlaza el modelo 3D
    attach(group, pivot) {
        this.group = group;
        this.pivot = pivot;
        this.sync();
    }

    place() {
        this.x = this.fromX + this.ux * this.distance;
        this.z = this.fromZ + this.uz * this.distance;
    }

    update(delta) {

        this.previousDistance = this.distance;  

        const speed = this.knock > 0 ? this.speed * 1 : this.speed;
        this.knock = Math.max(0, this.knock - delta);

        this.distance += this.direction * speed * delta;

      
        if (this.distance >= this.length) {
            this.distance = this.length;
            this.direction = -1;
        } else if (this.distance <= 0) {
            this.distance = 0;
            this.direction = 1;
        }

        this.place();

        const moved = this.distance - this.previousDistance;

       
        if (this.pivot && moved !== 0) {
            const sign = Math.sign(moved);
            this.pivot.rotateOnWorldAxis(
                { x: this.uz * sign, y: 0, z: -this.ux * sign },
                Math.abs(moved) / this.radius
            );
        }

        this.rolled += Math.abs(moved);
        this.sync();
    }

    bounce() {
        if (this.knock > 0) return;

        this.distance = this.previousDistance;
        this.direction *= -1;
        this.knock = 0.4;
        this.place();
        this.sync();
    }


    touches(x, z, r) {
        return Math.hypot(x - this.x, z - this.z) < r + this.radius * 0.9;
    }

    sync() {
        if (!this.group) return;
        const bob = Math.abs(Math.sin(this.rolled * 0.9)) * this.radius * 0.12;
        this.group.position.set(this.x, this.radius + 0.04 + bob, this.z);
    }
}
