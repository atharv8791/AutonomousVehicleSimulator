class Sensor {

    constructor(car) {
        this.car = car;

        this.rayCount = 5;
        this.rayLength = 180;
        this.raySpread = Math.PI / 2;

        this.rays = [];
        this.readings = [];
    }

    // Update all sensor readings
    update(roadBorders, traffic) {

        this.castRays();
        this.readings = [];

        for (let i = 0; i < this.rays.length; i++) {
            this.readings.push(
                this.getReading(
                    this.rays[i],
                    roadBorders,
                    traffic
                )
            );
        }
    }

    // Generate sensor rays
    castRays() {

        this.rays = [];

        for (let i = 0; i < this.rayCount; i++) {

            const rayAngle = lerp(
                -this.raySpread / 2,
                this.raySpread / 2,
                i / (this.rayCount - 1)
            ) + this.car.angle;

            const start = {
                x: this.car.x,
                y: this.car.y
            };

            const end = {
                x: this.car.x +
                    Math.sin(rayAngle) * this.rayLength,

                y: this.car.y -
                    Math.cos(rayAngle) * this.rayLength
            };

            this.rays.push([start, end]);
        }
    }

    // Detect obstacles along a sensor ray
    getReading(ray, roadBorders, traffic) {

        const touches = [];

        // Check road boundaries
        for (let i = 0; i < roadBorders.length; i++) {

            const touch = getIntersection(
                ray[0],
                ray[1],
                roadBorders[i][0],
                roadBorders[i][1]
            );

            if (touch) {
                touches.push(touch);
            }
        }

        // Check traffic vehicles
        for (let i = 0; i < traffic.length; i++) {

            const polygon = traffic[i].getPolygon();

            for (let j = 0; j < polygon.length; j++) {

                const touch = getIntersection(
                    ray[0],
                    ray[1],
                    polygon[j],
                    polygon[(j + 1) % polygon.length]
                );

                if (touch) {
                    touches.push(touch);
                }
            }
        }

        // No obstacle detected
        if (touches.length === 0) {
            return null;
        }

        // Find the closest obstacle
        let closest = touches[0];

        for (let i = 1; i < touches.length; i++) {

            if (touches[i].offset < closest.offset) {
                closest = touches[i];
            }
        }

        return closest;
    }

    // Draw all sensor rays
    draw(ctx) {

        for (let i = 0; i < this.rayCount; i++) {

            let end = this.rays[i][1];

            if (this.readings[i]) {
                end = this.readings[i];
            }

            // Draw the clear section
            ctx.beginPath();
            ctx.lineWidth = 2;
            ctx.strokeStyle = "yellow";

            ctx.moveTo(
                this.rays[i][0].x,
                this.rays[i][0].y
            );

            ctx.lineTo(end.x, end.y);
            ctx.stroke();

            // Draw the section beyond the obstacle
            ctx.beginPath();
            ctx.strokeStyle = "black";

            ctx.moveTo(end.x, end.y);

            ctx.lineTo(
                this.rays[i][1].x,
                this.rays[i][1].y
            );

            ctx.stroke();
        }
    }
}