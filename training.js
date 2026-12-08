class Trainer {

    constructor(road) {

        this.road = road;

        this.populationSize = 100;
        this.totalGenerations = 8;
        this.mutationRate = 0.15;
        this.maxFrames = 1000;

        this.generation = 1;
        this.bestBrain = null;
        this.bestScore = -Infinity;

        this.running = false;

        this.trainingSeeds = [12, 45, 78, 123, 456];
        this.testingSeeds = [789, 987, 1234];
    }

    // Create a copy of a neural network
    copyBrain(brain) {

        const copy = new NeuralNetwork([5, 6, 4]);

        for (let i = 0; i < brain.levels.length; i++) {

            const original = brain.levels[i];
            const level = copy.levels[i];

            for (let j = 0; j < original.weights.length; j++) {

                level.weights[j] =
                    original.weights[j].slice();
            }

            level.biases = original.biases.slice();
        }

        return copy;
    }

    // Modify weights and biases
    mutate(brain) {

        for (let i = 0; i < brain.levels.length; i++) {

            const level = brain.levels[i];

            for (let j = 0; j < level.weights.length; j++) {

                for (let k = 0; k < level.weights[j].length; k++) {

                    level.weights[j][k] = lerp(
                        level.weights[j][k],
                        Math.random() * 2 - 1,
                        this.mutationRate
                    );
                }
            }

            for (let j = 0; j < level.biases.length; j++) {

                level.biases[j] = lerp(
                    level.biases[j],
                    Math.random() * 2 - 1,
                    this.mutationRate
                );
            }
        }
    }

    // Create a repeatable random number generator
    createRandom(seed) {

        let value = seed;

        return function() {

            value = (value * 16807) % 2147483647;

            return (value - 1) / 2147483646;
        };
    }

    // Create a training vehicle
    createVehicle() {

        return {
            x: 200,
            y: 450,
            width: 30,
            height: 50,
            speed: 0,
            acceleration: 0.2,
            maxSpeed: 5,
            friction: 0.05,
            angle: 0
        };
    }

    // Generate different traffic scenarios
    createTraffic(seed) {

        const random = this.createRandom(seed);

        const vehicles = [];

        let y = 200;

        for (let i = 0; i < 18; i++) {

            const lane = Math.floor(
                random() * this.road.laneCount
            );

            const speed = 1.5 + random() * 1.5;

            vehicles.push(
                new TrafficCar(
                    this.road.getLaneCenter(lane),
                    y,
                    speed,
                    "red"
                )
            );

            y -= 150 + random() * 150;
        }

        return vehicles;
    }

    // Move the training vehicle
    moveVehicle(vehicle, outputs) {

        if (outputs[0] === 1) {
            vehicle.speed += vehicle.acceleration;
        }

        if (outputs[1] === 1) {
            vehicle.speed -= vehicle.acceleration;
        }

        vehicle.speed = Math.max(
            0,
            Math.min(vehicle.maxSpeed, vehicle.speed)
        );

        vehicle.speed = Math.max(
            0,
            vehicle.speed - vehicle.friction
        );

        if (vehicle.speed < vehicle.friction) {
            vehicle.speed = 0;
        }

        if (vehicle.speed > 0) {

            if (outputs[2] === 1) {
                vehicle.angle -= 0.03;
            }

            if (outputs[3] === 1) {
                vehicle.angle += 0.03;
            }
        }

        vehicle.x +=
            Math.sin(vehicle.angle) * vehicle.speed;

        vehicle.y -=
            Math.cos(vehicle.angle) * vehicle.speed;
    }

    // Calculate vehicle corners
    getPolygon(vehicle) {

        const corners = [
            { x: -15, y: -25 },
            { x: 15, y: -25 },
            { x: 15, y: 25 },
            { x: -15, y: 25 }
        ];

        const polygon = [];

        for (let i = 0; i < corners.length; i++) {

            const x = corners[i].x;
            const y = corners[i].y;

            polygon.push({

                x: vehicle.x +
                    x * Math.cos(vehicle.angle) -
                    y * Math.sin(vehicle.angle),

                y: vehicle.y +
                    x * Math.sin(vehicle.angle) +
                    y * Math.cos(vehicle.angle)
            });
        }

        return polygon;
    }

    // Detect collisions
    checkCollision(vehicle, traffic) {

        const polygon = this.getPolygon(vehicle);

        for (let i = 0; i < polygon.length; i++) {

            if (polygon[i].x <= this.road.left ||
                polygon[i].x >= this.road.right) {

                return true;
            }
        }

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

    // Evaluate one neural network
    evaluate(brain, seed) {

        const vehicle = this.createVehicle();
        const traffic = this.createTraffic(seed);
        const sensor = new Sensor(vehicle);

        const startY = vehicle.y;

        let crashed = false;
        let idleFrames = 0;

        for (let frame = 0; frame < this.maxFrames; frame++) {

            // Update sensors
            sensor.update(
                this.road.getBorders(vehicle.y),
                traffic
            );

            const inputs = [];

            for (let i = 0; i < sensor.readings.length; i++) {

                const reading = sensor.readings[i];

                inputs.push(
                    reading === null
                        ? 0
                        : 1 - reading.offset
                );
            }

            // Calculate driving commands
            const outputs = brain.feedForward(inputs);

            this.moveVehicle(vehicle, outputs);

            // Move traffic
            for (let i = 0; i < traffic.length; i++) {
                traffic[i].update();
            }

            // Check for crashes
            if (this.checkCollision(vehicle, traffic)) {

                crashed = true;
                break;
            }

            // Track stationary vehicles
            if (vehicle.speed < 0.1) {
                idleFrames++;
            } else {
                idleFrames = 0;
            }

            // Stop evaluating vehicles that remain stationary
            if (idleFrames > 120) {
                break;
            }
        }

        const distance = Math.max(0, startY - vehicle.y);

        let score = distance;

        // Strong penalty for crashing
        if (crashed) {
            score -= 1000;
        }

        // Penalize vehicles that barely move
        if (distance < 100) {
            score -= 500;
        }

        return {
            score: score,
            distance: distance,
            crashed: crashed
        };
    }

    // Calculate average fitness
    getFitness(brain) {

        let totalScore = 0;

        for (let i = 0; i < this.trainingSeeds.length; i++) {

            const result = this.evaluate(
                brain,
                this.trainingSeeds[i]
            );

            totalScore += result.score;
        }

        return totalScore / this.trainingSeeds.length;
    }

    // Test the brain on unfamiliar scenarios
    testBrain(brain) {

        let totalDistance = 0;
        let crashes = 0;

        for (let i = 0; i < this.testingSeeds.length; i++) {

            const result = this.evaluate(
                brain,
                this.testingSeeds[i]
            );

            totalDistance += result.distance;

            if (result.crashed) {
                crashes++;
            }
        }

        return {
            averageDistance:
                totalDistance / this.testingSeeds.length,

            crashes: crashes,

            scenarios: this.testingSeeds.length
        };
    }

    // Train multiple generations
    start(onProgress, onComplete) {

        if (this.running) {
            return;
        }

        this.running = true;
        this.generation = 1;

        let vehicleIndex = 0;

        let parent = this.bestBrain
            ? this.copyBrain(this.bestBrain)
            : null;

        // Recalculate fitness under the new scoring system
        if (parent !== null) {

            this.bestScore = this.getFitness(parent);

        } else {

            this.bestScore = -Infinity;
        }

        const trainBatch = () => {

            let brain;

            // Generate or copy a brain
            if (parent === null) {

                brain = new NeuralNetwork([5, 6, 4]);

            } else {

                brain = this.copyBrain(parent);

                if (vehicleIndex !== 0) {
                    this.mutate(brain);
                }
            }

            // Evaluate the brain
            const score = this.getFitness(brain);

            // Keep the best-performing brain
            if (score > this.bestScore ||
                this.bestBrain === null) {

                this.bestScore = score;
                this.bestBrain = this.copyBrain(brain);
            }

            vehicleIndex++;

            onProgress(
                this.generation,
                vehicleIndex,
                this.bestScore
            );

            // Check if the generation is complete
            if (vehicleIndex >= this.populationSize) {

                if (this.generation >= this.totalGenerations) {

                    this.running = false;

                    const testResults =
                        this.testBrain(this.bestBrain);

                    onComplete(
                        this.copyBrain(this.bestBrain),
                        testResults
                    );

                    return;
                }

                parent = this.copyBrain(this.bestBrain);

                this.generation++;
                vehicleIndex = 0;
            }

            requestAnimationFrame(trainBatch);
        };

        requestAnimationFrame(trainBatch);
    }
}


// Create training system
const trainer = new Trainer(road);

const trainingText =
    document.getElementById("trainingStatus");


// Press T to begin training
document.addEventListener("keydown", function(event) {

    if (event.key.toLowerCase() !== "t" ||
        event.repeat ||
        trainer.running) {

        return;
    }

    trainingText.style.color = "orange";

    trainer.start(

        function(generation, tested, score) {

            trainingText.textContent =

                "Generation: " + generation +
                "/" + trainer.totalGenerations +

                " | Tested: " + tested +
                "/" + trainer.populationSize +

                " | Best Score: " + score.toFixed(1);
        },

        function(bestBrain, results) {

            // Install the trained brain
            neuralDriver.brain = bestBrain;

            // Reset the player's vehicle
            car.x = 200;
            car.y = 450;
            car.speed = 0;
            car.angle = 0;
            car.damaged = false;

            // Reset traffic
            trafficManager.vehicles.length = 0;
            trafficManager.initialize(car.y);

            resetControls();

            statusText.textContent =
                "Vehicle Status: Normal";

            statusText.style.color = "white";

            // Display training and testing results
            trainingText.textContent =

                "Training Complete!" +

                " | Score: " +
                trainer.bestScore.toFixed(1) +

                " | Test Distance: " +
                results.averageDistance.toFixed(1) +

                " | Test Crashes: " +
                results.crashes +
                "/" + results.scenarios;

            trainingText.style.color =
                results.crashes === 0
                    ? "limegreen"
                    : "orange";

            setDrivingMode("neural");
        }
    );
});