class Segment {

    constructor(p1, p2) {

        this.p1 = p1;
        this.p2 = p2;
    }

    // Draw the segment
    draw(ctx) {

        ctx.beginPath();

        ctx.moveTo(this.p1.x, this.p1.y);

        ctx.lineTo(this.p2.x, this.p2.y);

        ctx.strokeStyle = "#94a3b8";
        ctx.lineWidth = 3;

        ctx.stroke();
    }

    // Calculate the length of the segment
    length() {

        const dx = this.p2.x - this.p1.x;
        const dy = this.p2.y - this.p1.y;

        return Math.sqrt(dx * dx + dy * dy);
    }
}