class Road {

    constructor(x, width, laneCount = 3) {

        this.x = x;
        this.width = width;
        this.laneCount = laneCount;

        this.left = x - width / 2;
        this.right = x + width / 2;
    }

    // Calculate lane centre
    getLaneCenter(laneIndex) {

        const laneWidth = this.width / this.laneCount;

        return this.left + laneWidth / 2
            + laneIndex * laneWidth;
    }

    // Return the road boundaries
    getBorders(carY) {

        const top = carY - 1000;
        const bottom = carY + 1000;

        return [
            [
                { x: this.left, y: top },
                { x: this.left, y: bottom }
            ],
            [
                { x: this.right, y: top },
                { x: this.right, y: bottom }
            ]
        ];
    }

    // Draw the road
    draw(ctx, carY, canvasHeight) {

        const laneWidth = this.width / this.laneCount;

        const top = Math.floor(carY / 45) * 45
            - canvasHeight * 2;

        const bottom = top + canvasHeight * 4;

        // Road surface
        ctx.fillStyle = "#505050";

        ctx.fillRect(
            this.left,
            top,
            this.width,
            bottom - top
        );

        ctx.strokeStyle = "white";
        ctx.lineWidth = 3;

        // Dashed lane markings
        ctx.setLineDash([25, 20]);

        for (let i = 1; i < this.laneCount; i++) {

            const x = this.left + laneWidth * i;

            ctx.beginPath();
            ctx.moveTo(x, top);
            ctx.lineTo(x, bottom);
            ctx.stroke();
        }

        // Solid road borders
        ctx.setLineDash([]);

        ctx.beginPath();
        ctx.moveTo(this.left, top);
        ctx.lineTo(this.left, bottom);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(this.right, top);
        ctx.lineTo(this.right, bottom);
        ctx.stroke();
    }
}