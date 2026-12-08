class MarkingEditor {

    constructor(canvas, graph, viewport) {

        this.canvas = canvas;
        this.graph = graph;
        this.viewport = viewport;

        this.markings = [];

        this.type = "none";
        this.preview = null;

        this.addEventListeners();
    }

    // Change marking type
    setType(type) {

        this.type = type;
        this.preview = null;
    }

    // Remove all markings
    clear() {

        this.markings = [];
        this.preview = null;
    }

    // Find the nearest road
    getNearestRoad(mouse) {

        let nearest = null;
        let minDistance = 40;

        for (let segment of this.graph.segments) {

            const A = segment.p1;
            const B = segment.p2;

            const dx = B.x - A.x;
            const dy = B.y - A.y;

            const lengthSquared = dx * dx + dy * dy;

            if (lengthSquared === 0) {
                continue;
            }

            let t = (
                (mouse.x - A.x) * dx +
                (mouse.y - A.y) * dy
            ) / lengthSquared;

            t = Math.max(0, Math.min(1, t));

            const x = A.x + t * dx;
            const y = A.y + t * dy;

            const distance = Math.hypot(
                mouse.x - x,
                mouse.y - y
            );

            if (distance < minDistance) {

                minDistance = distance;

                nearest = {
                    x: x,
                    y: y,
                    dx: dx,
                    dy: dy
                };
            }
        }

        return nearest;
    }

    // Create a marking aligned with the road
    createMarking(mouse) {

        const road = this.getNearestRoad(mouse);

        if (road === null) {
            return null;
        }

        const length = Math.hypot(
            road.dx,
            road.dy
        );

        const normalX = -road.dy / length;
        const normalY = road.dx / length;

        const side =
            (mouse.x - road.x) * normalX +
            (mouse.y - road.y) * normalY;

        const direction = side >= 0 ? 1 : -1;

        let angle = Math.atan2(
            road.dy,
            road.dx
        ) + Math.PI / 2;

        let x = road.x;
        let y = road.y;

        // Position the marking in the selected lane
        if (this.type !== "crossing") {

            x += normalX * 20 * direction;
            y += normalY * 20 * direction;

            // Face the appropriate driving direction
            if (direction < 0) {

                angle += Math.PI;
            }
        }

        return new Marking(
            x,
            y,
            angle,
            this.type
        );
    }

    // Mouse events
    addEventListeners() {

        // Preview the marking
        this.canvas.addEventListener(
            "mousemove", event => {

                if (!worldMode ||
                    this.type === "none" ||
                    this.viewport.dragging) {

                    this.preview = null;
                    return;
                }

                const mouse =
                    this.viewport.getWorldPosition(event);

                this.preview = this.createMarking(mouse);
            }
        );

        // Place or delete markings
        this.canvas.addEventListener(
            "mousedown", event => {

                if (!worldMode ||
                    this.viewport.dragging) {

                    return;
                }

                const mouse =
                    this.viewport.getWorldPosition(event);

                // Left-click to place
                if (event.button === 0 &&
                    this.type !== "none") {

                    const marking =
                        this.createMarking(mouse);

                    if (marking !== null) {

                        // Prevent overlapping markings
                        let overlaps = false;

                        for (let existing of this.markings) {

                            const distance = Math.hypot(
                                existing.x - marking.x,
                                existing.y - marking.y
                            );

                            if (distance < 30) {

                                overlaps = true;
                                break;
                            }
                        }

                        if (!overlaps) {

                            this.markings.push(marking);
                        }
                    }
                }

                // Right-click to delete
                if (event.button === 2) {

                    let nearest = null;
                    let minDistance = 30;

                    for (let marking of this.markings) {

                        const distance = Math.hypot(
                            mouse.x - marking.x,
                            mouse.y - marking.y
                        );

                        if (distance < minDistance) {

                            nearest = marking;
                            minDistance = distance;
                        }
                    }

                    if (nearest !== null) {

                        this.markings =
                            this.markings.filter(
                                m => m !== nearest
                            );
                    }
                }
            }
        );

        // Remove preview when leaving the canvas
        this.canvas.addEventListener(
            "mouseleave", () => {

                this.preview = null;
            }
        );

        // Update preview when zooming
        this.canvas.addEventListener(
            "wheel", event => {

                if (!worldMode ||
                    this.type === "none") {

                    return;
                }

                const mouse =
                    this.viewport.getWorldPosition(event);

                this.preview = this.createMarking(mouse);
            }
        );
    }

    // Draw all markings
    draw(ctx) {

        for (let marking of this.markings) {

            marking.draw(ctx);
        }

        // Transparent placement preview
        if (this.preview !== null &&
            !this.viewport.dragging) {

            ctx.save();

            ctx.globalAlpha = 0.5;

            this.preview.draw(ctx);

            ctx.restore();
        }
    }
}