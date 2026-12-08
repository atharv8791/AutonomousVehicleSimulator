class NeuralDriver {

    constructor() {

        // 5 inputs, 6 hidden neurons, 4 outputs
        this.brain = new NeuralNetwork([5, 6, 4]);

        this.inputs = [];
        this.outputs = [];
    }

    // Control the vehicle using the neural network
    update(sensor, controls) {

        this.inputs = [];

        // Convert sensor readings into values from 0 to 1
        for (let i = 0; i < sensor.readings.length; i++) {

            const reading = sensor.readings[i];

            if (reading === null) {
                this.inputs.push(0);
            } else {
                this.inputs.push(1 - reading.offset);
            }
        }

        // Pass sensor inputs through the neural network
        this.outputs = this.brain.feedForward(this.inputs);

        // Convert outputs into vehicle controls
        controls.forward = this.outputs[0] === 1;
        controls.backward = this.outputs[1] === 1;
        controls.left = this.outputs[2] === 1;
        controls.right = this.outputs[3] === 1;
    }
}