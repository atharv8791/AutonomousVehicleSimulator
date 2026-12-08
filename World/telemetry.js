class Telemetry {

    constructor() {

        this.sampleInterval = 200;

        this.reset();
    }

    // Reset session data
    reset() {

        this.startTime = Date.now();
        this.lastSample = 0;

        this.samples = [];
        this.events = [];

        this.maxSpeed = 0;
        this.collisions = 0;

        this.lastDamaged = false;
        this.lastMode = "";
        this.lastTraffic = "";

        this.totalDistance = 0;
        this.lastDistance = 0;
        this.lastCar = null;
    }

    // Get elapsed session time
    getElapsedTime() {

        return (Date.now() - this.startTime) / 1000;
    }

    // Record an event
    log(message) {

        this.events.push({

            time: this.getElapsedTime().toFixed(1),

            message: message
        });
    }

    // Calculate route completion percentage
    getRouteProgress(car, controller) {

        if (
            controller.status === "Destination reached!"
        ) {
            return 100;
        }

        const path = controller.path;

        if (!path || path.length < 2) {
            return 0;
        }

        let totalLength = 0;
        let completedLength = 0;

        for (let i = 1; i < path.length; i++) {

            const length = Math.hypot(
                path[i].x - path[i - 1].x,
                path[i].y - path[i - 1].y
            );

            totalLength += length;

            if (i < controller.waypointIndex) {

                completedLength += length;
            }

            if (i === controller.waypointIndex) {

                let progress = controller.getProgress(
                    car,
                    path[i - 1],
                    path[i]
                );

                progress = Math.max(
                    0,
                    Math.min(1, progress)
                );

                completedLength += length * progress;
            }
        }

        if (totalLength === 0) {
            return 0;
        }

        return Math.round(
            completedLength / totalLength * 100
        );
    }

    // Collect vehicle information
    update(car, controller, trafficRules, emergencyStop) {

        const now = Date.now();

        const speed = Math.abs(car.speed);

        this.maxSpeed = Math.max(
            this.maxSpeed,
            speed
        );

        // Detect vehicle resets
        if (this.lastCar !== car) {

            this.lastCar = car;
            this.lastDistance = 0;
            this.lastDamaged = false;
        }

        // Accumulate distance across vehicle resets
        this.totalDistance += Math.max(
            0,
            car.distanceTravelled - this.lastDistance
        );

        this.lastDistance = car.distanceTravelled;

        // Detect new collisions
        if (car.damaged && !this.lastDamaged) {

            this.collisions++;

            this.log("Vehicle collision detected");
        }

        this.lastDamaged = car.damaged;

        // Determine driving mode
        let mode = "Manual";

        if (controller.active) {

            mode = "Autonomous";
        }

        if (car.damaged) {

            mode = "Crashed";
        }

        if (emergencyStop) {

            mode = "Emergency stop";
        }

        // Record changes in driving mode
        if (mode !== this.lastMode) {

            this.log("Driving mode: " + mode);

            this.lastMode = mode;
        }

        // Record changes in traffic behaviour
        let traffic = controller.active

            ? trafficRules.status

            : "Monitoring inactive";

        // Avoid logging every countdown update
        if (traffic.startsWith("Stop sign: Waiting")) {

            traffic = "Waiting at stop sign";
        }

        if (traffic !== this.lastTraffic) {

            this.log("Traffic: " + traffic);

            this.lastTraffic = traffic;
        }

        // Collect a sample every 200 milliseconds
        if (now - this.lastSample >= this.sampleInterval) {

            this.lastSample = now;

            this.samples.push({

                time: this.getElapsedTime().toFixed(2),

                speed: speed.toFixed(3),

                distance: this.totalDistance.toFixed(2),

                x: car.x.toFixed(2),

                y: car.y.toFixed(2),

                heading: car.angle.toFixed(3),

                routeProgress:
                    this.getRouteProgress(car, controller),

                mode: mode,

                traffic: traffic,

                collisions: this.collisions
            });
        }
    }

    // Download text as a CSV file
    downloadCSV(content, filename) {

        const blob = new Blob(
            [content],
            { type: "text/csv;charset=utf-8;" }
        );

        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");

        link.href = url;
        link.download = filename;

        document.body.appendChild(link);

        link.click();

        link.remove();

        setTimeout(function() {

            URL.revokeObjectURL(url);

        }, 1000);
    }

    // Export vehicle telemetry
    exportCSV() {

        if (this.samples.length === 0) {
            return false;
        }

        const headers = [

            "time_seconds",
            "speed_px_per_frame",
            "distance_px",
            "x",
            "y",
            "heading_radians",
            "route_progress_percent",
            "mode",
            "traffic",
            "collisions"
        ];

        const rows = [headers.join(",")];

        for (let sample of this.samples) {

            rows.push(Object.values(sample).map(value => {

                return '"' +
                    String(value).replace(/"/g, '""') +
                    '"';

            }).join(","));
        }

        this.downloadCSV(
            rows.join("\n"),
            "vehicle-telemetry.csv"
        );

        return true;
    }

    // Export event history
    exportEvents() {

        const rows = ["time_seconds,event"];

        for (let event of this.events) {

            const message =
                event.message.replace(/"/g, '""');

            rows.push(
                event.time + ',"' + message + '"'
            );
        }

        this.downloadCSV(
            rows.join("\n"),
            "vehicle-events.csv"
        );
    }
}