class Autopilot {

    constructor() {
        this.targetLane = 1;
        this.changingLane = false;
    }

    // Convert a sensor reading into a distance
    getDistance(reading, rayLength) {

        if (reading === null) {
            return rayLength;
        }

        return reading.offset * rayLength;
    }

    // Check if a lane has enough space
    isLaneClear(lane, car, road, traffic) {

        const laneX = road.getLaneCenter(lane);

        for (let i = 0; i < traffic.length; i++) {

            const otherCar = traffic[i];

            if (Math.abs(otherCar.x - laneX) < 40) {

                const distance = car.y - otherCar.y;

                if (distance > -100 && distance < 160) {
                    return false;
                }
            }
        }

        return true;
    }

    // Make autonomous driving decisions
    update(car, sensor, road, traffic, controls) {

        // Reset controls
        controls.forward = false;
        controls.backward = false;
        controls.left = false;
        controls.right = false;

        // Read the front sensor
        const frontDistance = this.getDistance(
            sensor.readings[2],
            sensor.rayLength
        );

        let desiredSpeed = 4;

        // Check for obstacles ahead
        if (frontDistance < 140 &&
            !this.changingLane) {

            // Try changing to the left lane
            if (this.targetLane > 0 &&
                this.isLaneClear(
                    this.targetLane - 1,
                    car, road, traffic
                )) {

                this.targetLane--;
                this.changingLane = true;
            }

            // Otherwise try the right lane
            else if (
                this.targetLane < road.laneCount - 1 &&
                this.isLaneClear(
                    this.targetLane + 1,
                    car, road, traffic
                )) {

                this.targetLane++;
                this.changingLane = true;
            }
        }

        // Reduce speed near obstacles
        if (frontDistance < 100) {
            desiredSpeed = 2;
        }

        // Emergency braking
        if (frontDistance < 60) {
            desiredSpeed = 0;
        }

        // Find the centre of the target lane
        const targetX =
            road.getLaneCenter(this.targetLane);

        const error = targetX - car.x;

        // Calculate the desired steering angle
        const targetAngle = Math.max(
            -0.35,
            Math.min(0.35, error * 0.01)
        );

        // Automatically steer
        if (car.angle < targetAngle - 0.03) {
            controls.right = true;
        }

        if (car.angle > targetAngle + 0.03) {
            controls.left = true;
        }

        // Reduce speed during lane changes
        if (this.changingLane) {
            desiredSpeed = Math.min(desiredSpeed, 2.5);
        }

        // Check if lane change is complete
        if (Math.abs(error) < 8 &&
            Math.abs(car.angle) < 0.08) {

            this.changingLane = false;
        }

        // Automatically accelerate or brake
        if (car.speed < desiredSpeed - 0.1) {
            controls.forward = true;
        }

        if (car.speed > desiredSpeed + 0.1) {
            controls.backward = true;
        }

        // Prevent reversing in autonomous mode
        if (car.speed <= 0) {
            controls.backward = false;
        }
    }
}