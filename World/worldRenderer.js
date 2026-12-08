class WorldRenderer {

    constructor(graph) {

        this.graph = graph;

        this.roadWidth = 80;
        this.borderWidth = 5;
        this.sidewalkWidth = 5;
    }

    // Draw all road segments
    drawRoads(ctx, width, color, dashed = false) {

        ctx.beginPath();

        ctx.lineWidth = width;
        ctx.strokeStyle = color;

        ctx.lineCap = "round";
        ctx.lineJoin = "round";

        if (dashed) {

            ctx.setLineDash([15, 12]);

        } else {

            ctx.setLineDash([]);
        }

        for (let segment of this.graph.segments) {

            ctx.moveTo(
                segment.p1.x,
                segment.p1.y
            );

            ctx.lineTo(
                segment.p2.x,
                segment.p2.y
            );
        }

        ctx.stroke();

        ctx.setLineDash([]);
    }

    // Draw the complete road network
    draw(ctx) {

        ctx.save();

        // Layer 1: Outer sidewalk edge
        this.drawRoads(
            ctx,
            this.roadWidth + 20,
            "#777c78"
        );

        // Layer 2: Sidewalk
        this.drawRoads(
            ctx,
            this.roadWidth + 16,
            "#b5b5ad"
        );

        // Layer 3: Road curb
        this.drawRoads(
            ctx,
            this.roadWidth + 6,
            "#d4d4d4"
        );

        // Layer 4: Asphalt
        this.drawRoads(
            ctx,
            this.roadWidth,
            "#45484b"
        );

        // Layer 5: Centre lane markings
        this.drawRoads(
            ctx,
            2,
            "#e8e4d4",
            true
        );

        ctx.restore();
    }
}