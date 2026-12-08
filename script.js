// Get the canvas
const canvas = document.getElementById("carCanvas");

canvas.width = 400;
canvas.height = 600;

const ctx = canvas.getContext("2d");

const statusText = document.getElementById("status");
const modeText = document.getElementById("mode");

// Create the road
const road = new Road(200, 300, 3);

// Vehicle properties
const car = {
    x: 200,
    y: 450,
    width: 30,
    height: 50,
    speed: 0,
    acceleration: 0.2,
    maxSpeed: 5,
    friction: 0.05,
    angle: 0,
    damaged: false
};

// Create traffic manager
const trafficManager = new TrafficManager(road);

trafficManager.initialize(car.y);

const traffic = trafficManager.vehicles;

// Create sensors and driving systems
const sensor = new Sensor(car);
const autopilot = new Autopilot();
const neuralDriver = new NeuralDriver();

// Current driving mode
let drivingMode = "manual";

// Vehicle controls
const controls = {
    forward: false,
    backward: false,
    left: false,
    right: false
};

// Reset controls
function resetControls() {

    controls.forward = false;
    controls.backward = false;
    controls.left = false;
    controls.right = false;
}

// Change driving mode
function setDrivingMode(mode) {

    if (car.damaged) {
        return;
    }

    drivingMode = mode;

    resetControls();

    if (mode === "manual") {

        modeText.textContent = "Driving Mode: Manual";
        modeText.style.color = "white";

    } else if (mode === "autopilot") {

        // Select the closest lane
        autopilot.targetLane = Math.max(
            0,
            Math.min(
                road.laneCount - 1,
                Math.round(
                    (car.x - road.getLaneCenter(0)) /
                    (road.width / road.laneCount)
                )
            )
        );

        autopilot.changingLane = false;

        car.speed = Math.max(0, car.speed);

        car.angle = Math.atan2(
            Math.sin(car.angle),
            Math.cos(car.angle)
        );

        modeText.textContent = "Driving Mode: Autopilot";
        modeText.style.color = "limegreen";

    } else if (mode === "neural") {

        modeText.textContent = "Driving Mode: Neural Network";
        modeText.style.color = "#a78bfa";
    }
}

// Detect pressed keys
document.addEventListener("keydown", function(event) {

    if (event.key.startsWith("Arrow")) {
        event.preventDefault();
    }

    switch (event.key.toLowerCase()) {

        case "m":
            setDrivingMode("manual");
            return;

        case "a":
            setDrivingMode("autopilot");
            return;

        case "n":
            setDrivingMode("neural");
            return;

        case "r":
            location.reload();
            return;
    }

    // Only accept arrow keys in manual mode
    if (drivingMode !== "manual") {
        return;
    }

    switch (event.key) {

        case "ArrowUp":
            controls.forward = true;
            break;

        case "ArrowDown":
            controls.backward = true;
            break;

        case "ArrowLeft":
            controls.left = true;
            break;

        case "ArrowRight":
            controls.right = true;
            break;
    }
});

// Detect released keys
document.addEventListener("keyup", function(event) {

    if (drivingMode !== "manual") {
        return;
    }

    switch (event.key) {

        case "ArrowUp":
            controls.forward = false;
            break;

        case "ArrowDown":
            controls.backward = false;
            break;

        case "ArrowLeft":
            controls.left = false;
            break;

        case "ArrowRight":
            controls.right = false;
            break;
    }
});

// Clear controls when browser loses focus
window.addEventListener("blur", function() {
    resetControls();
});

// Update vehicle movement
function moveCar() {

    if (car.damaged) {
        return;
    }

    // Acceleration and braking
    if (controls.forward) {
        car.speed += car.acceleration;
    }

    if (controls.backward) {
        car.speed -= car.acceleration;
    }

    // Limit maximum speed
    if (car.speed > car.maxSpeed) {
        car.speed = car.maxSpeed;
    }

    if (car.speed < -car.maxSpeed / 2) {
        car.speed = -car.maxSpeed / 2;
    }

    // Prevent reversing in automatic driving modes
    if (drivingMode !== "manual" && car.speed < 0) {
        car.speed = 0;
    }

    // Apply friction
    if (car.speed > 0) {
        car.speed -= car.friction;
    } else if (car.speed < 0) {
        car.speed += car.friction;
    }

    if (Math.abs(car.speed) < car.friction) {
        car.speed = 0;
    }

    // Steering
    if (car.speed !== 0) {

        const direction = car.speed > 0 ? 1 : -1;

        if (controls.left) {
            car.angle -= 0.03 * direction;
        }

        if (controls.right) {
            car.angle += 0.03 * direction;
        }
    }

    // Update vehicle position
    car.x += Math.sin(car.angle) * car.speed;
    car.y -= Math.cos(car.angle) * car.speed;
}

// Calculate the four corners of the vehicle
function getCarPolygon() {

    const corners = [
        { x: -car.width / 2, y: -car.height / 2 },
        { x: car.width / 2, y: -car.height / 2 },
        { x: car.width / 2, y: car.height / 2 },
        { x: -car.width / 2, y: car.height / 2 }
    ];

    const polygon = [];

    for (let i = 0; i < corners.length; i++) {

        const x = corners[i].x;
        const y = corners[i].y;

        polygon.push({

            x: car.x + x * Math.cos(car.angle)
                - y * Math.sin(car.angle),

            y: car.y + x * Math.sin(car.angle)
                + y * Math.cos(car.angle)
        });
    }

    return polygon;
}

// Check for collisions
function checkCollision() {

    const polygon = getCarPolygon();

    // Check road boundaries
    for (let i = 0; i < polygon.length; i++) {

        if (polygon[i].x <= road.left ||
            polygon[i].x >= road.right) {

            return true;
        }
    }

    // Check traffic vehicles
    for (let i = 0; i < traffic.length; i++) {

        if (polysIntersect(
            polygon,
            traffic[i].getPolygon()
        )) {

            return true;
        }
    }

    return false;
}

// Draw the player's vehicle
function drawCar() {

    ctx.save();

    ctx.translate(car.x, car.y);
    ctx.rotate(car.angle);

    // Wheels
    ctx.fillStyle = "#171717";

    ctx.fillRect(-19, -18, 5, 12);
    ctx.fillRect(14, -18, 5, 12);
    ctx.fillRect(-19, 8, 5, 12);
    ctx.fillRect(14, 8, 5, 12);

    // Car body
    ctx.fillStyle = car.damaged ? "gray" : "dodgerblue";

    ctx.fillRect(
        -car.width / 2,
        -car.height / 2,
        car.width,
        car.height
    );

    // Windows
    ctx.fillStyle = "#add8e6";

    ctx.fillRect(-11, -15, 22, 10);
    ctx.fillRect(-11, 10, 22, 8);

    // Headlights
    ctx.fillStyle = "#fff5b0";

    ctx.fillRect(-12, -24, 7, 4);
    ctx.fillRect(5, -24, 7, 4);

    // Taillights
    ctx.fillStyle = "red";

    ctx.fillRect(-12, 20, 7, 4);
    ctx.fillRect(5, 20, 7, 4);

    ctx.restore();
}

// Animation loop
function animate() {

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (!car.damaged) {

        // Update sensor readings
        sensor.update(
            road.getBorders(car.y),
            traffic
        );

        // Select the driving system
        if (drivingMode === "autopilot") {

            autopilot.update(
                car,
                sensor,
                road,
                traffic,
                controls
            );

        } else if (drivingMode === "neural") {

            neuralDriver.update(sensor, controls);
        }

        // Move player's vehicle
        moveCar();

        // Update traffic
        trafficManager.update(car.y);

        // Check collisions
        if (checkCollision()) {

            car.damaged = true;
            car.speed = 0;

            resetControls();

            statusText.textContent =
                "COLLISION DETECTED! Press R to restart.";

            statusText.style.color = "red";
        }
    }

    // Update sensor display
    sensor.update(
        road.getBorders(car.y),
        traffic
    );

    ctx.save();

    // Scrolling camera
    ctx.translate(0, -car.y + canvas.height * 0.75);

    // Draw road
    road.draw(ctx, car.y, canvas.height);

    // Draw traffic
    trafficManager.draw(ctx);

    // Draw sensors and car
    sensor.draw(ctx);
    drawCar();

    ctx.restore();

    requestAnimationFrame(animate);
}

animate();