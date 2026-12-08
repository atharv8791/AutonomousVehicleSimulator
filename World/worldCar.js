class WorldCar {

    constructor(x, y, angle, scenery) {

        this.x = x;
        this.y = y;
        this.angle = angle;

        this.scenery = scenery;

        this.width = 22;
        this.height = 44;

        this.speed = 0;
        this.acceleration = 0.15;
        this.maxSpeed = 3.5;
        this.friction = 0.05;

        this.damaged = false;
        this.distanceTravelled = 0;
    }

    // Update vehicle movement
    update(controls) {

        if (this.damaged) {
            return;
        }

        if (controls.forward) {
            this.speed += this.acceleration;
        }

        if (controls.backward) {
            this.speed -= this.acceleration;
        }

        // Limit forward and reverse speed
        this.speed = Math.max(
            -this.maxSpeed / 2,
            Math.min(this.maxSpeed, this.speed)
        );

        // Apply friction
        if (this.speed > 0) {
            this.speed -= this.friction;
        }

        if (this.speed < 0) {
            this.speed += this.friction;
        }

        if (Math.abs(this.speed) < this.friction) {
            this.speed = 0;
        }

        // Steering
        if (this.speed !== 0) {

            const direction = Math.sign(this.speed);

            if (controls.left) {
                this.angle -= 0.035 * direction;
            }

            if (controls.right) {
                this.angle += 0.035 * direction;
            }
        }

        // Save previous position
        const oldX = this.x;
        const oldY = this.y;

        // Move the vehicle
        this.x += Math.sin(this.angle) * this.speed;
        this.y -= Math.cos(this.angle) * this.speed;

        // Check for collisions
        if (this.checkCollision()) {

            this.x = oldX;
            this.y = oldY;

            this.damaged = true;
            this.speed = 0;

            return;
        }

        // Record distance travelled
        this.distanceTravelled += Math.hypot(
            this.x - oldX,
            this.y - oldY
        );
    }

    // Check if the vehicle leaves the road
    checkCollision() {

        const cos = Math.cos(this.angle);
        const sin = Math.sin(this.angle);

        // Sample points across the vehicle body
        for (
            let localX = -this.width / 2;
            localX <= this.width / 2;
            localX += this.width / 4
        ) {

            for (
                let localY = -this.height / 2;
                localY <= this.height / 2;
                localY += this.height / 8
            ) {

                // Rotate the point
                const point = {

                    x: this.x +
                        localX * cos - localY * sin,

                    y: this.y +
                        localX * sin + localY * cos
                };

                // Check whether the point is on asphalt
                const distance =
                    this.scenery.distanceToRoad(point);

                if (distance > this.scenery.roadWidth / 2) {

                    return true;
                }
            }
        }

        return false;
    }

    // Draw the vehicle
    draw(ctx) {

        ctx.save();

        ctx.translate(this.x, this.y);
        ctx.rotate(this.angle);

        // Vehicle shadow
        ctx.fillStyle = "rgba(0, 0, 0, 0.3)";
        ctx.fillRect(-9, -20, 24, 46);

        // Wheels
        ctx.fillStyle = "#171717";

        ctx.fillRect(-13, -15, 4, 10);
        ctx.fillRect(9, -15, 4, 10);

        ctx.fillRect(-13, 8, 4, 10);
        ctx.fillRect(9, 8, 4, 10);

        // Vehicle body
        ctx.beginPath();

        ctx.roundRect(-11, -22, 22, 44, 5);

        ctx.fillStyle = this.damaged
            ? "#777777"
            : "#2563eb";

        ctx.fill();

        // Windshield
        ctx.fillStyle = "#add8e6";

        ctx.fillRect(-8, -13, 16, 9);
        ctx.fillRect(-8, 10, 16, 7);

        // Headlights
        ctx.fillStyle = "#fff5b0";

        ctx.fillRect(-9, -21, 5, 3);
        ctx.fillRect(4, -21, 5, 3);

        // Taillights
        ctx.fillStyle = "#ef4444";

        ctx.fillRect(-9, 18, 5, 3);
        ctx.fillRect(4, 18, 5, 3);

        ctx.restore();
    }
}