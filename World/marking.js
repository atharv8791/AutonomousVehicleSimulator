class Marking {

    constructor(x, y, angle, type) {

        this.x = x;
        this.y = y;
        this.angle = angle;
        this.type = type;

        this.createdAt = Date.now();
    }

    // Draw the selected marking
    draw(ctx) {

        ctx.save();

        ctx.translate(this.x, this.y);
        ctx.rotate(this.angle);

        switch (this.type) {

            case "stop":
                this.drawStop(ctx);
                break;

            case "crossing":
                this.drawCrossing(ctx);
                break;

            case "trafficLight":
                this.drawTrafficLight(ctx);
                break;

            case "start":
                this.drawStart(ctx);
                break;
        }

        ctx.restore();
    }

    // Draw a realistic stop marking
    drawStop(ctx) {

        // Stop line
        ctx.fillStyle = "#f5f5f5";
        ctx.fillRect(-17, -18, 34, 4);

        // Road text
        ctx.font = "bold 13px Arial";
        ctx.textAlign = "center";
        ctx.fillText("STOP", 0, 2);

        // Stop sign pole
        ctx.fillStyle = "#a3a3a3";
        ctx.fillRect(28, -18, 3, 25);

        // Octagonal stop sign
        ctx.beginPath();

        for (let i = 0; i < 8; i++) {

            const angle =
                i * Math.PI / 4 + Math.PI / 8;

            const x = 29.5 + Math.cos(angle) * 11;
            const y = -25 + Math.sin(angle) * 11;

            if (i === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        }

        ctx.closePath();

        ctx.fillStyle = "#c62828";
        ctx.fill();

        ctx.strokeStyle = "white";
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Stop sign text
        ctx.fillStyle = "white";
        ctx.font = "bold 6.5px Arial";

        ctx.fillText("STOP", 29.5, -23);
    }

    // Draw a pedestrian crossing
    drawCrossing(ctx) {

        ctx.fillStyle = "#f0f0f0";

        // Zebra stripes
        for (let i = -35; i <= 29; i += 10) {

            ctx.fillRect(i, -15, 6, 30);
        }

        // Crossing boundary lines
        ctx.strokeStyle = "#dddddd";
        ctx.lineWidth = 1;

        ctx.beginPath();

        ctx.moveTo(-36, -19);
        ctx.lineTo(36, -19);

        ctx.moveTo(-36, 19);
        ctx.lineTo(36, 19);

        ctx.stroke();
    }

    // Calculate the traffic light state
    getLightState() {

        const elapsed =
            (Date.now() - this.createdAt) / 1000;

        const cycle = elapsed % 12;

        if (cycle < 5) {
            return "green";
        }

        if (cycle < 7) {
            return "yellow";
        }

        return "red";
    }

    // Draw a realistic traffic light
    drawTrafficLight(ctx) {

        const state = this.getLightState();

        // Stop line
        ctx.fillStyle = "#f5f5f5";
        ctx.fillRect(-17, -18, 34, 4);

        // Pole base
        ctx.beginPath();

        ctx.arc(30, 18, 5, 0, Math.PI * 2);

        ctx.fillStyle = "#252525";
        ctx.fill();

        // Metal pole
        ctx.beginPath();

        ctx.moveTo(30, 18);
        ctx.lineTo(30, -32);
        ctx.lineTo(8, -32);

        ctx.strokeStyle = "#a3a3a3";
        ctx.lineWidth = 3;
        ctx.stroke();

        // Traffic light housing
        ctx.beginPath();

        ctx.roundRect(-12, -40, 40, 16, 4);

        ctx.fillStyle = "#171717";
        ctx.fill();

        ctx.strokeStyle = "#737373";
        ctx.lineWidth = 1;
        ctx.stroke();

        const colors = [
            "#ff3030",
            "#facc15",
            "#22c55e"
        ];

        const states = [
            "red",
            "yellow",
            "green"
        ];

        // Draw the three lights
        for (let i = 0; i < colors.length; i++) {

            ctx.beginPath();

            ctx.arc(
                -5 + i * 13,
                -32,
                4.5,
                0,
                Math.PI * 2
            );

            if (state === states[i]) {

                ctx.fillStyle = colors[i];

                // Glowing active light
                ctx.shadowColor = colors[i];
                ctx.shadowBlur = 8;

            } else {

                ctx.fillStyle = "#383838";
                ctx.shadowBlur = 0;
            }

            ctx.fill();

            ctx.shadowBlur = 0;
        }
    }

    // Draw vehicle starting position
    drawStart(ctx) {

        // Starting zone
        ctx.fillStyle = "rgba(56, 189, 248, 0.12)";
        ctx.fillRect(-16, -28, 32, 56);

        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 1.5;

        ctx.setLineDash([4, 3]);
        ctx.strokeRect(-16, -28, 32, 56);
        ctx.setLineDash([]);

        // Wheels
        ctx.fillStyle = "#171717";

        ctx.fillRect(-14, -16, 4, 10);
        ctx.fillRect(10, -16, 4, 10);

        ctx.fillRect(-14, 8, 4, 10);
        ctx.fillRect(10, 8, 4, 10);

        // Car body
        ctx.beginPath();

        ctx.roundRect(-11, -22, 22, 44, 5);

        ctx.fillStyle = "#2563eb";
        ctx.fill();

        // Windshield
        ctx.fillStyle = "#add8e6";

        ctx.fillRect(-8, -13, 16, 9);
        ctx.fillRect(-8, 10, 16, 7);

        // Headlights
        ctx.fillStyle = "#fff5b0";

        ctx.fillRect(-9, -21, 5, 3);
        ctx.fillRect(4, -21, 5, 3);

        // Taillights
        ctx.fillStyle = "#ef4444";

        ctx.fillRect(-9, 18, 5, 3);
        ctx.fillRect(4, 18, 5, 3);

        // Direction arrow
        ctx.beginPath();

        ctx.moveTo(0, -33);
        ctx.lineTo(0, -45);

        ctx.moveTo(-5, -40);
        ctx.lineTo(0, -45);
        ctx.lineTo(5, -40);

        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 2;

        ctx.stroke();
    }
}