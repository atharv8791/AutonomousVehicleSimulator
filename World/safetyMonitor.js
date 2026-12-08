class SafetyMonitor {

    constructor(drivingController, autonomousController) {

        this.drivingController = drivingController;

        this.autonomousController = autonomousController;

        this.emergencyStop = false;

        this.status = "Standby";

        this.lastUpdate = null;

        // Maximum permitted update interruption
        this.timeout = 750;
    }

    // Reset the safety monitor
    reset() {

        this.emergencyStop = false;

        this.lastUpdate = performance.now();

        this.status = "Operational";
    }

    // Activate the emergency stop
    trigger(reason) {

        if (this.emergencyStop) {
            return;
        }

        this.emergencyStop = true;

        this.status = reason;

        this.autonomousController.stop(reason);

        this.drivingController.resetControls();

        if (this.drivingController.car) {

            this.drivingController.car.speed = 0;
        }
    }

    // Monitor vehicle safety
    update() {

        const now = performance.now();

        if (!this.drivingController.active) {

            this.lastUpdate = null;

            this.status = "Standby";

            return false;
        }

        // Check for interrupted simulation updates
        if (
            this.lastUpdate !== null &&
            now - this.lastUpdate > this.timeout
        ) {

            this.trigger("Update timeout");
        }

        this.lastUpdate = now;

        const car = this.drivingController.car;

        if (!car) {

            this.trigger("Vehicle unavailable");
        }

        if (car && car.damaged) {

            this.trigger("Collision detected");
        }

        // Check for invalid vehicle data
        if (car) {

            if (
                !Number.isFinite(car.x) ||
                !Number.isFinite(car.y) ||
                !Number.isFinite(car.speed) ||
                !Number.isFinite(car.angle)
            ) {

                this.trigger("Invalid vehicle data");
            }
        }

        // Prevent movement during an emergency stop
        if (this.emergencyStop) {

            this.drivingController.resetControls();

            if (car) {

                car.speed = 0;
            }

            return false;
        }

        this.status = "Operational";

        return true;
    }
}