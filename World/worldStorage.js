class WorldStorage {

    constructor(graph, scenery, markingEditor, viewport) {

        this.graph = graph;
        this.scenery = scenery;
        this.markingEditor = markingEditor;
        this.viewport = viewport;

        this.key = "savedVirtualWorld";
    }

    // Convert the world into savable data
    getData() {

        return {

            points: this.graph.points.map(point => ({

                x: point.x,
                y: point.y
            })),

            segments: this.graph.segments.map(segment => ({

                p1: this.graph.points.indexOf(segment.p1),
                p2: this.graph.points.indexOf(segment.p2)
            })),

            markings: this.markingEditor.markings.map(marking => ({

                x: marking.x,
                y: marking.y,
                angle: marking.angle,
                type: marking.type
            })),

            buildings: this.scenery.buildings.map(building => ({

                x: building.x,
                y: building.y,
                width: building.width,
                height: building.height,
                elevation: building.elevation
            })),

            trees: this.scenery.trees.map(tree => ({

                x: tree.x,
                y: tree.y,
                radius: tree.radius
            })),

            viewport: {

                zoom: this.viewport.zoom,
                offsetX: this.viewport.offsetX,
                offsetY: this.viewport.offsetY
            },

            worldMode: worldMode
        };
    }

    // Reconstruct a saved world
    restore(data) {

        // Validate the required arrays
        if (!data ||
            !Array.isArray(data.points) ||
            !Array.isArray(data.segments) ||
            !Array.isArray(data.markings) ||
            !Array.isArray(data.buildings) ||
            !Array.isArray(data.trees)) {

            throw new Error("Invalid world data.");
        }

        // Reconstruct points
        const points = data.points.map(point => {

            if (!Number.isFinite(point.x) ||
                !Number.isFinite(point.y)) {

                throw new Error("Invalid point.");
            }

            return new Point(point.x, point.y);
        });

        // Reconstruct segments
        const segments = data.segments.map(segment => {

            if (!Number.isInteger(segment.p1) ||
                !Number.isInteger(segment.p2) ||
                !points[segment.p1] ||
                !points[segment.p2] ||
                segment.p1 === segment.p2) {

                throw new Error("Invalid segment.");
            }

            return new Segment(
                points[segment.p1],
                points[segment.p2]
            );
        });

        // Reconstruct road markings
        const markings = data.markings.map(marking => {

            const types = [
                "stop",
                "crossing",
                "trafficLight",
                "start"
            ];

            if (!Number.isFinite(marking.x) ||
                !Number.isFinite(marking.y) ||
                !Number.isFinite(marking.angle) ||
                !types.includes(marking.type)) {

                throw new Error("Invalid marking.");
            }

            return new Marking(
                marking.x,
                marking.y,
                marking.angle,
                marking.type
            );
        });

        // Reconstruct buildings
        const buildings = data.buildings.map(item => {

            if (!Number.isFinite(item.x) ||
                !Number.isFinite(item.y) ||
                !Number.isFinite(item.width) ||
                !Number.isFinite(item.height) ||
                !Number.isFinite(item.elevation) ||
                item.width <= 12 ||
                item.height <= 12) {

                throw new Error("Invalid building.");
            }

            const building = new Building(
                item.x,
                item.y,
                item.width,
                item.height
            );

            building.elevation = item.elevation;

            return building;
        });

        // Reconstruct trees
        const trees = data.trees.map(tree => {

            if (!Number.isFinite(tree.x) ||
                !Number.isFinite(tree.y) ||
                !Number.isFinite(tree.radius) ||
                tree.radius <= 0) {

                throw new Error("Invalid tree.");
            }

            return new Tree(
                tree.x,
                tree.y,
                tree.radius
            );
        });

        // Replace the current world
        this.graph.points = points;
        this.graph.segments = segments;

        this.markingEditor.markings = markings;

        this.scenery.buildings = buildings;
        this.scenery.trees = trees;

        // Restore the camera
        if (data.viewport &&
            Number.isFinite(data.viewport.zoom) &&
            Number.isFinite(data.viewport.offsetX) &&
            Number.isFinite(data.viewport.offsetY)) {

            this.viewport.zoom = Math.max(
                0.25,
                Math.min(4, data.viewport.zoom)
            );

            this.viewport.offsetX = data.viewport.offsetX;
            this.viewport.offsetY = data.viewport.offsetY;

        } else {

            this.viewport.reset();
        }

        // Clear previous selections
        editor.resetSelection();

        this.markingEditor.setType("none");

        // Restore viewing mode
        worldMode = data.worldMode === true;

        updateWorldMode();
    }

    // Save to browser storage
    save() {

        const data = this.getData();

        localStorage.setItem(
            this.key,
            JSON.stringify(data)
        );
    }

    // Load from browser storage
    load() {

        const saved = localStorage.getItem(this.key);

        if (saved === null) {
            return false;
        }

        this.restore(JSON.parse(saved));

        return true;
    }

    // Download the world as a JSON file
    exportWorld() {

        const json = JSON.stringify(
            this.getData(),
            null,
            4
        );

        const blob = new Blob(
            [json],
            { type: "application/json" }
        );

        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");

        link.href = url;
        link.download = "virtual-world.json";

        document.body.appendChild(link);

        link.click();

        link.remove();

        setTimeout(function() {
            URL.revokeObjectURL(url);
        }, 1000);
    }

    // Import a JSON file
    async importWorld(file) {

        const text = await file.text();

        const data = JSON.parse(text);

        this.restore(data);
    }
}