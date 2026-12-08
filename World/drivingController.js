class DrivingController {

    constructor(viewport, scenery, markingEditor) {

        this.viewport = viewport;
        this.scenery = scenery;
        this.markingEditor = markingEditor;

        this.car = null;

        this.active = false;
        this.followCamera = true;

        this.spawn = null;

        this.controls = {
            forward: false,
            backward: false,
            left: false,
            right: false
        };

        this.addEventListeners();
    }

    // Start driving
    start() {

        // Find the first vehicle start marking
        const start = this.markingEditor.markings.find(
            marking => marking.type === "start"
        );

        if (!start) {
            return false;
        }

        const car = new WorldCar(
            start.x,
            start.y,
            start.angle,
            this.scenery
        );

        // Make sure the spawn position is safe
        if (car.checkCollision()) {
            return false;
        }

        this.spawn = {
            x: start.x,
            y: start.y,
            angle: start.angle
        };

        this.car = car;

        this.active = true;
        this.followCamera = true;

        this.resetControls();

        this.viewport.zoom = 1.5;

        this.updateCamera();

        return true;
    }

    // Stop driving
    stop() {

        this.active = false;
        this.car = null;

        this.resetControls();
    }

    // Reset the vehicle
    reset() {

        if (!this.spawn || !this.active) {
            return;
        }

        this.car = new WorldCar(

            this.spawn.x,
            this.spawn.y,
            this.spawn.angle,
            this.scenery
        );

        this.resetControls();

        if (this.followCamera) {
            this.updateCamera();
        }
    }

    // Clear keyboard inputs
    resetControls() {

        this.controls.forward = false;
        this.controls.backward = false;
        this.controls.left = false;
        this.controls.right = false;
    }

    // Make the camera follow the vehicle
    updateCamera() {

        if (!this.car) {
            return;
        }

        const canvas = this.viewport.canvas;

        this.viewport.offsetX =
            canvas.width / 2 -
            this.car.x * this.viewport.zoom;

        this.viewport.offsetY =
            canvas.height / 2 -
            this.car.y * this.viewport.zoom;
    }

    // Handle keyboard input
    addEventListeners() {

        window.addEventListener("keydown", event => {

            if (!this.active) {
                return;
            }

            const key = event.key.toLowerCase();

            switch (key) {

                case "w":
                case "arrowup":
                    this.controls.forward = true;
                    break;

                case "s":
                case "arrowdown":
                    this.controls.backward = true;
                    break;

                case "a":
                case "arrowleft":
                    this.controls.left = true;
                    break;

                case "d":
                case "arrowright":
                    this.controls.right = true;
                    break;

                case "r":

                    if (!event.repeat) {
                        this.reset();
                    }

                    break;

                case "c":

                    if (!event.repeat) {

                        this.followCamera =
                            !this.followCamera;
                    }

                    break;

                default:
                    return;
            }

            event.preventDefault();
        });

        window.addEventListener("keyup", event => {

            const key = event.key.toLowerCase();

            switch (key) {

                case "w":
                case "arrowup":
                    this.controls.forward = false;
                    break;

                case "s":
                case "arrowdown":
                    this.controls.backward = false;
                    break;

                case "a":
                case "arrowleft":
                    this.controls.left = false;
                    break;

                case "d":
                case "arrowright":
                    this.controls.right = false;
                    break;
            }
        });

        // Prevent stuck keys when changing windows
        window.addEventListener("blur", () => {

            this.resetControls();
        });
    }

    // Update vehicle and camera
    update() {

        if (!this.active || !this.car) {
            return;
        }

        this.car.update(this.controls);

        if (
            this.followCamera &&
            !this.viewport.dragging
        ) {

            this.updateCamera();
        }
    }

    // Draw the vehicle
    draw(ctx) {

        if (this.active && this.car) {

            this.car.draw(ctx);
        }
    }
}