// Create route planner
const routePlanner = new RoutePlanner(graph);

// Route planning variables
let routeDestination = null;
let plannedRoute = null;
let selectingDestination = false;

// Get HTML elements
const destinationButton =
    document.getElementById("destinationButton");

const planRouteButton =
    document.getElementById("planRouteButton");

const clearRouteButton =
    document.getElementById("clearRouteButton");

const routeStatus =
    document.getElementById("routeStatus");

// Display route messages
function showRouteMessage(message, success = true) {

    routeStatus.textContent = message;

    routeStatus.style.color =
        success ? "#38bdf8" : "orange";
}

// Clear navigation route
function clearRoute() {

    routeDestination = null;
    plannedRoute = null;

    selectingDestination = false;

    destinationButton.textContent = "Set Destination";

    showRouteMessage("Navigation: No route selected");
}

// Select a destination
destinationButton.addEventListener("click", function() {

    if (!worldMode) {

        showRouteMessage(
            "Generate a world first.",
            false
        );

        return;
    }

    selectingDestination = !selectingDestination;

    // Disable marking placement
    markingEditor.setType("none");
    markingSelect.value = "none";

    if (selectingDestination) {

        destinationButton.textContent = "Cancel Selection";

        showRouteMessage(
            "Click a road to select your destination."
        );

    } else {

        destinationButton.textContent = "Set Destination";

        showRouteMessage("Destination selection cancelled.");
    }
});

// Handle destination placement
canvas.addEventListener("mousedown", function(event) {

    if (
        !worldMode ||
        !selectingDestination ||
        event.button !== 0
    ) {
        return;
    }

    // Prevent other editor actions
    event.preventDefault();
    event.stopImmediatePropagation();

    const mouse = viewport.getWorldPosition(event);

    const road = routePlanner.snapToRoad(mouse);

    // Ensure the destination is on a road
    if (
        !road ||
        road.distance > worldRenderer.roadWidth / 2
    ) {

        showRouteMessage(
            "Select a position on the road.",
            false
        );

        return;
    }

    routeDestination = road.point;

    plannedRoute = null;

    selectingDestination = false;

    destinationButton.textContent = "Set Destination";

    showRouteMessage(
        "Destination selected. Click Plan Route."
    );

}, true);

// Calculate the shortest route
planRouteButton.addEventListener("click", function() {

    if (!worldMode) {

        showRouteMessage(
            "Generate a world first.",
            false
        );

        return;
    }

    if (!routeDestination) {

        showRouteMessage(
            "Select a destination first.",
            false
        );

        return;
    }

    let startPosition = null;

    // Use the current vehicle position when driving
    if (
        drivingController.active &&
        drivingController.car
    ) {

        startPosition = drivingController.car;

    } else {

        // Otherwise use the vehicle start marking
        startPosition = markingEditor.markings.find(

            marking => marking.type === "start"
        );
    }

    if (!startPosition) {

        showRouteMessage(
            "Place a Vehicle Start marking first.",
            false
        );

        return;
    }

    // Calculate the route
    plannedRoute = routePlanner.findRoute(

        startPosition,
        routeDestination
    );

    if (!plannedRoute) {

        showRouteMessage(
            "No available route to destination.",
            false
        );

        return;
    }

    showRouteMessage(

        "Route found! | Distance: " +

        plannedRoute.distance.toFixed(1) + " px" +

        " | Waypoints: " +

        plannedRoute.path.length
    );
});

// Clear route button
clearRouteButton.addEventListener("click", clearRoute);

// Clear old routes when the world changes
worldButton.addEventListener("click", clearRoute);

clearButton.addEventListener("click", clearRoute);

loadButton.addEventListener("click", clearRoute);

importFile.addEventListener("change", clearRoute);

clearMarkingsButton.addEventListener("click", clearRoute);

// Cancel selection when choosing another marking
markingSelect.addEventListener("change", function() {

    selectingDestination = false;

    destinationButton.textContent = "Set Destination";

    plannedRoute = null;
});

// Invalidate routes after marking edits
canvas.addEventListener("mousedown", function(event) {

    if (!worldMode || drivingController.active) {
        return;
    }

    if (
        event.button === 2 ||
        (event.button === 0 && markingEditor.type !== "none")
    ) {

        plannedRoute = null;

        if (routeDestination) {

            showRouteMessage(
                "Markings changed. Plan the route again."
            );
        }
    }
});

// Cancel destination selection using Escape
document.addEventListener("keydown", function(event) {

    if (event.key === "Escape") {

        selectingDestination = false;

        destinationButton.textContent = "Set Destination";
    }
});

// Draw the navigation route
function drawNavigation(ctx) {

    ctx.save();

    if (plannedRoute && plannedRoute.path.length > 1) {

        const path = plannedRoute.path;

        // Draw route outline
        ctx.beginPath();

        ctx.moveTo(path[0].x, path[0].y);

        for (let i = 1; i < path.length; i++) {

            ctx.lineTo(path[i].x, path[i].y);
        }

        ctx.lineCap = "round";
        ctx.lineJoin = "round";

        ctx.strokeStyle = "#075985";
        ctx.lineWidth = 12;

        ctx.stroke();

        // Draw highlighted navigation path
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 7;

        ctx.stroke();

        // Draw waypoints
        for (let point of path) {

            ctx.beginPath();

            ctx.arc(
                point.x,
                point.y,
                4,
                0,
                Math.PI * 2
            );

            ctx.fillStyle = "white";
            ctx.fill();
        }

        // Draw green starting point
        ctx.beginPath();

        ctx.arc(
            path[0].x,
            path[0].y,
            7,
            0,
            Math.PI * 2
        );

        ctx.fillStyle = "#22c55e";
        ctx.fill();
    }

    // Draw destination marker
    if (routeDestination) {

        const x = routeDestination.x;
        const y = routeDestination.y;

        // Destination pin
        ctx.beginPath();

        ctx.moveTo(x, y);

        ctx.lineTo(x - 10, y - 18);
        ctx.lineTo(x + 10, y - 18);

        ctx.closePath();

        ctx.fillStyle = "#dc2626";
        ctx.fill();

        ctx.beginPath();

        ctx.arc(
            x,
            y - 22,
            12,
            0,
            Math.PI * 2
        );

        ctx.fillStyle = "#dc2626";
        ctx.fill();

        ctx.strokeStyle = "white";
        ctx.lineWidth = 2;
        ctx.stroke();

        // Centre of destination pin
        ctx.beginPath();

        ctx.arc(
            x,
            y - 22,
            4,
            0,
            Math.PI * 2
        );

        ctx.fillStyle = "white";
        ctx.fill();
    }

    ctx.restore();
}

// Extend the existing world renderer
const originalRoadDraw =
    worldRenderer.draw.bind(worldRenderer);

worldRenderer.draw = function(ctx) {

    // Draw original roads
    originalRoadDraw(ctx);

    // Draw navigation above the roads
    if (worldMode) {

        drawNavigation(ctx);
    }
};