// Linear interpolation
function lerp(a, b, t) {
    return a + (b - a) * t;
}

// Find the intersection between two line segments
function getIntersection(A, B, C, D) {

    const tTop =
        (D.x - C.x) * (A.y - C.y) -
        (D.y - C.y) * (A.x - C.x);

    const uTop =
        (C.y - A.y) * (A.x - B.x) -
        (C.x - A.x) * (A.y - B.y);

    const bottom =
        (D.y - C.y) * (B.x - A.x) -
        (D.x - C.x) * (B.y - A.y);

    if (bottom !== 0) {

        const t = tTop / bottom;
        const u = uTop / bottom;

        if (t >= 0 && t <= 1 && u >= 0 && u <= 1) {

            return {
                x: lerp(A.x, B.x, t),
                y: lerp(A.y, B.y, t),
                offset: t
            };
        }
    }

    return null;
}

// Check if two rectangular polygons overlap
function polysIntersect(poly1, poly2) {

    const polygons = [poly1, poly2];

    for (let p = 0; p < polygons.length; p++) {

        const polygon = polygons[p];

        for (let i = 0; i < polygon.length; i++) {

            const A = polygon[i];
            const B = polygon[(i + 1) % polygon.length];

            // Find an axis perpendicular to the edge
            const axisX = -(B.y - A.y);
            const axisY = B.x - A.x;

            let min1 = Infinity;
            let max1 = -Infinity;
            let min2 = Infinity;
            let max2 = -Infinity;

            // Project the first polygon onto the axis
            for (let j = 0; j < poly1.length; j++) {

                const projection =
                    poly1[j].x * axisX +
                    poly1[j].y * axisY;

                min1 = Math.min(min1, projection);
                max1 = Math.max(max1, projection);
            }

            // Project the second polygon onto the axis
            for (let j = 0; j < poly2.length; j++) {

                const projection =
                    poly2[j].x * axisX +
                    poly2[j].y * axisY;

                min2 = Math.min(min2, projection);
                max2 = Math.max(max2, projection);
            }

            // A gap means the polygons do not collide
            if (max1 < min2 || max2 < min1) {
                return false;
            }
        }
    }

    return true;
}