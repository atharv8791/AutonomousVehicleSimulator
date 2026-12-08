class GraphEditor {

    constructor(canvas, graph, viewport) {

        this.canvas = canvas;
        this.graph = graph;
        this.viewport = viewport;

        this.selected = null;
        this.hovered = null;

        this.mouse = null;

        this.dragging = false;
        this.dragPoint = null;
        this.startMouse = null;

        this.addEventListeners();
    }

    // Get mouse position in the world
    getMousePosition(event) {

        return this.viewport.getWorldPosition(event);
    }

    // Find the nearest point
    getNearestPoint(mouse) {

        let nearest = null;

        let minDistance = 15 / this.viewport.zoom;

        for (let i = 0; i < this.graph.points.length; i++) {

            const point = this.graph.points[i];

            const distance = Math.hypot(
                point.x - mouse.x,
                point.y - mouse.y
            );

            if (distance < minDistance) {

                nearest = point;
                minDistance = distance;
            }
        }

        return nearest;
    }

    // Select and connect points
    select(point) {

        if (this.selected !== null &&
            this.selected !== point) {

            this.graph.addSegment(
                new Segment(this.selected, point)
            );
        }

        this.selected = point;
    }

    // Reset editor selection
    resetSelection() {

        this.selected = null;
        this.hovered = null;
        this.mouse = null;

        this.dragPoint = null;
        this.startMouse = null;
        this.dragging = false;
    }

    // Mouse and keyboard events
    addEventListeners() {

        this.canvas.addEventListener("mousedown", event => {

            // Disable editing in World Mode
            if (worldMode) {
                return;
            }

            // Ignore middle mouse button
            if (event.button === 1 ||
                this.viewport.dragging) {
                return;
            }

            this.mouse = this.getMousePosition(event);

            const point =
                this.getNearestPoint(this.mouse);

            // Right-click to delete
            if (event.button === 2) {

                if (point !== null) {

                    this.graph.removePoint(point);

                    if (this.selected === point) {
                        this.selected = null;
                    }

                    this.hovered = null;
                }

                return;
            }

            // Only handle left-click
            if (event.button !== 0) {
                return;
            }

            this.startMouse = this.mouse;
            this.dragPoint = point;
            this.dragging = false;
        });

        // Detect mouse movement
        this.canvas.addEventListener("mousemove", event => {

            // Disable editing in World Mode
            if (worldMode) {
                return;
            }

            // Ignore editing while panning
            if (this.viewport.dragging) {

                this.mouse = null;
                this.hovered = null;

                return;
            }

            this.mouse = this.getMousePosition(event);

            this.hovered =
                this.getNearestPoint(this.mouse);

            if (this.startMouse && this.dragPoint) {

                const distance = Math.hypot(
                    this.mouse.x - this.startMouse.x,
                    this.mouse.y - this.startMouse.y
                );

                if (distance > 3 / this.viewport.zoom) {
                    this.dragging = true;
                }

                // Move the point
                if (this.dragging) {

                    this.dragPoint.x = this.mouse.x;
                    this.dragPoint.y = this.mouse.y;
                }
            }
        });

        // Detect when the mouse is released
        window.addEventListener("mouseup", event => {

            if (event.button !== 0 ||
                this.startMouse === null) {
                return;
            }

            // Only create or connect points in Graph Mode
            if (!worldMode &&
                !this.dragging &&
                event.target === this.canvas &&
                !this.viewport.dragging) {

                const mouse =
                    this.getMousePosition(event);

                let point = this.getNearestPoint(mouse);

                // Create a new point
                if (point === null) {

                    point = new Point(mouse.x, mouse.y);

                    this.graph.addPoint(point);
                }

                this.select(point);
            }

            this.dragging = false;
            this.dragPoint = null;
            this.startMouse = null;
        });

        // Disable browser right-click menu
        this.canvas.addEventListener("contextmenu", event => {

            event.preventDefault();
        });

        // Clear mouse preview when leaving canvas
        this.canvas.addEventListener("mouseleave", () => {

            this.mouse = null;
            this.hovered = null;
        });

        // Update mouse position after zooming
        this.canvas.addEventListener("wheel", event => {

            if (worldMode) {
                return;
            }

            this.mouse = this.getMousePosition(event);

            this.hovered =
                this.getNearestPoint(this.mouse);
        });

        // Press Escape to deselect
        document.addEventListener("keydown", event => {

            if (event.key === "Escape") {
                this.selected = null;
            }
        });

        // Reset dragging when browser loses focus
        window.addEventListener("blur", () => {

            this.dragging = false;
            this.dragPoint = null;
            this.startMouse = null;
        });
    }

    // Draw selection highlights
    draw(ctx) {

        ctx.save();

        // Preview the next segment
        if (this.selected &&
            this.mouse &&
            !this.dragging &&
            !this.viewport.dragging) {

            const target = this.hovered || this.mouse;

            ctx.beginPath();

            ctx.setLineDash([6, 5]);

            ctx.strokeStyle = "#facc15";
            ctx.lineWidth = 2;

            ctx.moveTo(
                this.selected.x,
                this.selected.y
            );

            ctx.lineTo(target.x, target.y);

            ctx.stroke();

            ctx.setLineDash([]);
        }

        // Highlight hovered point
        if (this.hovered) {

            ctx.beginPath();

            ctx.arc(
                this.hovered.x,
                this.hovered.y,
                10,
                0,
                Math.PI * 2
            );

            ctx.strokeStyle = "white";
            ctx.lineWidth = 2;
            ctx.stroke();
        }

        // Highlight selected point
        if (this.selected) {

            ctx.beginPath();

            ctx.arc(
                this.selected.x,
                this.selected.y,
                8,
                0,
                Math.PI * 2
            );

            ctx.fillStyle = "#facc15";
            ctx.fill();
        }

        ctx.restore();
    }
}