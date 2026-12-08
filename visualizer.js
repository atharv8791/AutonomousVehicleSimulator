class Visualizer {

    // Calculate the vertical position of a neuron
    static getNodeY(index, count, top, bottom) {

        if (count === 1) {
            return (top + bottom) / 2;
        }

        return lerp(
            top,
            bottom,
            index / (count - 1)
        );
    }

    // Choose a colour based on the weight
    static getWeightColor(weight) {

        const opacity = 0.1 + Math.abs(weight) * 0.9;

        if (weight >= 0) {
            return "rgba(255, 220, 0, " + opacity + ")";
        }

        return "rgba(50, 140, 255, " + opacity + ")";
    }

    // Draw a connection between two neurons
    static drawConnection(ctx, x1, y1, x2, y2, weight) {

        ctx.beginPath();

        ctx.strokeStyle = this.getWeightColor(weight);
        ctx.lineWidth = 1 + Math.abs(weight) * 2;

        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);

        ctx.stroke();
    }

    // Draw an individual neuron
    static drawNode(ctx, x, y, radius, value, label, color) {

        ctx.beginPath();

        ctx.arc(x, y, radius, 0, Math.PI * 2);

        ctx.fillStyle = color;
        ctx.fill();

        ctx.lineWidth = 2;
        ctx.strokeStyle = "#94a3b8";
        ctx.stroke();

        // Display neuron label
        ctx.fillStyle = "white";
        ctx.font = "14px Arial";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        ctx.fillText(label, x, y);

        // Display neuron value
        ctx.font = "12px Arial";
        ctx.fillStyle = "#cbd5e1";

        ctx.fillText(
            value.toFixed(2),
            x,
            y + radius + 14
        );
    }

    // Draw the complete neural network
    static drawNetwork(ctx, brain, active) {

        const width = ctx.canvas.width;
        const height = ctx.canvas.height;

        ctx.clearRect(0, 0, width, height);

        // Background
        ctx.fillStyle = "#101218";
        ctx.fillRect(0, 0, width, height);

        // Title
        ctx.fillStyle = "white";
        ctx.font = "bold 22px Arial";
        ctx.textAlign = "center";

        ctx.fillText(
            "Neural Network",
            width / 2,
            30
        );

        ctx.font = "14px Arial";
        ctx.fillStyle = active ? "#4ade80" : "#94a3b8";

        ctx.fillText(
            active ? "LIVE - ACTIVE" : "INACTIVE",
            width / 2,
            55
        );

        const inputX = 65;
        const hiddenX = width / 2;
        const outputX = width - 65;

        const top = 120;
        const bottom = height - 100;

        const firstLevel = brain.levels[0];
        const secondLevel = brain.levels[1];

        const inputs = firstLevel.inputs;
        const hidden = firstLevel.outputs;
        const outputs = secondLevel.outputs;

        // Draw input-to-hidden connections
        for (let i = 0; i < inputs.length; i++) {

            for (let j = 0; j < hidden.length; j++) {

                const y1 = this.getNodeY(
                    i, inputs.length, top, bottom
                );

                const y2 = this.getNodeY(
                    j, hidden.length, top, bottom
                );

                this.drawConnection(
                    ctx,
                    inputX,
                    y1,
                    hiddenX,
                    y2,
                    firstLevel.weights[i][j]
                );
            }
        }

        // Draw hidden-to-output connections
        for (let i = 0; i < hidden.length; i++) {

            for (let j = 0; j < outputs.length; j++) {

                const y1 = this.getNodeY(
                    i, hidden.length, top, bottom
                );

                const y2 = this.getNodeY(
                    j, outputs.length, top, bottom
                );

                this.drawConnection(
                    ctx,
                    hiddenX,
                    y1,
                    outputX,
                    y2,
                    secondLevel.weights[i][j]
                );
            }
        }

        // Draw layer headings
        ctx.font = "bold 14px Arial";
        ctx.fillStyle = "white";
        ctx.textAlign = "center";

        ctx.fillText("Sensors", inputX, 85);
        ctx.fillText("Hidden", hiddenX, 85);
        ctx.fillText("Controls", outputX, 85);

        // Draw input neurons
        for (let i = 0; i < inputs.length; i++) {

            const value = inputs[i] ?? 0;

            const y = this.getNodeY(
                i, inputs.length, top, bottom
            );

            const color = value > 0
                ? "#ca8a04"
                : "#334155";

            this.drawNode(
                ctx,
                inputX,
                y,
                20,
                value,
                "S" + (i + 1),
                color
            );
        }

        // Draw hidden neurons
        for (let i = 0; i < hidden.length; i++) {

            const value = hidden[i] ?? 0;

            const y = this.getNodeY(
                i, hidden.length, top, bottom
            );

            const color = value === 1
                ? "#7c3aed"
                : "#334155";

            this.drawNode(
                ctx,
                hiddenX,
                y,
                20,
                value,
                "H" + (i + 1),
                color
            );
        }

        // Driving command labels
        const labels = ["↑", "↓", "←", "→"];

        // Draw output neurons
        for (let i = 0; i < outputs.length; i++) {

            const value = outputs[i] ?? 0;

            const y = this.getNodeY(
                i, outputs.length, top, bottom
            );

            const color = value === 1
                ? "#16a34a"
                : "#334155";

            this.drawNode(
                ctx,
                outputX,
                y,
                23,
                value,
                labels[i],
                color
            );
        }

        // Connection colour legend
        ctx.font = "12px Arial";

        ctx.fillStyle = "#facc15";
        ctx.fillText(
            "Positive weights",
            width * 0.25,
            height - 20
        );

        ctx.fillStyle = "#60a5fa";
        ctx.fillText(
            "Negative weights",
            width * 0.75,
            height - 20
        );
    }
}


// Set up the second canvas
const networkCanvas =
    document.getElementById("networkCanvas");

networkCanvas.width = 500;
networkCanvas.height = 600;

const networkCtx =
    networkCanvas.getContext("2d");


// Continuously update the network visualization
function animateNetwork() {

    Visualizer.drawNetwork(
        networkCtx,
        neuralDriver.brain,
        drivingMode === "neural" && !car.damaged
    );

    requestAnimationFrame(animateNetwork);
}

animateNetwork();