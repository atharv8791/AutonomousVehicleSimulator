class Tree {

    constructor(x, y, radius) {

        this.x = x;
        this.y = y;
        this.radius = radius;

        this.elevation = 0.08;
        this.levels = 5;
    }

    // Draw a circular layer of leaves
    drawLayer(ctx, x, y, radius, color) {

        ctx.beginPath();

        ctx.arc(
            x,
            y,
            radius,
            0,
            Math.PI * 2
        );

        ctx.fillStyle = color;
        ctx.fill();
    }

    // Draw the complete tree
    draw(ctx, viewPoint) {

        // Tree shadow
        this.drawLayer(
            ctx,
            this.x + 4,
            this.y + 5,
            this.radius,
            "rgba(0, 0, 0, 0.25)"
        );

        // Calculate the top of the tree
        const topX = this.x +
            (this.x - viewPoint.x) * this.elevation;

        const topY = this.y +
            (this.y - viewPoint.y) * this.elevation;

        const colors = [
            "#234b29",
            "#32613a",
            "#427b3c",
            "#62963e",
            "#83b44c"
        ];

        // Draw layers from bottom to top
        for (let i = 0; i < this.levels; i++) {

            const t = i / (this.levels - 1);

            const x = this.x + (topX - this.x) * t;
            const y = this.y + (topY - this.y) * t;

            const radius = this.radius * (1 - t * 0.65);

            this.drawLayer(
                ctx,
                x,
                y,
                radius,
                colors[i]
            );
        }
    }
}