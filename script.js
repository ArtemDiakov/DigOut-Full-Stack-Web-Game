// JavaScript for Non-Game Logic (Modal and Input Handling)

document.addEventListener("DOMContentLoaded", function () {
  // DOM Elements for Non-Game Logic
  const startButton = document.getElementById("startButton");
  const playerNameInput = document.getElementById("playerName");
  const nameModal = new bootstrap.Modal(document.getElementById("nameModal"));

  // Check if the device is a laptop or desktop based on screen width
  if (window.innerWidth >= 1024) {
    // Ensure focus happens after modal is shown
    nameModal._element.addEventListener("shown.bs.modal", function () {
      playerNameInput.focus(); // Autofocus on desktop/laptop after modal is fully shown
    });
  }

  // Show modal on page load
  nameModal.show();

  // Start Game Button Logic
  startButton.addEventListener("click", function () {
    const playerName = playerNameInput.value.trim();
    if (playerName) {
      Game.playerName = playerName; // Save player name in Game object
      nameModal.hide(); // Hide modal
      Game.start(); // Start the game
    } else {
      alert("Please enter your name!");
    }
  });

  // Listen for Enter key press in input
  playerNameInput.addEventListener("keydown", function (event) {
    if (event.key === "Enter") {
      event.preventDefault();
      startButton.click(); // Simulate clicking "Start Game"
    }
  });
});

///////////////////////////////////////////////////////////////////////////

// JavaScript for Game Initialization, Events, and Logic

// Define game states
const STATES = {
  START: "start",
  PLAYING: "playing",
  END: "end",
};

// Global Game Object to Manage State
const Game = {
  playerName: null,
  score: 0,
  pickaxes: 3,
  playerPosition: { x: 0, y: 0 }, // Example initial position
  isRunning: false,
  currentState: STATES.START, // Game starts in the "START" state

  // Transition between states
  goToState: function (newState) {
    this.currentState = newState;

    switch (newState) {
      case STATES.START:
        console.log("Game is in START state");
        break;
      case STATES.PLAYING:
        this.initCanvas();
        this.isRunning = true;
        console.log("Game is now PLAYING");
        break;
      case STATES.END:
        this.isRunning = false;
        console.log("Game Over");
        this.displayResults();
        break;
      default:
        console.error("Unknown state:", newState);
    }
  },

  // Initialize Canvas
  initCanvas: function () {
    const gameCanvas = document.getElementById("gameCanvas");
    const ctx = gameCanvas.getContext("2d");

    // Set canvas dimensions dynamically
    gameCanvas.width = gameCanvas.offsetWidth;
    gameCanvas.height = gameCanvas.offsetHeight;

    // Initial drawing
    this.drawNavbar(ctx, gameCanvas);
    this.drawGameArea(ctx, gameCanvas);
  },

  // Draw Navbar
  drawNavbar: function (ctx, canvas) {
    ctx.fillStyle = "#dea51f"; // Gold color
    ctx.fillRect(0, 0, canvas.width, 40); // Navbar height is 40px
    ctx.fillStyle = "#000";
    ctx.font = "16px Arial";
    ctx.fillText(
      `Player: ${this.playerName} | Score: ${this.score} | Pickaxes: ${this.pickaxes}`,
      10,
      25
    );
  },

  // Draw Game Area
  drawGameArea: function (ctx, canvas) {
    // Clear the game area
    ctx.fillStyle = "#fff"; // White background
    ctx.fillRect(0, 40, canvas.width, canvas.height - 40);

    // Draw player placeholder
    ctx.fillStyle = "#007bff"; // Blue for the player
    ctx.fillRect(this.playerPosition.x, 60, 20, 20); // Player block
  },

  // Handle Movement
  handleMovement: function (direction) {
    if (this.currentState !== STATES.PLAYING) return;

    // Update player position based on direction
    if (direction === "left") this.playerPosition.x -= 20;
    if (direction === "right") this.playerPosition.x += 20;
    if (direction === "down") this.playerPosition.y += 20;

    // Redraw game area after movement
    this.initCanvas();
  },

  // Update Stats
  updateStats: function () {
    const ctx = document.getElementById("gameCanvas").getContext("2d");
    const canvas = document.getElementById("gameCanvas");
    this.drawNavbar(ctx, canvas); // Redraw navbar with updated stats
  },

  // Display Results on Game Over
  displayResults: function () {
    console.log(`Game Over! Final Score: ${this.score}`);
    alert(`Game Over! Your score is ${this.score}`);
  },

  // Start Game Logic
  start: function () {
    this.score = 0;
    this.pickaxes = 3;
    this.playerPosition = { x: 0, y: 0 }; // Reset position
    this.goToState(STATES.PLAYING);
  },
};

// Swipe events (for mobile)
let touchStartX = 0;
let touchStartY = 0;

const gameCanvas = document.getElementById("gameCanvas");
gameCanvas.addEventListener("touchstart", function (e) {
  touchStartX = e.touches[0].clientX;
  touchStartY = e.touches[0].clientY;
});

gameCanvas.addEventListener("touchmove", function (e) {
  e.preventDefault(); // Prevent page scroll
  const touchEndX = e.touches[0].clientX;
  const touchEndY = e.touches[0].clientY;

  // Detect swipe direction
  if (Math.abs(touchEndX - touchStartX) > Math.abs(touchEndY - touchStartY)) {
    if (touchEndX > touchStartX) {
      Game.handleMovement("right");
      console.log("Swipe Right");
    } else {
      Game.handleMovement("left");
      console.log("Swipe Left");
    }
  } else {
    if (touchEndY > touchStartY) {
      Game.handleMovement("down");
      console.log("Swipe Down");
    }
  }
});

// Handle keyboard controls for movement
document.addEventListener("keydown", function (event) {
  if (Game.isRunning) {
    if (event.key === "ArrowLeft" || event.key === "a")
      Game.handleMovement("left");
    if (event.key === "ArrowRight" || event.key === "d")
      Game.handleMovement("right");
    if (event.key === "ArrowDown" || event.key === "s")
      Game.handleMovement("down");
  }
});

// Resize canvas dynamically when window size changes
window.addEventListener("resize", function () {
  Game.initCanvas();
});
