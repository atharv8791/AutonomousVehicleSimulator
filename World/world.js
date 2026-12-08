// Set up canvas
const canvas = document.getElementById("worldCanvas");

canvas.width = 900;
canvas.height = 600;

const ctx = canvas.getContext("2d");

// Create graph
const graph = new Graph();

// Create initial points
const p1 = new Point(150, 150);
const p2 = new Point(450, 100);
const p3 = new Point(750, 150);
const p4 = new Point(150, 450);
const p5 = new Point(450, 350);
const p6 = new Point(750, 450);

// Add points
graph.addPoint(p1);
graph.addPoint(p2);
graph.addPoint(p3);
graph.addPoint(p4);
graph.addPoint(p5);
graph.addPoint(p6);

// Add segments
graph.addSegment(new Segment(p1, p2));
graph.addSegment(new Segment(p2, p3));
graph.addSegment(new Segment(p1, p4));
graph.addSegment(new Segment(p2, p5));
graph.addSegment(new Segment(p3, p6));
graph.addSegment(new Segment(p4, p5));
graph.addSegment(new Segment(p5, p6));

// Create camera
const viewport = new Viewport(canvas);

// Create graph editor
const editor = new GraphEditor(
    canvas,
    graph,
    viewport
);

// Create world renderer
const worldRenderer = new WorldRenderer(graph);

// Create scenery
const scenery = new Scenery(
    graph,
    worldRenderer.roadWidth
);

// Create marking editor
const markingEditor = new MarkingEditor(
    canvas,
    graph,
    viewport
);

// Current viewing mode
let worldMode = false;

// Create storage system
const worldStorage = new WorldStorage(
    graph,
    scenery,
    markingEditor,
    viewport
);

// Create driving controller
const drivingController = new DrivingController(
    viewport,
    scenery,
    markingEditor
);

// Get HTML elements
const graphStatus =
    document.getElementById("graphStatus");

const clearButton =
    document.getElementById("clearButton");

const resetViewButton =
    document.getElementById("resetViewButton");

const worldButton =
    document.getElementById("worldButton");

const markingSelect =
    document.getElementById("markingSelect");

const clearMarkingsButton =
    document.getElementById("clearMarkingsButton");

const saveButton =
    document.getElementById("saveButton");

const loadButton =
    document.getElementById("loadButton");

const exportButton =
    document.getElementById("exportButton");

const importButton =
    document.getElementById("importButton");

const importFile =
    document.getElementById("importFile");

const storageStatus =
    document.getElementById("storageStatus");

const driveButton =
    document.getElementById("driveButton");

const drivingStatus =
    document.getElementById("drivingStatus");

// Display messages
function showMessage(message, success = true) {

    storageStatus.textContent = message;

    storageStatus.style.color =
        success ? "limegreen" : "orange";
}

// Update interface
function updateWorldMode() {

    editor.resetSelection();

    markingEditor.setType("none");
    markingSelect.value = "none";

    if (worldMode) {

        worldButton.textContent = "Show Graph";

        canvas.style.backgroundColor = "#386641";

        markingSelect.disabled = false;
        clearMarkingsButton.disabled = false;
        driveButton.disabled = false;

    } else {

        worldButton.textContent = "Generate World";

        canvas.style.backgroundColor = "#151b23";

        markingSelect.disabled = true;
        clearMarkingsButton.disabled = true;
        driveButton.disabled = true;
    }
}

// Stop driving and restore editor
function stopDriving() {

    drivingController.stop();

    driveButton.textContent = "Start Driving";

    clearButton.disabled = false;
    resetViewButton.disabled = false;

    saveButton.disabled = false;
    exportButton.disabled = false;

    drivingStatus.textContent = "Driving: Inactive";

    drivingStatus.style.color = "#b0b0b0";

    updateWorldMode();
}

// Clear graph
clearButton.addEventListener("click", function() {

    stopDriving();

    graph.clear();

    editor.resetSelection();

    scenery.generate();

    markingEditor.clear();
});

// Reset camera
resetViewButton.addEventListener("click", function() {

    viewport.reset();

    editor.resetSelection();

    markingEditor.preview = null;
});

// Select marking type
markingSelect.addEventListener("change", function() {

    markingEditor.setType(markingSelect.value);
});

// Clear markings
clearMarkingsButton.addEventListener("click", function() {

    markingEditor.clear();
});

// Switch viewing modes
worldButton.addEventListener("click", function() {

    stopDriving();

    worldMode = !worldMode;

    if (worldMode) {

        scenery.generate();

    } else {

        markingEditor.clear();
    }

    updateWorldMode();
});

// Start or stop driving
driveButton.addEventListener("click", function() {

    if (!worldMode) {
        return;
    }

    if (drivingController.active) {

        stopDriving();
        return;
    }

    if (!drivingController.start()) {

        showMessage(
            "Place a valid Vehicle Start marking first.",
            false
        );

        return;
    }

    markingEditor.setType("none");

    markingSelect.value = "none";

    markingSelect.disabled = true;
    clearMarkingsButton.disabled = true;
    clearButton.disabled = true;
    resetViewButton.disabled = true;

    saveButton.disabled = true;
    exportButton.disabled = true;

    driveButton.textContent = "Stop Driving";

    driveButton.blur();

    showMessage("Vehicle spawned successfully!");
});

// Prevent marking edits while driving
canvas.addEventListener("mousedown", function(event) {

    if (
        drivingController.active &&
        event.button !== 1
    ) {

        event.preventDefault();
        event.stopImmediatePropagation();
    }

}, true);

// Save world
saveButton.addEventListener("click", function() {

    try {

        worldStorage.save();

        showMessage("World saved successfully!");

    } catch (error) {

        showMessage("Unable to save world.", false);
    }
});

// Load world
loadButton.addEventListener("click", function() {

    stopDriving();

    try {

        if (worldStorage.load()) {

            showMessage("World loaded successfully!");

        } else {

            showMessage("No saved world found.", false);
        }

    } catch (error) {

        showMessage("Unable to load world.", false);
    }
});

// Export world
exportButton.addEventListener("click", function() {

    try {

        worldStorage.exportWorld();

        showMessage("World exported successfully!");

    } catch (error) {

        showMessage("Unable to export world.", false);
    }
});

// Open file selection
importButton.addEventListener("click", function() {

    importFile.click();
});

// Import world
importFile.addEventListener("change", async function() {

    const file = importFile.files[0];

    if (!file) {
        return;
    }

    stopDriving();

    try {

        await worldStorage.importWorld(file);

        showMessage("World imported successfully!");

    } catch (error) {

        showMessage("Invalid world file.", false);
    }

    importFile.value = "";
});

// Calculate camera viewing position
function getViewPoint() {

    return new Point(

        (canvas.width / 2 - viewport.offsetX) /
            viewport.zoom,

        (canvas.height / 2 - viewport.offsetY) /
            viewport.zoom
    );
}

// Draw the world
function animate() {

    // Update vehicle
    if (worldMode) {

        drivingController.update();
    }

    ctx.clearRect(
        0,
        0,
        canvas.width,
        canvas.height
    );

    ctx.save();

    viewport.apply(ctx);

    if (worldMode) {

        const viewPoint = getViewPoint();

        // Draw roads
        worldRenderer.draw(ctx);

        // Draw markings
        if (drivingController.active) {

            for (let marking of markingEditor.markings) {

                // Hide start markers while driving
                if (marking.type !== "start") {

                    marking.draw(ctx);
                }
            }

        } else {

            markingEditor.draw(ctx);
        }

        // Draw vehicle
        drivingController.draw(ctx);

        // Draw scenery
        scenery.draw(ctx, viewPoint);

    } else {

        graph.draw(ctx);

        editor.draw(ctx);
    }

    ctx.restore();

    // Display world statistics
    graphStatus.textContent =

        "Points: " + graph.points.length +

        " | Segments: " + graph.segments.length +

        " | Buildings: " +
        (worldMode ? scenery.buildings.length : 0) +

        " | Trees: " +
        (worldMode ? scenery.trees.length : 0) +

        " | Markings: " +
        markingEditor.markings.length +

        " | Zoom: " +
        Math.round(viewport.zoom * 100) + "%" +

        " | Mode: " +
        (worldMode ? "World" : "Graph");

    // Display driving information
    if (
        drivingController.active &&
        drivingController.car
    ) {

        const car = drivingController.car;

        drivingStatus.textContent =

            "Driving: " +
            (car.damaged ? "CRASHED - Press R" : "Active") +

            " | Speed: " +
            Math.abs(car.speed).toFixed(2) + " px/frame" +

            " | Distance: " +
            car.distanceTravelled.toFixed(1) + " px" +

            " | Camera Follow: " +
            (drivingController.followCamera ? "ON" : "OFF");

        drivingStatus.style.color =
            car.damaged ? "#ef4444" : "#4ade80";
    }

    requestAnimationFrame(animate);
}

// Set initial interface
updateWorldMode();

animate();