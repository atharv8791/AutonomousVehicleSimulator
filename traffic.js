class TrafficCar {

    constructor(x, y, speed, color) {

        this.x = x;
        this.y = y;
        this.speed = speed;
        this.color = color;

        this.width = 30;
        this.height = 50;
    }

    // Move the traffic vehicle
    update() {
        this.y -= this.speed;
    }

    // Return the four corners of the vehicle
    getPolygon() {

        return [
            {
                x: this.x - this.width / 2,
                y: this.y - this.height / 2
            },
            {
                x: this.x + this.width / 2,
                y: this.y - this.height / 2
            },
            {
                x: this.x + this.width / 2,
                y: this.y + this.height / 2
            },
            {
                x: this.x - this.width / 2,
                y: this.y + this.height / 2
            }
        ];
    }

    // Draw the traffic vehicle
    draw(ctx) {

        ctx.save();
        ctx.translate(this.x, this.y);

        // Wheels
        ctx.fillStyle = "#171717";

        ctx.fillRect(-19, -18, 5, 12);
        ctx.fillRect(14, -18, 5, 12);
        ctx.fillRect(-19, 8, 5, 12);
        ctx.fillRect(14, 8, 5, 12);

        // Car body
        ctx.fillStyle = this.color;
        ctx.fillRect(-15, -25, 30, 50);

        // Windows
        ctx.fillStyle = "#add8e6";

        ctx.fillRect(-11, -15, 22, 10);
        ctx.fillRect(-11, 10, 22, 8);

        // Headlights
        ctx.fillStyle = "#fff5b0";

        ctx.fillRect(-12, -24, 7, 4);
        ctx.fillRect(5, -24, 7, 4);

        // Taillights
        ctx.fillStyle = "red";

        ctx.fillRect(-12, 20, 7, 4);
        ctx.fillRect(5, 20, 7, 4);

        ctx.restore();
    }
}