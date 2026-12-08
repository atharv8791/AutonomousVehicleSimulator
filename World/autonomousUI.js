// Create autonomous controller
const autonomousController = new AutonomousController(
    drivingController
);

// Get HTML elements
const autonomousButton =
    document.getElementById("autonomousButton");

const autonomousStatus =
    document.getElementById("autonomousStatus");

// Update autonomous driving interface
function updateAutonomousUI() {

    autonomousButton.textContent =

        autonomousController.active

            ? "Stop Autonomous Driving"

            : "Start Autonomous Driving";

    autonomousStatus.textContent =

        "Autonomous: " +
        autonomousController.status;

    if (autonomousController.active) {

        autonomousStatus.textContent +=

            " | Waypoint: " +

            autonomousController.waypointIndex +

            "/" +

            (autonomousController.path.length - 1);
    }

    if (
        autonomousController.status ===
        "Collision detected"
    ) {

        autonomousStatus.style.color = "#ef4444";

    } else if (
        autonomousController.active ||
        autonomousController.status ===
        "Destination reached!"
    ) {

        autonomousStatus.style.color = "#4ade80";

    } else {

        autonomousStatus.style.color = "#b0b0b0";
    }
}

// Start or stop autonomous driving
autonomousButton.addEventListener("click", function() {

    if (autonomousController.active) {

        autonomousController.stop("Stopped manually");

        updateAutonomousUI();

        return;
    }

    // Check whether world mode is active
    if (!worldMode) {

        showRouteMessage(
            "Generate a world first.",
            false
        );

        return;
    }

    // Check whether a route exists
    if (!plannedRoute || !routeDestination) {

        showRouteMessage(
            "Select a destination and plan a route first.",
            false
        );

        return;
    }

    // Spawn a vehicle if one is not active
    if (!drivingController.active) {

        driveButton.click();
    }

    const car = drivingController.car;

    if (!car || car.damaged) {

        showRouteMessage(
            "Spawn or reset your vehicle first.",
            false
        );

        return;
    }

    // Recalculate the route from the current car position
    plannedRoute = routePlanner.findRoute(
        car,
        routeDestination
    );

    if (!plannedRoute) {

        showRouteMessage(
            "No available route to destination.",
            false
        );

        return;
    }

    // Activate autonomous driving
    if (autonomousController.start(plannedRoute)) {

        showRouteMessage(
            "Autonomous navigation activated!"
        );

    } else {

        showRouteMessage(
            "Unable to start autonomous navigation.",
            false
        );
    }

    autonomousButton.blur();

    updateAutonomousUI();
});

// Store the original vehicle update method
const originalDrivingUpdate =
    drivingController.update.bind(drivingController);

// Extend the driving update method
drivingController.update = function() {

    if (autonomousController.active) {

        // Stop if the route changes
        if (
            !plannedRoute ||
            plannedRoute !== autonomousController.route
        ) {

            autonomousController.stop("Route changed");

        } else {

            // Calculate autonomous driving inputs
            autonomousController.update();
        }
    }

    // Apply existing vehicle physics
    originalDrivingUpdate();

    // Check for a collision after moving
    if (
        autonomousController.active &&
        drivingController.car &&
        drivingController.car.damaged
    ) {

        autonomousController.stop("Collision detected");
    }

    updateAutonomousUI();
};

// Store the original stop method
const originalDrivingStop =
    drivingController.stop.bind(drivingController);

// Stop autonomous mode when driving ends
drivingController.stop = function() {

    autonomousController.stop();

    originalDrivingStop();

    updateAutonomousUI();
};

// Store the original draw method
const originalDrivingDraw =
    drivingController.draw.bind(drivingController);

// Draw vehicle and autonomous steering target
drivingController.draw = function(ctx) {

    originalDrivingDraw(ctx);

    autonomousController.draw(ctx);
};

// Allow the driver to take manual control
window.addEventListener("keydown", function(event) {

    if (!autonomousController.active) {
        return;
    }

    const key = event.key.toLowerCase();

    const manualKeys = [

        "w",
        "a",
        "s",
        "d",
        "arrowup",
        "arrowdown",
        "arrowleft",
        "arrowright",
        "r"
    ];

    if (manualKeys.includes(key)) {

        autonomousController.stop("Manual override");

        updateAutonomousUI();
    }

    // Emergency stop
    if (key === "escape") {

        autonomousController.stop("Emergency stop");

        event.preventDefault();

        updateAutonomousUI();
    }

}, true);

// Initialize autonomous interface
updateAutonomousUI();