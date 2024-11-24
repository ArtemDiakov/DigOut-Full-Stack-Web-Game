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
      Game.gameLoop(); // Start the game loop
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

// Resize canvas dynamically when window size changes
window.addEventListener("resize", function () {
  Game.initCanvas();
});

// Global variables to store touch start and end positions
let touchStartX = 0;
let touchStartY = 0;
let touchEndX = 0;
let touchEndY = 0;

///////////////////////////////////////////////////////////////////////////

/// JavaScript for Game Initialization, Events, and Logic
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
  playerPosition: { gridX: 0, gridY: 0 }, // Player's position in grid coordinates
  isRunning: false,
  currentState: STATES.START, // Game starts in the "START" state
  gridSize: { width: 0, height: 0 }, // Dynamically calculated grid cell dimensions
  rows: 9,
  cols: 16,
  verticalOffset: 0, // Add verticalOffset property to track how much we've dug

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

    // Set canvas dimensions dynamically with 16:9 aspect ratio
    const parent = gameCanvas.parentElement;
    const width = parent.offsetWidth;
    const height = (width / 16) * 9;

    gameCanvas.width = width;
    gameCanvas.height = height;

    // Calculate grid cell dimensions dynamically
    this.gridSize.width = gameCanvas.width / this.cols;
    this.gridSize.height = (gameCanvas.height - 40) / this.rows; // Leave space for navbar

    // Draw initial canvas elements
    this.drawNavbar(ctx, gameCanvas);
    this.drawGameArea(ctx, gameCanvas);
    this.drawGrid(ctx, gameCanvas); // Add grid visualization
    this.drawPlayer(ctx); // Draw the player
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
    const { width: cellWidth, height: cellHeight } = this.gridSize;
    const startY = 40; // Navbar height should stay fixed

    // Draw sky (top 5 rows) – unaffected by verticalOffset
    ctx.fillStyle = "#87CEEB"; // Sky blue color
    ctx.fillRect(0, startY, canvas.width, 5 * cellHeight);

    // Draw ground (bottom 4 rows) – also unaffected by verticalOffset
    ctx.fillStyle = "#8B4513"; // Dark brown color for ground
    ctx.fillRect(0, startY + 5 * cellHeight, canvas.width, 4 * cellHeight);

    // Draw the underground (dirt, rocks, gems, etc.) – this part is where verticalOffset is applied
    ctx.fillStyle = "#fff"; // Default for empty underground area
    ctx.fillRect(
      0,
      startY + 9 * cellHeight - this.verticalOffset, // Apply verticalOffset to move the view down
      canvas.width,
      canvas.height - startY
    );

    // Add borders around the game area
    ctx.strokeStyle = "#000"; // Black border
    ctx.lineWidth = 2;
    ctx.strokeRect(
      0,
      startY - this.verticalOffset, // Apply verticalOffset here too for proper border placement
      canvas.width,
      canvas.height - startY
    );
  },

  // Draw Grid
  drawGrid: function (ctx, canvas) {
    const { width: cellWidth, height: cellHeight } = this.gridSize;
    const startY = 40 + this.verticalOffset; // Leave space for navbar

    // Draw grid lines for visualization
    ctx.strokeStyle = "#ccc"; // Light gray for grid lines
    ctx.lineWidth = 0.5;

    for (let row = 0; row <= this.rows; row++) {
      const y = startY + row * cellHeight;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvas.width, y);
      ctx.stroke();
    }

    for (let col = 0; col <= this.cols; col++) {
      const x = col * cellWidth;
      ctx.beginPath();
      ctx.moveTo(x, startY);
      ctx.lineTo(x, canvas.height);
      ctx.stroke();
    }
  },

  // Draw player
  drawPlayer: function (
    ctx,
    gridX = this.playerPosition.gridX,
    gridY = this.playerPosition.gridY
  ) {
    const { width: cellWidth, height: cellHeight } = this.gridSize;
    const navbarHeight = 40;

    const pixelX = gridX * cellWidth;
    const pixelY = gridY * cellHeight + navbarHeight + this.verticalOffset;
    ctx.fillStyle = "#28a745"; // Green color for the player
    ctx.fillRect(pixelX, pixelY, cellWidth, cellHeight);
  },

  // Handle input events
  handleInput: function () {
    if (this.currentState !== STATES.PLAYING) return;

    // Register the keydown and touch event listeners once
    if (!this.inputRegistered) {
      document.addEventListener("keydown", this.processInput);
      document.addEventListener("touchstart", this.processInput);
      document.addEventListener("touchend", this.processInput);
      this.inputRegistered = true; // Flag to ensure listener is added only once
    }
  },

  // Function to handle swipe movement
  handleSwipe: function (touchStartX, touchStartY, touchEndX, touchEndY) {
    const deltaX = touchEndX - touchStartX;
    const deltaY = touchEndY - touchStartY;

    // Set a threshold for swipe distance
    const swipeThreshold = 30;

    if (Math.abs(deltaX) > Math.abs(deltaY)) {
      // Horizontal swipe
      if (deltaX > swipeThreshold) {
        Game.movePlayer(1, 0); // Swipe right
      } else if (deltaX < -swipeThreshold) {
        Game.movePlayer(-1, 0); // Swipe left
      }
    } else {
      // Vertical swipe
      if (deltaY > swipeThreshold) {
        Game.movePlayer(0, 1); // Swipe down
      } else if (deltaY < -swipeThreshold) {
        Game.movePlayer(0, -1); // Swipe up (optional, can be added)
      }
    }
  },

  // process Input
  processInput: function (e) {
    if (e.type === "keydown") {
      // Keyboard inputs
      switch (e.key) {
        case "ArrowLeft":
          Game.movePlayer(-1, 0); // Move left on the grid
          break;
        case "ArrowRight":
          Game.movePlayer(1, 0); // Move right on the grid
          break;
        case "ArrowDown":
          Game.movePlayer(0, 1); // Move down on the grid
          break;
        default:
          break;
      }
    } else if (e.type === "touchstart") {
      // Start of the touch event (finger down)
      const touch = e.touches[0];
      touchStartX = touch.clientX;
      touchStartY = touch.clientY;
    } else if (e.type === "touchend") {
      // End of the touch event (finger up)
      const touch = e.changedTouches[0];
      touchEndX = touch.clientX;
      touchEndY = touch.clientY;

      // Call handleSwipe function to detect swipe direction
      Game.handleSwipe(touchStartX, touchStartY, touchEndX, touchEndY);
    }
  },

  // Move the player
  movePlayer: function (dx, dy) {
    const canvas = document.getElementById("gameCanvas");
    const ctx = canvas.getContext("2d");
    const { width: cellWidth, height: cellHeight } = this.gridSize;
    const navbarHeight = 40;

    // Erase the player at the current position
    const oldPixelX = this.playerPosition.gridX * cellWidth;
    const oldPixelY = this.playerPosition.gridY * cellHeight + navbarHeight;
    ctx.clearRect(oldPixelX, oldPixelY, cellWidth, cellHeight);

    // Calculate new position
    const newX = this.playerPosition.gridX + dx;
    const newY = this.playerPosition.gridY + dy;

    // Prevent moving out of bounds
    if (newX >= 0 && newX < this.cols && newY >= 0 && newY < this.rows) {
      this.playerPosition.gridX = newX;
      this.playerPosition.gridY = newY;

      // Check if the player is near the bottom of the screen, and if so, start scrolling
      if (dy > 0 && this.playerPosition.gridY >= this.rows - 1) {
        this.verticalOffset += cellHeight; // Move the background down
      }

      // Draw the player at the new position
      this.drawPlayer(ctx, newX, newY);
    }
  },

  // Update Model (Game logic)
  updateModel: function () {
    switch (this.currentState) {
      case STATES.PLAYING:
        this.checkCollisions();
        this.updateScore();
        this.updatePickaxes();
        break;
      default:
        break;
    }
  },

  // Check Collisions (e.g., with gems, traps, etc.)
  checkCollisions: function () {
    // Placeholder logic for collisions (can be expanded)
    // If player steps on a trap or collects a gem, handle it here.
  },

  // Update Score
  updateScore: function () {
    // Placeholder logic for updating score
    // For example, increase score if player collects gems.
  },

  // Update Pickaxes
  updatePickaxes: function () {
    // Placeholder logic for updating pickaxes
    // Decrease pickaxes if player digs or encounters obstacles.
  },

  // Render (Draw the game state to the canvas)
  render: function () {
    const canvas = document.getElementById("gameCanvas");
    const ctx = canvas.getContext("2d");

    // Clear the entire canvas before redrawing everything
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    switch (this.currentState) {
      case STATES.START:
        // Draw the start screen
        break;
      case STATES.PLAYING:
        // Draw the full game elements while playing (e.g., player, score, grid, etc.)
        this.drawNavbar(ctx, canvas);
        this.drawGameArea(ctx, canvas);
        this.drawGrid(ctx, canvas); // Ensure grid is drawn with updated offset
        this.drawPlayer(ctx); // Draw the player with updated position
        // Add any other elements needed (gems, traps, etc.)
        break;
      case STATES.END:
        // Draw the end screen (e.g., final score)
        break;
      default:
        break;
    }
  },

  // Display Results on Game Over
  displayResults: function () {
    console.log(`Game Over! Final Score: ${this.score}`);
    alert(`Game Over! Your score is ${this.score}`);
  },

  start: function () {
    this.score = 0;
    this.pickaxes = 3;
    this.playerPosition = { gridX: 0, gridY: 4 };
    this.inputRegistered = false; // Reset flag for fresh game session
    this.goToState(STATES.PLAYING);
  },

  // Game Loop (called repeatedly)
  gameLoop: function () {
    this.handleInput(); // Handle all user input
    this.updateModel(); // Update the game state (movement, score, pickaxes)
    this.render(); // Draw everything on the canvas

    // Continue the loop
    if (this.isRunning) {
      requestAnimationFrame(this.gameLoop.bind(this)); // Recursively call game loop
    }
  },
};
