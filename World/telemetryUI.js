// Create monitoring systems
const telemetry = new Telemetry();

const safetyMonitor = new SafetyMonitor(
    drivingController,
    autonomousController
);

// Create telemetry dashboard
const telemetryDashboard = document.createElement("div");

telemetryDashboard.id = "telemetryDashboard";

telemetryDashboard.style.cssText = `
    max-width: 860px;
    margin: 20px auto;
    padding: 20px;
    background: #151b23;
    border: 1px solid #64748b;
    border-radius: 10px;
    text-align: left;
`;

telemetryDashboard.innerHTML = `
    <h2>Vehicle Telemetry Dashboard</h2>

    <div id="telemetryGrid" style="
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
        gap: 12px;
    "></div>

    <h3>Route Progress</h3>

    <div style="
        background: #334155;
        height: 12px;
        border-radius: 6px;
        overflow: hidden;
    ">
        <div id="routeProgressBar" style="
            background: #38bdf8;
            width: 0%;
            height: 100%;
        "></div>
    </div>

    <p id="routeProgressText">0%</p>

    <h3>Live Speed History</h3>

    <canvas id="speedCanvas"
        width="820"
        height="200"
        style="
            width: 100%;
            background: #0f172a;
            border-radius: 6px;
        ">
    </canvas>

    <h3>Safety Monitoring</h3>

    <p id="safetyStatus">Safety: Standby</p>

    <button id="emergencyButton"
        style="background: #b91c1c;">
        Emergency Stop
    </button>

    <button id="releaseSafetyButton">
        Release Emergency Stop
    </button>

    <h3>Event Log</h3>

    <div id="eventLog" style="
        height: 160px;
        overflow-y: auto;
        background: #0f172a;
        padding: 12px;
        border-radius: 6px;
        font-family: monospace;
        font-size: 13px;
    "></div>

    <br>

    <button id="exportTelemetryButton">
        Export Telemetry CSV
    </button>

    <button id="exportEventsButton">
        Export Event Log
    </button>
`;

// Place dashboard below the world canvas
canvas.insertAdjacentElement(
    "afterend",
    telemetryDashboard
);

// Get dashboard elements
const telemetryGrid =
    document.getElementById("telemetryGrid");

const routeProgressBar =
    document.getElementById("routeProgressBar");

const routeProgressText =
    document.getElementById("routeProgressText");

const safetyStatus =
    document.getElementById("safetyStatus");

const emergencyButton =
    document.getElementById("emergencyButton");

const releaseSafetyButton =
    document.getElementById("releaseSafetyButton");

const eventLog =
    document.getElementById("eventLog");

const speedCanvas =
    document.getElementById("speedCanvas");

const speedCtx =
    speedCanvas.getContext("2d");

let lastDashboardUpdate = 0;
let lastLoggedEventCount = -1;
let lastNavigationStatus = "";

// Create a telemetry statistic
function createStat(label, value, unit = "") {

    return `
        <div style="
            background: #1e293b;
            padding: 15px;
            border-radius: 6px;
        ">

            <div style="
                color: #94a3b8;
                font-size: 13px;
            ">
                ${label}
            </div>

            <div style="
                color: white;
                font-size: 25px;
                font-weight: bold;
                margin-top: 8px;
            ">
                ${value}
            </div>

            <div style="
                color: #94a3b8;
                font-size: 12px;
                margin-top: 4px;
            ">
                ${unit}
            </div>

        </div>
    `;
}

// Draw the live speed graph
function drawSpeedHistory() {

    const width = speedCanvas.width;
    const height = speedCanvas.height;

    speedCtx.clearRect(
        0, 0, width, height
    );

    const padding = 35;

    const graphWidth = width - padding * 2;
    const graphHeight = height - padding * 2;

    const maxSpeed = Math.max(
        4,
        Math.ceil(telemetry.maxSpeed)
    );

    speedCtx.font = "11px Arial";
    speedCtx.textAlign = "right";

    // Draw horizontal grid lines
    for (let i = 0; i <= 4; i++) {

        const y =
            padding + graphHeight * i / 4;

        const value =
            maxSpeed * (1 - i / 4);

        speedCtx.beginPath();

        speedCtx.moveTo(padding, y);

        speedCtx.lineTo(
            width - padding,
            y
        );

        speedCtx.strokeStyle = "#334155";
        speedCtx.lineWidth = 1;

        speedCtx.stroke();

        speedCtx.fillStyle = "#94a3b8";

        speedCtx.fillText(
            value.toFixed(1),
            padding - 8,
            y + 4
        );
    }

    // Display the latest 100 samples
    const samples =
        telemetry.samples.slice(-100);

    if (samples.length < 2) {

        speedCtx.fillStyle = "#94a3b8";

        speedCtx.textAlign = "center";

        speedCtx.fillText(
            "Waiting for vehicle data...",
            width / 2,
            height / 2
        );

        return;
    }

    const firstTime = Number(samples[0].time);

    const lastTime = Number(
        samples[samples.length - 1].time
    );

    const timeRange = Math.max(
        0.2,
        lastTime - firstTime
    );

    // Draw speed line
    speedCtx.beginPath();

    for (let i = 0; i < samples.length; i++) {

        const speed = Number(samples[i].speed);

        const time = Number(samples[i].time);

        const x = padding +

            (time - firstTime) /
            timeRange * graphWidth;

        const y = padding + graphHeight -

            speed / maxSpeed * graphHeight;

        if (i === 0) {

            speedCtx.moveTo(x, y);

        } else {

            speedCtx.lineTo(x, y);
        }
    }

    speedCtx.strokeStyle = "#38bdf8";
    speedCtx.lineWidth = 2.5;

    speedCtx.stroke();

    // Draw time labels
    speedCtx.fillStyle = "#94a3b8";

    speedCtx.textAlign = "left";

    speedCtx.fillText(
        firstTime.toFixed(1) + "s",
        padding,
        height - 10
    );

    speedCtx.textAlign = "right";

    speedCtx.fillText(
        lastTime.toFixed(1) + "s",
        width - padding,
        height - 10
    );
}

// Update dashboard information
function updateTelemetryDashboard(force = false) {

    const now = Date.now();

    // Avoid rebuilding the dashboard every frame
    if (
        !force &&
        now - lastDashboardUpdate < 200
    ) {
        return;
    }

    lastDashboardUpdate = now;

    const car = drivingController.car;

    const speed = car

        ? Math.abs(car.speed)

        : 0;

    let mode = "Inactive";

    if (car && drivingController.active) {

        mode = autonomousController.active

            ? "Autonomous"

            : "Manual";

        if (car.damaged) {

            mode = "Crashed";
        }

        if (safetyMonitor.emergencyStop) {

            mode = "Stopped";
        }
    }

    const progress = car

        ? telemetry.getRouteProgress(
            car,
            autonomousController
        )

        : 0;

    const lastSample =
        telemetry.samples[telemetry.samples.length - 1];

    const elapsed = drivingController.active

        ? telemetry.getElapsedTime()

        : lastSample
            ? Number(lastSample.time)
            : 0;

    // Display statistics
    telemetryGrid.innerHTML =

        createStat(
            "Current Speed",
            speed.toFixed(2),
            "px/frame"
        ) +

        createStat(
            "Maximum Speed",
            telemetry.maxSpeed.toFixed(2),
            "px/frame"
        ) +

        createStat(
            "Distance Travelled",
            telemetry.totalDistance.toFixed(1),
            "pixels"
        ) +

        createStat(
            "Elapsed Time",
            elapsed.toFixed(1),
            "seconds"
        ) +

        createStat(
            "Collisions",
            telemetry.collisions,
            "current session"
        ) +

        createStat(
            "Driving Mode",
            mode
        ) +

        createStat(
            "Recorded Samples",
            telemetry.samples.length
        ) +

        createStat(
            "Heading",
            car
                ? (car.angle * 180 / Math.PI).toFixed(1)
                : "0",
            "degrees"
        );

    // Update route progress
    routeProgressBar.style.width =
        progress + "%";

    routeProgressText.textContent =
        progress + "% Complete";

    // Update safety status
    safetyStatus.textContent =

        "Safety: " + safetyMonitor.status;

    if (safetyMonitor.emergencyStop) {

        safetyStatus.style.color = "#ef4444";

    } else if (drivingController.active) {

        safetyStatus.style.color = "#4ade80";

    } else {

        safetyStatus.style.color = "#94a3b8";
    }

    emergencyButton.disabled =
        !drivingController.active ||
        safetyMonitor.emergencyStop;

    releaseSafetyButton.disabled =
        !drivingController.active ||
        !safetyMonitor.emergencyStop;

    // Update event log
    if (
        lastLoggedEventCount !== telemetry.events.length
    ) {

        lastLoggedEventCount =
            telemetry.events.length;

        eventLog.textContent = "";

        const recentEvents =
            telemetry.events.slice(-100);

        for (let event of recentEvents) {

            const line =
                document.createElement("div");

            line.textContent =

                "[" + event.time + "s] " +

                event.message;

            line.style.color = "#cbd5e1";

            line.style.marginBottom = "5px";

            eventLog.appendChild(line);
        }

        eventLog.scrollTop =
            eventLog.scrollHeight;
    }

    drawSpeedHistory();
}

// Activate emergency stop
function activateEmergencyStop(reason) {

    if (
        !drivingController.active ||
        safetyMonitor.emergencyStop
    ) {
        return;
    }

    safetyMonitor.trigger(reason);

    telemetry.log("SAFETY: " + reason);

    updateTelemetryDashboard(true);
}

// Emergency stop button
emergencyButton.addEventListener("click", function() {

    activateEmergencyStop(
        "Emergency stop activated"
    );

    emergencyButton.blur();
});

// Release emergency stop
releaseSafetyButton.addEventListener("click", function() {

    const car = drivingController.car;

    if (
        !drivingController.active ||
        !car ||
        car.damaged ||
        car.checkCollision() ||
        !Number.isFinite(car.x) ||
        !Number.isFinite(car.y) ||
        !Number.isFinite(car.angle)
    ) {

        showMessage(
            "Reset the vehicle before releasing the stop.",
            false
        );

        return;
    }

    safetyMonitor.reset();

    drivingController.resetControls();

    telemetry.log("Emergency stop released");

    updateTelemetryDashboard(true);

    releaseSafetyButton.blur();
});

// Emergency stop keyboard shortcut
window.addEventListener("keydown", function(event) {

    if (
        event.key === "Escape" &&
        drivingController.active
    ) {

        activateEmergencyStop(
            "Keyboard emergency stop"
        );

        event.preventDefault();
    }
});

// Stop when the browser loses focus
window.addEventListener("blur", function() {

    activateEmergencyStop(
        "Browser focus lost"
    );
});

// Stop when the browser tab is hidden
document.addEventListener(
    "visibilitychange",
    function() {

        if (document.hidden) {

            activateEmergencyStop(
                "Browser tab hidden"
            );
        }
    }
);

// Export telemetry data
document.getElementById(
    "exportTelemetryButton"
).addEventListener("click", function() {

    if (telemetry.exportCSV()) {

        showMessage("Telemetry CSV exported!");

    } else {

        showMessage(
            "No telemetry data recorded.",
            false
        );
    }
});

// Export event log
document.getElementById(
    "exportEventsButton"
).addEventListener("click", function() {

    telemetry.exportEvents();

    showMessage("Event log exported!");
});

// Prevent autonomous start while emergency stop is active
const monitoredAutoStart =

    autonomousController.start.bind(
        autonomousController
    );

autonomousController.start = function(route) {

    if (safetyMonitor.emergencyStop) {

        return false;
    }

    const started = monitoredAutoStart(route);

    if (started) {

        telemetry.log(
            "Autonomous navigation activated"
        );
    }

    return started;
};

// Extend vehicle spawning
const monitoredDrivingStart =

    drivingController.start.bind(
        drivingController
    );

drivingController.start = function() {

    const started = monitoredDrivingStart();

    if (started) {

        telemetry.reset();

        safetyMonitor.reset();

        autonomousController.path = [];

        autonomousController.waypointIndex = 0;

        lastNavigationStatus = "";

        lastLoggedEventCount = -1;

        telemetry.log("Vehicle spawned");
    }

    return started;
};

// Record vehicle resets
const monitoredDrivingReset =

    drivingController.reset.bind(
        drivingController
    );

drivingController.reset = function() {

    monitoredDrivingReset();

    if (drivingController.active) {

        telemetry.log("Vehicle reset");
    }

    // Emergency stop remains active until released
};

// Record the end of a driving session
const monitoredDrivingStop =

    drivingController.stop.bind(
        drivingController
    );

drivingController.stop = function() {

    if (drivingController.active) {

        telemetry.log("Driving session ended");
    }

    monitoredDrivingStop();

    safetyMonitor.emergencyStop = false;
    safetyMonitor.lastUpdate = null;
    safetyMonitor.status = "Standby";

    updateTelemetryDashboard(true);
};

// Extend the existing driving update loop
const monitoredDrivingUpdate =

    drivingController.update.bind(
        drivingController
    );

drivingController.update = function() {

    if (!drivingController.active) {

        updateTelemetryDashboard();

        return;
    }

    const wasStopped =
        safetyMonitor.emergencyStop;

    // Check safety before moving
    const safe = safetyMonitor.update();

    if (safe) {

        // Run existing vehicle and autonomous logic
        monitoredDrivingUpdate();

        // Check safety again after moving
        safetyMonitor.update();

    } else {

        updateAutonomousUI();
    }

    // Record new safety failures
    if (
        !wasStopped &&
        safetyMonitor.emergencyStop
    ) {

        telemetry.log(
            "SAFETY: " + safetyMonitor.status
        );
    }

    const car = drivingController.car;

    if (car) {

        telemetry.update(

            car,

            autonomousController,

            trafficRules,

            safetyMonitor.emergencyStop
        );
    }

    // Record important navigation events
    const navigationStatus =
        autonomousController.status;

    if (
        navigationStatus !== lastNavigationStatus
    ) {

        if (
            navigationStatus === "Destination reached!" ||
            navigationStatus === "Manual override" ||
            navigationStatus === "Route changed"
        ) {

            telemetry.log(navigationStatus);
        }

        lastNavigationStatus = navigationStatus;
    }

    updateTelemetryDashboard();
};

// Initialize dashboard
updateTelemetryDashboard(true);