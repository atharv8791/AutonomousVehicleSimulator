class TrafficRules {

    constructor(markingEditor) {

        this.markingEditor = markingEditor;

        this.detectionDistance = 110;
        this.stopDuration = 2000;

        this.completedStops = new Set();
        this.committedLights = new Set();

        this.waitingAt = null;
        this.waitStart = null;

        this.status = "Road clear";
        this.detectedMarking = null;
    }

    // Reset traffic rule information
    reset() {

        this.completedStops.clear();
        this.committedLights.clear();

        this.waitingAt = null;
        this.waitStart = null;

        this.detectedMarking = null;
        this.status = "Road clear";
    }

    // Normalize an angle
    normalizeAngle(angle) {

        while (angle > Math.PI) {
            angle -= Math.PI * 2;
        }

        while (angle < -Math.PI) {
            angle += Math.PI * 2;
        }

        return angle;
    }

    // Find traffic markings ahead on the current route
    detectAhead(car, controller) {

        const a =
            controller.path[controller.waypointIndex - 1];

        const b =
            controller.path[controller.waypointIndex];

        if (!a || !b) {
            return [];
        }

        const dx = b.x - a.x;
        const dy = b.y - a.y;

        const length = Math.hypot(dx, dy);

        if (length === 0) {
            return [];
        }

        const ux = dx / length;
        const uy = dy / length;

        const routeAngle = Math.atan2(ux, -uy);

        const detected = [];

        for (let marking of this.markingEditor.markings) {

            // Ignore vehicle starting positions
            if (marking.type === "start") {
                continue;
            }

            // Calculate position along the route
            const mx = marking.x - a.x;
            const my = marking.y - a.y;

            const along = mx * ux + my * uy;

            const lateral = Math.abs(
                mx * uy - my * ux
            );

            // Ignore markings on unrelated roads
            if (
                along < -5 ||
                along > length + 5 ||
                lateral > 30
            ) {
                continue;
            }

            // Ignore signs facing the opposite direction
            if (marking.type !== "crossing") {

                const angleDifference = Math.abs(

                    this.normalizeAngle(
                        marking.angle - routeAngle
                    )
                );

                if (angleDifference > Math.PI / 4) {
                    continue;
                }
            }

            // Distance ahead of the car
            const forwardDistance =

                (marking.x - car.x) * ux +

                (marking.y - car.y) * uy;

            // Ignore markings too far away or behind
            if (
                forwardDistance < -35 ||
                forwardDistance > this.detectionDistance
            ) {
                continue;
            }

            // Distance from front bumper to stop line
            const stopDistance =

                forwardDistance - 18 - car.height / 2;

            detected.push({

                marking: marking,

                distance: forwardDistance,

                stopDistance: stopDistance
            });
        }

        // Closest markings first
        detected.sort(
            (a, b) => a.distance - b.distance
        );

        return detected;
    }

    // Calculate a safe approach speed
    getApproachSpeed(distance) {

        if (distance <= 3) {
            return 0;
        }

        return Math.min(
            2.5,
            Math.sqrt(2 * 0.1 * (distance - 3))
        );
    }

    // Decide whether the vehicle should slow or stop
    update(car, controller) {

        this.status = "Road clear";
        this.detectedMarking = null;

        let speedLimit = Infinity;

        const detected = this.detectAhead(
            car,
            controller
        );

        for (let item of detected) {

            const marking = item.marking;
            const distance = item.distance;
            const stopDistance = item.stopDistance;

            // Stop sign behaviour
            if (marking.type === "stop") {

                if (this.completedStops.has(marking)) {
                    continue;
                }

                // Ignore stop lines already passed
                if (
                    stopDistance < -12 &&
                    this.waitingAt !== marking
                ) {
                    continue;
                }

                this.detectedMarking = marking;

                if (stopDistance <= 3) {

                    speedLimit = 0;

                    if (this.waitingAt !== marking) {

                        this.waitingAt = marking;
                        this.waitStart = null;
                    }

                    if (Math.abs(car.speed) < 0.05) {

                        if (this.waitStart === null) {

                            this.waitStart = Date.now();
                        }

                        const elapsed =
                            Date.now() - this.waitStart;

                        const remaining = Math.max(

                            0,

                            this.stopDuration - elapsed
                        );

                        this.status =

                            "Stop sign: Waiting " +

                            (remaining / 1000).toFixed(1) +

                            "s";

                        // Stop completed
                        if (elapsed >= this.stopDuration) {

                            this.completedStops.add(marking);

                            this.waitingAt = null;
                            this.waitStart = null;

                            speedLimit = Infinity;

                            this.status = "Stop completed";

                            continue;
                        }

                    } else {

                        this.status = "Stopping";
                    }

                    return speedLimit;
                }

                this.status = "Approaching stop sign";

                return this.getApproachSpeed(
                    stopDistance
                );
            }

            // Traffic light behaviour
            if (marking.type === "trafficLight") {

                const state = marking.getLightState();

                this.detectedMarking = marking;

                // Already committed to passing this light
                if (this.committedLights.has(marking)) {

                    continue;
                }

                // Do not stop for a light already passed
                if (stopDistance < -12) {
                    continue;
                }

                if (state === "green") {

                    this.status = "Green light: Proceed";

                    continue;
                }

                if (state === "yellow") {

                    const brakingDistance =

                        car.speed * car.speed / 0.4;

                    // Too close to stop comfortably
                    if (
                        car.speed > 0.5 &&
                        stopDistance < brakingDistance + 3
                    ) {

                        this.committedLights.add(marking);

                        this.status =
                            "Yellow light: Proceeding";

                        continue;
                    }
                }

                // Stop for red or yellow lights
                this.status =

                    stopDistance <= 3

                        ? state.toUpperCase() +
                          " light: Waiting"

                        : "Approaching " +
                          state + " light";

                return this.getApproachSpeed(
                    stopDistance
                );
            }

            // Pedestrian crossing behaviour
            if (marking.type === "crossing") {

                if (distance < 75 && distance > -30) {

                    this.detectedMarking = marking;

                    this.status =
                        "Pedestrian crossing: Slowing";

                    speedLimit = Math.min(
                        speedLimit,
                        0.8
                    );
                }
            }
        }

        return speedLimit;
    }
}