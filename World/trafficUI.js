// Create traffic rule controller
const trafficRules = new TrafficRules(markingEditor);

// Get traffic status element
const trafficStatus =
    document.getElementById("trafficStatus");

// Store original autonomous start method
const originalAutoStart =
    autonomousController.start.bind(
        autonomousController
    );

// Reset traffic rules when navigation begins
autonomousController.start = function(route) {

    trafficRules.reset();

    return originalAutoStart(route);
};

// Store original autonomous update method
const originalAutoUpdate =
    autonomousController.update.bind(
        autonomousController
    );

// Extend autonomous driving
autonomousController.update = function() {

    // Calculate normal steering and speed controls
    originalAutoUpdate();

    if (!autonomousController.active) {

        trafficStatus.textContent =
            "Traffic: Monitoring inactive";

        return;
    }

    const car = drivingController.car;

    if (!car || car.damaged) {
        return;
    }

    // Calculate the traffic speed limit
    const speedLimit = trafficRules.update(
        car,
        autonomousController
    );

    const controls = drivingController.controls;

    // Stop the vehicle when required
    if (speedLimit === 0) {

        car.speed = 0;

        drivingController.resetControls();

    } else if (Number.isFinite(speedLimit)) {

        // Restrict acceleration
        if (car.speed + car.acceleration > speedLimit) {

            controls.forward = false;
        }

        // Brake when above the permitted speed
        if (car.speed > speedLimit + 0.1) {

            controls.forward = false;
            controls.backward = true;

        } else {

            controls.backward = false;
        }

        // Prevent reversing during automatic braking
        if (car.speed < 0.2) {

            controls.backward = false;
        }
    }

    // Update traffic information
    trafficStatus.textContent =

        "Traffic: " + trafficRules.status;

    if (speedLimit === 0) {

        trafficStatus.style.color = "#ef4444";

    } else if (Number.isFinite(speedLimit)) {

        trafficStatus.style.color = "#facc15";

    } else {

        trafficStatus.style.color = "#4ade80";
    }

    // Display traffic behaviour in autonomous status
    if (trafficRules.status !== "Road clear") {

        autonomousController.status =
            trafficRules.status;
    }
};

// Store original stop method
const originalAutoStop =
    autonomousController.stop.bind(
        autonomousController
    );

// Reset traffic monitoring when driving stops
autonomousController.stop = function(message) {

    originalAutoStop(message);

    trafficRules.reset();

    trafficStatus.textContent =
        "Traffic: Monitoring inactive";

    trafficStatus.style.color = "#b0b0b0";
};

// Store original autonomous drawing method
const originalAutoDraw =
    autonomousController.draw.bind(
        autonomousController
    );

// Highlight detected traffic markings
autonomousController.draw = function(ctx) {

    originalAutoDraw(ctx);

    if (!autonomousController.active) {
        return;
    }

    const marking = trafficRules.detectedMarking;

    if (!marking) {
        return;
    }

    ctx.save();

    // Highlight detected marking
    ctx.beginPath();

    ctx.arc(
        marking.x,
        marking.y,
        27,
        0,
        Math.PI * 2
    );

    ctx.strokeStyle = "#facc15";
    ctx.lineWidth = 2;

    ctx.setLineDash([5, 4]);

    ctx.stroke();

    ctx.restore();
};