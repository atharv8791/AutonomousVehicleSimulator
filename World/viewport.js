class Viewport {

    constructor(canvas) {

        this.canvas = canvas;

        this.zoom = 1;

        this.offsetX = 0;
        this.offsetY = 0;

        this.dragging = false;
        this.lastMouse = null;

        this.panButton = null;

        this.addEventListeners();
    }

    // Convert mouse position to canvas coordinates
    getScreenPosition(event) {

        const rect = this.canvas.getBoundingClientRect();

        return {
            x: (event.clientX - rect.left - this.canvas.clientLeft)
                * this.canvas.width / this.canvas.clientWidth,

            y: (event.clientY - rect.top - this.canvas.clientTop)
                * this.canvas.height / this.canvas.clientHeight
        };
    }

    // Convert screen coordinates into world coordinates
    getWorldPosition(event) {

        const mouse = this.getScreenPosition(event);

        return new Point(
            (mouse.x - this.offsetX) / this.zoom,
            (mouse.y - this.offsetY) / this.zoom
        );
    }

    // Reset the camera
    reset() {

        this.zoom = 1;

        this.offsetX = 0;
        this.offsetY = 0;
    }

    // Apply camera transformations
    apply(ctx) {

        ctx.translate(this.offsetX, this.offsetY);

        ctx.scale(this.zoom, this.zoom);
    }

    // Stop camera movement
    stopPanning() {

        this.dragging = false;
        this.lastMouse = null;
        this.panButton = null;

        this.canvas.style.cursor = "crosshair";
    }

    // Mouse and touchpad controls
    addEventListeners() {

        // Zoom only when holding Ctrl
        this.canvas.addEventListener("wheel", event => {

            // Allow normal webpage scrolling
            if (!event.ctrlKey) {
                return;
            }

            event.preventDefault();

            const mouse = this.getScreenPosition(event);

            const worldX =
                (mouse.x - this.offsetX) / this.zoom;

            const worldY =
                (mouse.y - this.offsetY) / this.zoom;

            if (event.deltaY < 0) {

                this.zoom *= 1.1;

            } else {

                this.zoom /= 1.1;
            }

            // Limit zoom
            this.zoom = Math.max(
                0.25,
                Math.min(4, this.zoom)
            );

            // Keep zoom centred around the mouse
            this.offsetX =
                mouse.x - worldX * this.zoom;

            this.offsetY =
                mouse.y - worldY * this.zoom;

        }, { passive: false });

        // Start panning using either method
        this.canvas.addEventListener("mousedown", event => {

            const middleMouse = event.button === 1;

            const shiftClick =
                event.button === 0 && event.shiftKey;

            if (middleMouse || shiftClick) {

                event.preventDefault();

                // Prevent accidental graph or marking edits
                event.stopImmediatePropagation();

                this.dragging = true;

                this.panButton = event.button;

                this.lastMouse =
                    this.getScreenPosition(event);

                this.canvas.style.cursor = "grabbing";
            }

        }, true);

        // Move the camera while dragging
        window.addEventListener("mousemove", event => {

            if (!this.dragging) {
                return;
            }

            event.preventDefault();
            event.stopImmediatePropagation();

            const mouse = this.getScreenPosition(event);

            this.offsetX +=
                mouse.x - this.lastMouse.x;

            this.offsetY +=
                mouse.y - this.lastMouse.y;

            this.lastMouse = mouse;

        }, true);

        // Stop panning when the button is released
        window.addEventListener("mouseup", event => {

            if (
                this.dragging &&
                event.button === this.panButton
            ) {

                event.preventDefault();
                event.stopImmediatePropagation();

                this.stopPanning();
            }

        }, true);

        // Stop panning if browser loses focus
        window.addEventListener("blur", () => {

            this.stopPanning();
        });
    }
}