class BrainStorage {

    constructor() {

        this.key = "autonomousVehicleBrain";
    }

    // Save the neural network
    save(brain, score) {

        const data = {
            brain: brain,
            score: score
        };

        localStorage.setItem(
            this.key,
            JSON.stringify(data)
        );
    }

    // Load the saved neural network
    load() {

        const savedData = localStorage.getItem(this.key);

        if (savedData === null) {
            return null;
        }

        const data = JSON.parse(savedData);

        // Reconstruct the neural network
        const brain = new NeuralNetwork([5, 6, 4]);

        for (let i = 0; i < brain.levels.length; i++) {

            brain.levels[i].weights =
                data.brain.levels[i].weights;

            brain.levels[i].biases =
                data.brain.levels[i].biases;
        }

        return {
            brain: brain,
            score: data.score
        };
    }

    // Delete saved neural network
    remove() {

        localStorage.removeItem(this.key);
    }
}


// Create storage system
const brainStorage = new BrainStorage();

const storageText =
    document.getElementById("storageStatus");


// Save the best trained brain
function saveBrain() {

    if (trainer.running) {
        storageText.textContent =
            "Finish training before saving.";
        return;
    }

    if (trainer.bestBrain === null) {

        storageText.textContent =
            "No trained brain available. Press T to train.";

        storageText.style.color = "orange";

        return;
    }

    try {

        brainStorage.save(
            trainer.bestBrain,
            trainer.bestScore
        );

        storageText.textContent =
            "Brain saved! Score: " +
            trainer.bestScore.toFixed(1);

        storageText.style.color = "limegreen";

    } catch (error) {

        storageText.textContent = "Unable to save brain.";
        storageText.style.color = "red";
    }
}


// Load the saved brain
function loadBrain() {

    if (trainer.running) {
        return;
    }

    try {

        const saved = brainStorage.load();

        if (saved === null) {

            storageText.textContent = "No saved brain found.";
            storageText.style.color = "orange";

            return;
        }

        neuralDriver.brain = saved.brain;

        trainer.bestBrain = trainer.copyBrain(saved.brain);
        trainer.bestScore = saved.score;

        storageText.textContent =
            "Brain loaded! Score: " +
            saved.score.toFixed(1);

        storageText.style.color = "limegreen";

    } catch (error) {

        storageText.textContent = "Unable to load brain.";
        storageText.style.color = "red";
    }
}


// Delete the saved brain
function deleteBrain() {

    if (trainer.running) {
        return;
    }

    try {

        brainStorage.remove();

        storageText.textContent =
            "Saved brain deleted.";

        storageText.style.color = "orange";

    } catch (error) {

        storageText.textContent = "Unable to delete brain.";
        storageText.style.color = "red";
    }
}


// Keyboard controls for brain storage
document.addEventListener("keydown", function(event) {

    if (event.repeat) {
        return;
    }

    switch (event.key.toLowerCase()) {

        case "s":
            saveBrain();
            break;

        case "l":
            loadBrain();
            break;

        case "d":
            deleteBrain();
            break;
    }
});


// Automatically load a saved brain when the page opens
loadBrain();