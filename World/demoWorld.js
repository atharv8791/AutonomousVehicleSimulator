// Get demonstration buttons
const loadDemoButton =
    document.getElementById("loadDemoButton");

const runDemoButton =
    document.getElementById("runDemoButton");

// Generate the demonstration world
function loadDemoWorld() {

    // Stop existing driving sessions
    stopDriving();

    // Clear the current world
    graph.clear();

    markingEditor.clear();

    editor.resetSelection();

    clearRoute();

    // Create city intersections
    const points = [

        new Point(140, 100),
        new Point(450, 100),
        new Point(760, 100),

        new Point(140, 300),
        new Point(450, 300),
        new Point(760, 300),

        new Point(140, 500),
        new Point(450, 500),
        new Point(760, 500)
    ];

    // Add points to graph
    for (let point of points) {

        graph.addPoint(point);
    }

    // Define road connections
    const connections = [

        [0, 1],
        [1, 2],

        [3, 4],
        [4, 5],

        [6, 7],
        [7, 8],

        [0, 3],
        [3, 6],

        [1, 4],
        [4, 7],

        [2, 5],
        [5, 8]
    ];

    // Generate road segments
    for (let connection of connections) {

        graph.addSegment(

            new Segment(
                points[connection[0]],
                points[connection[1]]
            )
        );
    }

    // Generate buildings and trees
    scenery.generate();

    // Create demonstration markings
    const markings = [

        // Vehicle starting position
        new Marking(
            200, 520,
            Math.PI / 2,
            "start"
        ),

        // Stop sign on bottom road
        new Marking(
            330, 520,
            Math.PI / 2,
            "stop"
        ),

        // Traffic light on middle vertical road
        new Marking(
            470, 400,
            0,
            "trafficLight"
        ),

        // Pedestrian crossing
        new Marking(
            570, 300,
            Math.PI / 2,
            "crossing"
        ),

        // Additional traffic lights
        new Marking(
            160, 200,
            0,
            "trafficLight"
        ),

        new Marking(
            740, 400,
            Math.PI,
            "trafficLight"
        ),

        // Additional stop signs
        new Marking(
            310, 120,
            Math.PI / 2,
            "stop"
        ),

        new Marking(
            650, 480,
            -Math.PI / 2,
            "stop"
        ),

        // Additional pedestrian crossings
        new Marking(
            280, 100,
            Math.PI / 2,
            "crossing"
        ),

        new Marking(
            140, 370,
            0,
            "crossing"
        )
    ];

    // Add markings to the world
    for (let marking of markings) {

        markingEditor.markings.push(marking);
    }

    // Reset the camera
    viewport.reset();

    // Activate world mode
    worldMode = true;

    updateWorldMode();

    // Set demonstration destination
    routeDestination = new Point(680, 300);

    // Calculate the demonstration route
    plannedRoute = routePlanner.findRoute(

        markings[0],

        routeDestination
    );

    // Display navigation information
    if (plannedRoute) {

        showRouteMessage(

            "Demo route ready | Distance: " +

            plannedRoute.distance.toFixed(1) +

            " px | Waypoints: " +

            plannedRoute.path.length
        );

    } else {

        showRouteMessage(
            "Unable to generate demo route.",
            false
        );
    }

    showMessage("Demonstration world loaded!");
}

// Load demonstration world
loadDemoButton.addEventListener("click", function() {

    loadDemoWorld();

    loadDemoButton.blur();
});

// Load and automatically run demonstration
runDemoButton.addEventListener("click", function() {

    loadDemoWorld();

    if (plannedRoute) {

        autonomousButton.click();
    }

    runDemoButton.blur();
});