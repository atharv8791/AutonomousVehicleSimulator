class AutonomousController {

    constructor(drivingController) {

        this.drivingController = drivingController;

        this.active = false;

        this.path = [];
        this.waypointIndex = 0;

        this.route = null;

        this.status = "Inactive";

        this.cruiseSpeed = 2.5;
        this.lookAhead = 35;
    }

    // Calculate distance between two points
    distance(a, b) {

        return Math.hypot(
            a.x - b.x,
            a.y - b.y
        );
    }

    // Keep an angle between -PI and PI
    normalizeAngle(angle) {

        while (angle > Math.PI) {
            angle -= Math.PI * 2;
        }

        while (angle < -Math.PI) {
            angle += Math.PI * 2;
        }

        return angle;
    }

    // Start autonomous driving
    start(route) {

        const car = this.drivingController.car;

        if (!car || car.damaged || !route) {
            return false;
        }

        if (route.path.length < 2) {
            return false;
        }

        // Remove duplicate consecutive waypoints
        this.path = [];

        for (let point of route.path) {

            const previous =
                this.path[this.path.length - 1];

            if (!previous ||
                this.distance(previous, point) > 0.01) {

                this.path.push(point);
            }
        }

        if (this.path.length < 2) {
            return false;
        }

        this.route = route;

        // Begin travelling towards the second point
        this.waypointIndex = 1;

        this.active = true;
        this.status = "Following route";

        this.drivingController.resetControls();

        car.speed = 0;

        return true;
    }

    // Stop autonomous driving
    stop(message = "Inactive") {

        this.active = false;

        this.status = message;

        this.drivingController.resetControls();

        if (this.drivingController.car) {

            this.drivingController.car.speed = 0;
        }
    }

    // Find how far the car has travelled along a segment
    getProgress(car, a, b) {

        const dx = b.x - a.x;
        const dy = b.y - a.y;

        const lengthSquared = dx * dx + dy * dy;

        if (lengthSquared === 0) {
            return 1;
        }

        return (
            (car.x - a.x) * dx +
            (car.y - a.y) * dy
        ) / lengthSquared;
    }

    // Find a target point ahead of the vehicle
    getTarget(car) {

        const a = this.path[this.waypointIndex - 1];
        const b = this.path[this.waypointIndex];

        const length = this.distance(a, b);

        if (length === 0) {
            return b;
        }

        let progress = this.getProgress(car, a, b);

        progress = Math.max(
            0,
            Math.min(1, progress)
        );

        // Look ahead along the current road
        const targetProgress = Math.min(
            1,
            progress + this.lookAhead / length
        );

        return {

            x: a.x + (b.x - a.x) * targetProgress,

            y: a.y + (b.y - a.y) * targetProgress
        };
    }

    // Update autonomous vehicle controls
    update() {

        if (!this.active) {
            return;
        }

        const car = this.drivingController.car;

        if (!car) {

            this.stop("Vehicle unavailable");
            return;
        }

        if (car.damaged) {

            this.stop("Collision detected");
            return;
        }

        // Advance through the route
        while (
            this.waypointIndex < this.path.length - 1
        ) {

            const a =
                this.path[this.waypointIndex - 1];

            const b =
                this.path[this.waypointIndex];

            const distance = this.distance(car, b);

            const progress =
                this.getProgress(car, a, b);

            if (
                distance < 14 ||
                (progress >= 1 && distance < 30)
            ) {

                this.waypointIndex++;

            } else {

                break;
            }
        }

        // Check if destination has been reached
        const destination =
            this.path[this.path.length - 1];

        const finalSegment =
            this.waypointIndex === this.path.length - 1;

        const destinationDistance =
            this.distance(car, destination);

        if (finalSegment && destinationDistance < 8) {

            this.stop("Destination reached!");
            return;
        }

        // Calculate target direction
        const target = this.getTarget(car);

        const dx = target.x - car.x;
        const dy = target.y - car.y;

        const targetAngle = Math.atan2(dx, -dy);

        // Calculate steering error
        const angleError = this.normalizeAngle(
            targetAngle - car.angle
        );

        const absoluteError = Math.abs(angleError);

        // Clear previous control inputs
        this.drivingController.resetControls();

        const controls = this.drivingController.controls;

        // Steer towards the target
        if (angleError > 0.035) {

            controls.right = true;

        } else if (angleError < -0.035) {

            controls.left = true;
        }

        // Calculate desired vehicle speed
        let targetSpeed = this.cruiseSpeed;

        // Slow down during turns
        if (absoluteError > 0.8) {

            targetSpeed = 0.45;

        } else if (absoluteError > 0.4) {

            targetSpeed = 0.8;

        } else if (absoluteError > 0.2) {

            targetSpeed = 1.4;
        }

        // Slow down near a waypoint
        const waypoint =
            this.path[this.waypointIndex];

        const waypointDistance =
            this.distance(car, waypoint);

        if (waypointDistance < 45) {

            targetSpeed = Math.min(
                targetSpeed,
                1.2
            );
        }

        // Slow down near the final destination
        if (finalSegment && destinationDistance < 30) {

            targetSpeed = Math.min(
                targetSpeed,
                Math.max(0.4, destinationDistance / 20)
            );
        }

        // Accelerate or brake
        if (car.speed < targetSpeed) {

            controls.forward = true;

        } else if (car.speed > targetSpeed + 0.2) {

            controls.backward = true;
        }

        // Update driving status
        this.status =

            absoluteError > 0.2

                ? "Turning towards waypoint"

                : "Following route";
    }

    // Draw the current target waypoint
    draw(ctx) {

        if (!this.active ||
            !this.drivingController.car) {

            return;
        }

        const car = this.drivingController.car;

        const target = this.getTarget(car);

        ctx.save();

        // Steering target line
        ctx.beginPath();

        ctx.moveTo(car.x, car.y);
        ctx.lineTo(target.x, target.y);

        ctx.strokeStyle = "#facc15";
        ctx.lineWidth = 2;

        ctx.setLineDash([5, 4]);
        ctx.stroke();

        ctx.setLineDash([]);

        // Highlight target point
        ctx.beginPath();

        ctx.arc(
            target.x,
            target.y,
            6,
            0,
            Math.PI * 2
        );

        ctx.fillStyle = "#facc15";
        ctx.fill();

        ctx.restore();
    }
}