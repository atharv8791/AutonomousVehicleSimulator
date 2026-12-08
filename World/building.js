class Building {

    constructor(x, y, width, height) {

        this.x = x;
        this.y = y;

        this.width = width;
        this.height = height;

        // Random building elevation
        this.elevation = 0.08 + Math.random() * 0.12;
    }

    // Calculate the four base corners
    getBase() {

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

    // Calculate the elevated roof
    getRoof(viewPoint) {

        const base = this.getBase();
        const roof = [];

        for (let i = 0; i < base.length; i++) {

            const point = base[i];

            roof.push({

                x: point.x +
                    (point.x - viewPoint.x) * this.elevation,

                y: point.y +
                    (point.y - viewPoint.y) * this.elevation
            });
        }

        return roof;
    }

    // Draw a polygon
    drawPolygon(ctx, points, color, border) {

        ctx.beginPath();

        ctx.moveTo(points[0].x, points[0].y);

        for (let i = 1; i < points.length; i++) {

            ctx.lineTo(points[i].x, points[i].y);
        }

        ctx.closePath();

        ctx.fillStyle = color;
        ctx.fill();

        if (border) {

            ctx.strokeStyle = border;
            ctx.lineWidth = 1;
            ctx.stroke();
        }
    }

    // Draw the complete building
    draw(ctx, viewPoint) {

        const base = this.getBase();
        const roof = this.getRoof(viewPoint);

        // Draw building foundation
        this.drawPolygon(
            ctx,
            base,
            "#555555"
        );

        // Store building walls
        const walls = [];

        for (let i = 0; i < base.length; i++) {

            const next = (i + 1) % base.length;

            const centerX =
                (base[i].x + base[next].x) / 2;

            const centerY =
                (base[i].y + base[next].y) / 2;

            walls.push({

                points: [
                    base[i],
                    base[next],
                    roof[next],
                    roof[i]
                ],

                distance: Math.hypot(
                    centerX - viewPoint.x,
                    centerY - viewPoint.y
                ),

                color: i % 2 === 0
                    ? "#777c85"
                    : "#555b66"
            });
        }

        // Draw distant walls first
        walls.sort((a, b) => b.distance - a.distance);

        for (let wall of walls) {

            this.drawPolygon(
                ctx,
                wall.points,
                wall.color,
                "#444444"
            );
        }

        // Draw the roof last
        this.drawPolygon(
            ctx,
            roof,
            "#b5b8be",
            "#e2e2e2"
        );

        // Add detail to the roof
        const centerX = roof.reduce(
            (sum, point) => sum + point.x, 0
        ) / roof.length;

        const centerY = roof.reduce(
            (sum, point) => sum + point.y, 0
        ) / roof.length;

        const innerRoof = roof.map(point => ({

            x: centerX + (point.x - centerX) * 0.8,

            y: centerY + (point.y - centerY) * 0.8
        }));

        this.drawPolygon(
            ctx,
            innerRoof,
            "#969ba3"
        );
    }
}