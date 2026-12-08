
<h1 align="center">
  Autonomous Vehicle Simulator
</h1>

<p align="center">
  An interactive simulation platform for autonomous driving,
  intelligent navigation, and vehicle safety systems.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/JavaScript-ES6+-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black" alt="JavaScript">
  <img src="https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white" alt="HTML5">
  <img src="https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white" alt="CSS3">
  <img src="https://img.shields.io/badge/Canvas_API-334155?style=for-the-badge" alt="Canvas API">
</p>

<p align="center">
  <a href="https://atharv8791.github.io/AutonomousVehicleSimulator/">
    <img src="https://img.shields.io/badge/Live_Demo-Highway_Simulator-2563EB?style=for-the-badge" alt="Highway Simulator">
  </a>
  <a href="https://atharv8791.github.io/AutonomousVehicleSimulator/World/index.html">
    <img src="https://img.shields.io/badge/Live_Demo-Autonomous_World-16A34A?style=for-the-badge" alt="Autonomous World">
  </a>
</p>

<p align="center">
  <a href="#overview">Overview</a> •
  <a href="#features">Features</a> •
  <a href="#gallery">Gallery</a> •
  <a href="#technical-implementation">Technical Implementation</a> •
  <a href="#getting-started">Getting Started</a>
</p>

---

<p align="center">
  <img src="screenshots/route-planning.png" width="95%" alt="Autonomous Vehicle Simulator">
</p>

## Overview

The Autonomous Vehicle Simulator is a browser-based platform
designed to explore the software systems behind self-driving
vehicles.

The project combines two simulation environments: a highway
simulator featuring neural network-based driving and an
interactive virtual world featuring custom road networks,
shortest-path navigation, feedback-based vehicle control,
traffic rule compliance, and real-time telemetry.

Developed using vanilla JavaScript and the HTML5 Canvas API,
the simulator requires no external frameworks or dependencies.

### Motivation

I developed this project to explore the intersection of
software engineering, autonomous vehicles, robotics, and
control systems.

My goal was to understand how individual systems such as
environmental modelling, path planning, decision-making,
vehicle control, and safety monitoring can work together
within an autonomous driving platform.

## Features

| Subsystem | Capabilities |
|---|---|
| Highway Simulation | Manual driving, dynamic traffic, ray-based sensors, collision detection |
| Artificial Intelligence | Neural network driving, evolutionary training, network visualization |
| World Editor | Interactive road networks, procedural scenery, pseudo-3D rendering |
| Route Planning | Weighted graphs, Dijkstra's algorithm, destination selection |
| Autonomous Control | Waypoint following, feedback steering, adaptive speed control |
| Traffic Behaviour | Traffic lights, stop signs, pedestrian crossing zones |
| Safety Monitoring | Emergency stops, manual override, update-loop watchdog |
| Telemetry | Live statistics, speed history, event logging, CSV exports |
| Persistence | Browser storage, world import/export, neural network saving |

## Gallery

<table>
  <tr>
    <td width="50%" align="center">
      <img src="screenshots/highway-simulator.png" width="100%" alt="Highway Simulator">
      <br>
      <b>Highway & Neural Network Simulation</b>
      <br>
      Sensor-based driving and neural network visualization.
    </td>
    <td width="50%" align="center">
      <img src="screenshots/graph-editor.png" width="100%" alt="Graph Editor">
      <br>
      <b>Interactive Graph Editor</b>
      <br>
      Create and modify custom road networks.
    </td>
  </tr>
  <tr>
    <td align="center">
      <img src="screenshots/virtual-world.png" width="100%" alt="Virtual World">
      <br>
      <b>Procedural World Generation</b>
      <br>
      Roads, buildings, trees, and traffic infrastructure.
    </td>
    <td align="center">
      <img src="screenshots/route-planning.png" width="100%" alt="Route Planning">
      <br>
      <b>Intelligent Route Planning</b>
      <br>
      Shortest-path navigation using Dijkstra's algorithm.
    </td>
  </tr>
  <tr>
    <td align="center">
      <img src="screenshots/autonomous-driving.png" width="100%" alt="Autonomous Driving">
      <br>
      <b>Autonomous Navigation</b>
      <br>
      Real-time steering and traffic-aware driving decisions.
    </td>
    <td align="center">
      <img src="screenshots/telemetry-dashboard.png" width="100%" alt="Telemetry Dashboard">
      <br>
      <b>Telemetry & Safety Dashboard</b>
      <br>
      Vehicle monitoring, safety events, and performance data.
    </td>
  </tr>
</table>

## System Architecture

The simulator is organized into modular subsystems,
separating environmental modelling, navigation, control,
vehicle physics, and monitoring.

```mermaid
flowchart TD
    A[Autonomous Vehicle Simulator] --> B[Highway Simulator]
    A --> C[Virtual World Simulator]

    B --> D[Ray-Based Sensors]
    D --> E[Neural Network]
    E --> F[Vehicle Controls]
    F --> G[Highway Physics]
    G --> D

    C --> H[Road Network Graph]
    H --> I[Dijkstra Route Planner]
    I --> J[Waypoint Controller]

    K[Traffic Rules] --> J
    J --> L[Vehicle Controls]
    L --> M[World Vehicle Physics]

    M --> J
    M --> N[Telemetry Dashboard]
    M --> O[Safety Monitor]
    O --> L
```

## Technical Implementation

### Neural Network & Evolutionary Training

The highway simulator uses ray-based sensors to measure
the distance between the vehicle and surrounding obstacles.

Sensor readings are passed into a feedforward neural network
that determines the vehicle's driving inputs.

The network consists of five input neurons, six hidden neurons,
and four output neurons representing the vehicle's controls.

```mermaid
flowchart LR
    A[5 Sensor Inputs] --> B[6 Hidden Neurons]
    B --> C[4 Driving Outputs]
    C --> D[Vehicle Movement]
```

An evolutionary training system evaluates candidate networks
across multiple traffic scenarios. Higher-performing networks
are selected and mutated across successive generations.

Trained networks can be saved locally and reused in future
simulation sessions.

### Graph-Based Route Planning

The virtual road network is represented as a weighted,
undirected graph.

- Vertices represent road points and intersections.
- Edges represent connecting road segments.
- Edge weights represent Euclidean distances.

Dijkstra's algorithm calculates the shortest available route
between the vehicle's position and a selected destination.

The planner also supports destinations located between
existing graph vertices by temporarily splitting road
segments without modifying the original graph.

### Autonomous Vehicle Control

The virtual world uses a deterministic waypoint-following
controller rather than the highway neural network.

The controller continuously evaluates the difference between
the vehicle's current heading and its target heading.

It adjusts steering and speed based on this error, slows
down around corners, and stops when the destination is reached.

Traffic behaviour is handled by a separate decision-making
system that evaluates simulated traffic lights, stop signs,
and pedestrian crossing zones.

### Procedural Environment Generation

The world editor converts user-created graphs into rendered
road networks with sidewalks, lane markings, buildings,
and trees.

Geometric distance calculations are used to determine suitable
locations for scenery while avoiding roads and overlapping
objects.

A pseudo-3D rendering technique creates perspective effects
based on the camera's position.

### Safety & Telemetry

A software-based safety monitor detects collisions, invalid
vehicle data, browser focus loss, and interruptions in
simulation updates.

A latched emergency stop prevents further vehicle movement
until the user explicitly releases it.

The telemetry system records vehicle information approximately
every 200 milliseconds, including:

- Vehicle speed and heading
- Position and distance travelled
- Route completion
- Driving mode
- Traffic behaviour
- Collision events

Recorded telemetry and event logs can be exported as CSV files
for further analysis.

## Technologies

| Technology | Purpose |
|---|---|
| JavaScript | Simulation logic, algorithms, and vehicle control |
| HTML5 Canvas | Real-time graphics and visualization |
| HTML & CSS | Application interface and dashboard |
| JSON | World serialization and data exchange |
| LocalStorage | Persistent world and neural network storage |
| CSV | Telemetry and event data export |
| GitHub Pages | Web application hosting and deployment |

## Getting Started

### Live Demo

The simulator is hosted using GitHub Pages and can be accessed
directly through a web browser without downloading or
installing anything.

| Environment | Launch |
|---|---|
| Highway Simulator | [Open Simulator](https://atharv8791.github.io/AutonomousVehicleSimulator/) |
| Autonomous Virtual World | [Open Virtual World](https://atharv8791.github.io/AutonomousVehicleSimulator/World/index.html) |

For the best experience, use a desktop or laptop browser.

### Prerequisites

- A modern web browser
- A keyboard and mouse or laptop touchpad

No package manager, external libraries, or additional
dependencies are required.

### Running Locally

Clone the repository:

```bash
git clone https://github.com/atharv8791/AutonomousVehicleSimulator.git
```

Navigate to the project directory:

```bash
cd AutonomousVehicleSimulator
```

Open `index.html` in your browser.

For the interactive virtual world, open `World/index.html`.

### Quick Demonstration

1. Open the virtual world simulator.
2. Select **Run Autonomous Demo**.
3. Observe the vehicle navigate the generated environment.
4. Scroll down to view the telemetry and safety dashboard.

You can also create your own environment, place traffic
markings, select a destination, and generate a custom
navigation route.

### Neural Network Demonstration

1. Open the highway simulator.
2. Press `T` to train a neural network.
3. Press `N` to activate neural network driving.
4. Press `S` to save the trained network.
5. Press `L` to load a previously saved network.

Saved neural networks are stored locally in the browser.
New visitors may need to train their own network.

## Controls

<details>
<summary><b>Highway Simulator</b></summary>

<br>

| Key | Action |
|---|---|
| Arrow Keys | Manual driving |
| M | Manual driving mode |
| A | Rule-based autopilot |
| N | Neural network driving mode |
| T | Train neural network |
| S | Save neural network |
| L | Load neural network |
| D | Delete saved neural network |
| R | Reset simulation |

</details>

<details>
<summary><b>Virtual World Simulator</b></summary>

<br>

| Control | Action |
|---|---|
| WASD / Arrow Keys | Manual driving |
| Left Click | Create points or place markings |
| Right Click | Delete points or markings |
| Ctrl + Scroll | Zoom in or out |
| Shift + Left Click + Drag | Pan camera |
| Middle Mouse + Drag | Pan camera |
| R | Reset vehicle |
| C | Toggle camera following |
| Esc | Emergency stop while driving |

</details>

## Project Structure

<details>
<summary><b>View project directory</b></summary>

<br>

```text
AutonomousVehicleSimulator/
│
├── index.html
├── style.css
├── script.js
│
├── road.js
├── traffic.js
├── trafficManager.js
├── sensor.js
├── utils.js
│
├── autopilot.js
├── network.js
├── neuralDriver.js
├── training.js
├── storage.js
├── visualizer.js
│
├── World/
│   ├── index.html
│   ├── style.css
│   ├── world.js
│   ├── graph.js
│   ├── graphEditor.js
│   ├── worldRenderer.js
│   ├── worldCar.js
│   ├── drivingController.js
│   ├── routePlanner.js
│   ├── autonomousController.js
│   ├── trafficRules.js
│   ├── telemetry.js
│   ├── safetyMonitor.js
│   ├── demoWorld.js
│   └── ...
│
├── screenshots/
│   ├── highway-simulator.png
│   ├── graph-editor.png
│   ├── virtual-world.png
│   ├── route-planning.png
│   ├── autonomous-driving.png
│   └── telemetry-dashboard.png
│
├── .gitignore
└── README.md
```

</details>

## Development Roadmap

- [x] Vehicle physics and collision detection
- [x] Neural network and evolutionary training
- [x] Interactive graph-based world editor
- [x] Procedural environment generation
- [x] Dijkstra shortest-path navigation
- [x] Autonomous waypoint following
- [x] Simulated traffic rule compliance
- [x] Telemetry and event logging
- [x] Emergency stop and watchdog monitoring
- [x] Prebuilt autonomous demonstration
- [x] GitHub Pages deployment
- [ ] Lane-level navigation
- [ ] Multi-vehicle autonomous environments
- [ ] Dynamic obstacle avoidance in custom worlds
- [ ] Advanced vehicle dynamics
- [ ] Automated simulation testing

## Limitations

This project is an educational simulation and is not intended
for real-world autonomous vehicle operation.

Vehicle dynamics, traffic behaviour, collision detection,
and safety monitoring use simplified models. The virtual
world controller follows road centrelines and reads traffic
markings directly from simulation data rather than using
camera-based perception.

The watchdog operates within the browser's JavaScript
execution environment and is not an independent
automotive-grade safety controller.

## Acknowledgements

The project was inspired by Radu Mariescu-Istodor's
self-driving car and virtual world development tutorials.

- [Self-Driving Car with JavaScript](https://www.youtube.com/watch?v=Rs_rAxEsAvI)
- [Build a Virtual World Filled with Self-Driving Cars](https://www.youtube.com/watch?v=5iHejdqYIa8)

The project builds upon these learning resources through
the integration of route planning, vehicle control,
traffic behaviour, telemetry, safety monitoring,
and an interactive demonstration environment.

---

<p align="center">
  <b>Atharv Manoj</b>
  <br>
  Software Engineering · Western University
  <br><br>
  Exploring autonomous vehicles, robotics, and intelligent systems.
</p>
