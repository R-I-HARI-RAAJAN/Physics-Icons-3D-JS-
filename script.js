// Alias Matter.js modules
const Engine = Matter.Engine,
      Render = Matter.Render, // Not strictly needed for DOM, but useful for reference
      World = Matter.World,
      Bodies = Matter.Bodies,
      Runner = Matter.Runner,
      MouseConstraint = Matter.MouseConstraint,
      Mouse = Matter.Mouse;

// --- Setup the Physics Engine ---
const engine = Engine.create();
const world = engine.world;
const container = document.getElementById('physics-container');
const containerWidth = container.clientWidth;
const containerHeight = container.clientHeight;

// Set gravity (standard gravity is usually 1, here we use a bit more for faster stacking)
engine.world.gravity.y = 1.5;

// --- Create Boundaries (Walls) ---
const ground = Bodies.rectangle(containerWidth / 2, containerHeight, containerWidth, 10, { isStatic: true, label: 'ground' });
const leftWall = Bodies.rectangle(0, containerHeight / 2, 10, containerHeight, { isStatic: true, label: 'wall' });
const rightWall = Bodies.rectangle(containerWidth, containerHeight / 2, 10, containerHeight, { isStatic: true, label: 'wall' });

World.add(world, [ground, leftWall, rightWall]);

// --- Create Physics Bodies for DOM Elements ---
const cards = document.querySelectorAll('.icon-card');
const physicsBodies = [];

cards.forEach((card, index) => {
    // Initial random position slightly above the center
    const x = containerWidth * 0.2 + (index * 100);
    const y = containerHeight * 0.1 + (index * -50); 
    const width = card.offsetWidth;
    const height = card.offsetHeight;
    
    // Create a Matter.js rectangle body
    const body = Bodies.rectangle(x, y, width, height, {
        restitution: 0.3, // Bounciness
        friction: 0.5,
        density: 0.001,
        // Store a reference to the DOM element
        domElement: card 
    });
    
    physicsBodies.push(body);
    World.add(world, body);
});

// --- Sync Physics to DOM (The Animation Loop) ---
function updateDOM() {
    physicsBodies.forEach(body => {
        const element = body.domElement;
        
        // Use CSS transform for performance
        element.style.transform = `
            translate(
                ${body.position.x - element.offsetWidth / 2}px, 
                ${body.position.y - element.offsetHeight / 2}px
            )
            rotate(${body.angle}rad)
        `;
    });

    // Request the next frame
    window.requestAnimationFrame(updateDOM);
}

// Start the physics engine and the DOM update loop
Runner.run(Runner.create(), engine);
updateDOM();

// --- Add Mouse Interaction (Dragging) ---
const mouse = Mouse.create(container);
const mouseConstraint = MouseConstraint.create(engine, {
    mouse: mouse,
    constraint: {
        stiffness: 0.2,
        render: {
            visible: false
        }
    }
});

World.add(world, mouseConstraint);

// --- Shake Functionality ---
document.getElementById('shake-button').addEventListener('click', () => {
    // Temporarily increase the gravity, let it run for a moment, then reset.
    engine.world.gravity.x = Math.random() > 0.5 ? 2 : -2;
    engine.world.gravity.y = -5; // Lift up briefly
    
    setTimeout(() => {
        engine.world.gravity.x = 0;
        engine.world.gravity.y = 1.5; // Back to normal gravity
    }, 300); // Shake duration
});