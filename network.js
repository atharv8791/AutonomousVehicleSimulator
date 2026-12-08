class NeuralNetwork {

    constructor(neuronCounts) {

        this.levels = [];

        for (let i = 0; i < neuronCounts.length - 1; i++) {

            this.levels.push(
                new Level(
                    neuronCounts[i],
                    neuronCounts[i + 1]
                )
            );
        }
    }

    // Pass information through the network
    feedForward(inputs) {

        let outputs = inputs;

        for (let i = 0; i < this.levels.length; i++) {

            outputs = this.levels[i].feedForward(outputs);
        }

        return outputs;
    }
}


class Level {

    constructor(inputCount, outputCount) {

        this.inputs = new Array(inputCount);
        this.outputs = new Array(outputCount);

        this.biases = new Array(outputCount);
        this.weights = [];

        // Create random weights
        for (let i = 0; i < inputCount; i++) {

            this.weights[i] = [];

            for (let j = 0; j < outputCount; j++) {

                this.weights[i][j] = Math.random() * 2 - 1;
            }
        }

        // Create random biases
        for (let i = 0; i < outputCount; i++) {

            this.biases[i] = Math.random() * 2 - 1;
        }
    }

    // Calculate the outputs
    feedForward(givenInputs) {

        for (let i = 0; i < this.inputs.length; i++) {

            this.inputs[i] = givenInputs[i];
        }

        for (let i = 0; i < this.outputs.length; i++) {

            let sum = 0;

            for (let j = 0; j < this.inputs.length; j++) {

                sum += this.inputs[j] * this.weights[j][i];
            }

            if (sum > this.biases[i]) {

                this.outputs[i] = 1;

            } else {

                this.outputs[i] = 0;
            }
        }

        return this.outputs;
    }
}