class Point {

    constructor(x, y) {

        this.x = x;
        this.y = y;
    }

    // Draw the point
    draw(ctx) {

        ctx.beginPath();

        ctx.arc(
            this.x,
            this.y,
            6,
            0,
            Math.PI * 2
        );

        ctx.fillStyle = "#38bdf8";
        ctx.fill();

        ctx.strokeStyle = "white";
        ctx.lineWidth = 1;
        ctx.stroke();
    }
}