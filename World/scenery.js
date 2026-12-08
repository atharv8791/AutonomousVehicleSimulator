class Scenery {

    constructor(graph, roadWidth) {

        this.graph = graph;
        this.roadWidth = roadWidth;

        this.buildings = [];
        this.trees = [];
    }

    // Calculate distance between a point and a segment
    distanceToSegment(point, segment) {

        const A = segment.p1;
        const B = segment.p2;

        const dx = B.x - A.x;
        const dy = B.y - A.y;

        const lengthSquared = dx * dx + dy * dy;

        if (lengthSquared === 0) {

            return Math.hypot(
                point.x - A.x,
                point.y - A.y
            );
        }

        let t = (
            (point.x - A.x) * dx +
            (point.y - A.y) * dy
        ) / lengthSquared;

        t = Math.max(0, Math.min(1, t));

        const closestX = A.x + t * dx;
        const closestY = A.y + t * dy;

        return Math.hypot(
            point.x - closestX,
            point.y - closestY
        );
    }

    // Find the distance to the nearest road
    distanceToRoad(point) {

        let minDistance = Infinity;

        for (let i = 0; i < this.graph.segments.length; i++) {

            const distance = this.distanceToSegment(
                point,
                this.graph.segments[i]
            );

            minDistance = Math.min(
                minDistance,
                distance
            );
        }

        return minDistance;
    }

    // Check if two buildings overlap
    buildingsOverlap(a, b) {

        return (
            Math.abs(a.x - b.x) <
                (a.width + b.width) / 2 + 12 &&

            Math.abs(a.y - b.y) <
                (a.height + b.height) / 2 + 12
        );
    }

    // Generate buildings and trees
    generate() {

        this.buildings = [];
        this.trees = [];

        // Do not generate scenery without roads
        if (this.graph.segments.length === 0) {
            return;
        }

        // Generate scenery around each road
        for (let i = 0; i < this.graph.segments.length; i++) {

            const segment = this.graph.segments[i];

            const dx = segment.p2.x - segment.p1.x;
            const dy = segment.p2.y - segment.p1.y;

            const length = Math.hypot(dx, dy);

            if (length === 0) {
                continue;
            }

            // Direction perpendicular to the road
            const normalX = -dy / length;
            const normalY = dx / length;

            // Generate buildings along the road
            for (let d = 40; d < length; d += 90) {

                const t = d / length;

                const x = segment.p1.x + dx * t;
                const y = segment.p1.y + dy * t;

                // Generate on both sides
                for (let side of [-1, 1]) {

                    const width = 45 + Math.random() * 20;
                    const height = 45 + Math.random() * 25;

                    const offset = 105;

                    const building = new Building(

                        x + normalX * offset * side,

                        y + normalY * offset * side,

                        width,
                        height
                    );

                    // Keep buildings away from roads
                    const safeDistance =
                        this.roadWidth / 2 +
                        Math.hypot(width, height) / 2 +
                        18;

                    if (
                        this.distanceToRoad(building) <
                        safeDistance
                    ) {
                        continue;
                    }

                    // Check for overlapping buildings
                    let overlaps = false;

                    for (let j = 0; j < this.buildings.length; j++) {

                        if (
                            this.buildingsOverlap(
                                building,
                                this.buildings[j]
                            )
                        ) {

                            overlaps = true;
                            break;
                        }
                    }

                    if (!overlaps) {
                        this.buildings.push(building);
                    }
                }
            }

            // Generate trees along the road
            for (let d = 20; d < length; d += 45) {

                const t = d / length;

                const x = segment.p1.x + dx * t;
                const y = segment.p1.y + dy * t;

                for (let side of [-1, 1]) {

                    const offset = 63;

                    const tree = new Tree(

                        x + normalX * offset * side,

                        y + normalY * offset * side,

                        8 + Math.random() * 5
                    );

                    // Keep trees away from roads
                    if (
                        this.distanceToRoad(tree) <
                        this.roadWidth / 2 + tree.radius + 10
                    ) {
                        continue;
                    }

                    // Check if tree overlaps a building
                    let overlaps = false;

                    for (let j = 0; j < this.buildings.length; j++) {

                        const building = this.buildings[j];

                        if (
                            Math.abs(tree.x - building.x) <
                                building.width / 2 + tree.radius + 8 &&

                            Math.abs(tree.y - building.y) <
                                building.height / 2 + tree.radius + 8
                        ) {

                            overlaps = true;
                            break;
                        }
                    }

                    // Prevent overlapping trees
                    for (let j = 0; j < this.trees.length; j++) {

                        const other = this.trees[j];

                        const distance = Math.hypot(
                            tree.x - other.x,
                            tree.y - other.y
                        );

                        if (
                            distance <
                            tree.radius + other.radius + 8
                        ) {

                            overlaps = true;
                            break;
                        }
                    }

                    if (!overlaps) {
                        this.trees.push(tree);
                    }
                }
            }
        }

        // Remove trees overlapping buildings generated later
        this.trees = this.trees.filter(tree => {

            return !this.buildings.some(building =>

                Math.abs(tree.x - building.x) <
                    building.width / 2 + tree.radius + 8 &&

                Math.abs(tree.y - building.y) <
                    building.height / 2 + tree.radius + 8
            );
        });
    }

    // Draw all scenery in depth order
    draw(ctx, viewPoint) {

    const objects = [
        ...this.buildings,
        ...this.trees
    ];

    // Draw distant objects first
    objects.sort((a, b) => {

        const distanceA = Math.hypot(
            a.x - viewPoint.x,
            a.y - viewPoint.y
        );

        const distanceB = Math.hypot(
            b.x - viewPoint.x,
            b.y - viewPoint.y
        );

        return distanceB - distanceA;
    });

    // Draw each object
    for (let object of objects) {

        object.draw(ctx, viewPoint);
    }
  }
}