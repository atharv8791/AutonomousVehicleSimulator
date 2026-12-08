class Graph {

    constructor() {

        this.points = [];
        this.segments = [];
    }

    // Add a point
    addPoint(point) {

        this.points.push(point);
    }

    // Add a segment
    addSegment(segment) {

        // Prevent a point connecting to itself
        if (segment.p1 === segment.p2) {
            return;
        }

        // Prevent duplicate segments
        for (let i = 0; i < this.segments.length; i++) {

            const existing = this.segments[i];

            if (
                (existing.p1 === segment.p1 &&
                 existing.p2 === segment.p2) ||

                (existing.p1 === segment.p2 &&
                 existing.p2 === segment.p1)
            ) {
                return;
            }
        }

        this.segments.push(segment);
    }

    // Remove a point and its connected segments
    removePoint(point) {

        this.segments = this.segments.filter(
            segment =>
                segment.p1 !== point &&
                segment.p2 !== point
        );

        this.points = this.points.filter(
            p => p !== point
        );
    }

    // Remove everything
    clear() {

        this.points = [];
        this.segments = [];
    }

    // Draw the graph
    draw(ctx) {

        for (let i = 0; i < this.segments.length; i++) {
            this.segments[i].draw(ctx);
        }

        for (let i = 0; i < this.points.length; i++) {
            this.points[i].draw(ctx);
        }
    }
}