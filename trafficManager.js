class TrafficManager {

    constructor(road) {

        this.road = road;
        this.vehicles = [];
        this.maxVehicles = 12;

        this.colors = [
            "red",
            "orange",
            "purple",
            "white",
            "yellow",
            "silver"
        ];
    }

    // Generate a random number
    random(min, max) {
        return Math.random() * (max - min) + min;
    }

    // Select a random lane
    getRandomLane() {
        return Math.floor(
            Math.random() * this.road.laneCount
        );
    }

    // Select a random colour
    getRandomColor() {

        const index = Math.floor(
            Math.random() * this.colors.length
        );

        return this.colors[index];
    }

    // Create the initial traffic
    initialize(carY) {

        for (let i = 0; i < this.maxVehicles; i++) {

            const lane = this.getRandomLane();

            const x = this.road.getLaneCenter(lane);
            const y = carY - 250 - i * 150;

            const speed = this.random(1.5, 3);

            this.vehicles.push(
                new TrafficCar(
                    x,
                    y,
                    speed,
                    this.getRandomColor()
                )
            );
        }
    }

    // Move and recycle traffic vehicles
    update(carY) {

        for (let i = 0; i < this.vehicles.length; i++) {

            const vehicle = this.vehicles[i];

            vehicle.update();

            // Recycle vehicles far from the player
            if (vehicle.y > carY + 300 ||
                vehicle.y < carY - 2500) {

                let furthestY = carY - 700;

                for (let j = 0; j < this.vehicles.length; j++) {

                    if (i !== j) {
                        furthestY = Math.min(
                            furthestY,
                            this.vehicles[j].y
                        );
                    }
                }

                const lane = this.getRandomLane();

                vehicle.x =
                    this.road.getLaneCenter(lane);

                vehicle.y =
                    furthestY - this.random(150, 250);

                vehicle.speed = this.random(1.5, 3);

                vehicle.color = this.getRandomColor();
            }
        }
    }

    // Draw all traffic vehicles
    draw(ctx) {

        for (let i = 0; i < this.vehicles.length; i++) {
            this.vehicles[i].draw(ctx);
        }
    }
}