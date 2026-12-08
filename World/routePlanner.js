class RoutePlanner {

    constructor(graph) {

        this.graph = graph;
    }

    // Calculate distance between two points
    distance(a, b) {

        return Math.hypot(
            a.x - b.x,
            a.y - b.y
        );
    }

    // Find the closest position on a road
    snapToRoad(point) {

        let nearest = null;
        let minDistance = Infinity;

        for (let segment of this.graph.segments) {

            const a = segment.p1;
            const b = segment.p2;

            const dx = b.x - a.x;
            const dy = b.y - a.y;

            const lengthSquared = dx * dx + dy * dy;

            if (lengthSquared === 0) {
                continue;
            }

            let t = (
                (point.x - a.x) * dx +
                (point.y - a.y) * dy
            ) / lengthSquared;

            t = Math.max(0, Math.min(1, t));

            const projected = new Point(
                a.x + t * dx,
                a.y + t * dy
            );

            const distance = this.distance(
                point,
                projected
            );

            if (distance < minDistance) {

                minDistance = distance;

                nearest = {
                    point: projected,
                    segment: segment,
                    distance: distance
                };
            }
        }

        return nearest;
    }

    // Create the road connections
    buildAdjacencyList(points, segments) {

        const adjacency = new Map();

        for (let point of points) {

            adjacency.set(point, []);
        }

        for (let segment of segments) {

            const weight = this.distance(
                segment.p1,
                segment.p2
            );

            // Roads can be travelled in both directions
            adjacency.get(segment.p1).push({

                point: segment.p2,
                weight: weight
            });

            adjacency.get(segment.p2).push({

                point: segment.p1,
                weight: weight
            });
        }

        return adjacency;
    }

    // Dijkstra's shortest path algorithm
    dijkstra(points, adjacency, start, destination) {

        const distances = new Map();
        const previous = new Map();

        const unvisited = new Set(points);

        // Initialize all distances to infinity
        for (let point of points) {

            distances.set(point, Infinity);
            previous.set(point, null);
        }

        distances.set(start, 0);

        while (unvisited.size > 0) {

            let current = null;

            // Find the closest unvisited point
            for (let point of unvisited) {

                if (
                    current === null ||
                    distances.get(point) <
                    distances.get(current)
                ) {

                    current = point;
                }
            }

            // Stop if remaining points are unreachable
            if (distances.get(current) === Infinity) {
                break;
            }

            unvisited.delete(current);

            // Stop when destination is reached
            if (current === destination) {
                break;
            }

            // Check neighbouring points
            for (let neighbour of adjacency.get(current)) {

                if (!unvisited.has(neighbour.point)) {
                    continue;
                }

                const newDistance =
                    distances.get(current) +
                    neighbour.weight;

                // Update if a shorter route is found
                if (
                    newDistance <
                    distances.get(neighbour.point)
                ) {

                    distances.set(
                        neighbour.point,
                        newDistance
                    );

                    previous.set(
                        neighbour.point,
                        current
                    );
                }
            }
        }

        // Check whether a route exists
        if (distances.get(destination) === Infinity) {

            return null;
        }

        // Reconstruct the shortest path
        const path = [];

        let current = destination;

        while (current !== null) {

            path.unshift(current);

            current = previous.get(current);
        }

        return {

            path: path,

            distance: distances.get(destination)
        };
    }

    // Calculate a route between any two road positions
    findRoute(startPosition, destinationPosition) {

        const start = this.snapToRoad(startPosition);

        const destination =
            this.snapToRoad(destinationPosition);

        if (!start || !destination) {
            return null;
        }

        // Copy graph arrays without modifying the original
        const points = [...this.graph.points];

        const segments = [];

        points.push(start.point);
        points.push(destination.point);

        // Temporarily split roads containing route endpoints
        for (let segment of this.graph.segments) {

            const roadPoints = [
                segment.p1,
                segment.p2
            ];

            if (segment === start.segment) {

                roadPoints.push(start.point);
            }

            if (segment === destination.segment) {

                roadPoints.push(destination.point);
            }

            // Arrange points in order along the road
            roadPoints.sort((a, b) => {

                return this.distance(segment.p1, a) -
                    this.distance(segment.p1, b);
            });

            // Create connections between consecutive points
            for (let i = 0; i < roadPoints.length - 1; i++) {

                segments.push(

                    new Segment(
                        roadPoints[i],
                        roadPoints[i + 1]
                    )
                );
            }
        }

        const adjacency = this.buildAdjacencyList(
            points,
            segments
        );

        return this.dijkstra(

            points,
            adjacency,
            start.point,
            destination.point
        );
    }
}