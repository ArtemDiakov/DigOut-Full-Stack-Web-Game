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
  playerPosition: { gridX: 0, gridY: 0 },
  isRunning: false,
  currentState: STATES.START,
  gridSize: { width: 0, height: 0 },
  rows: 9,
  cols: 16,
  verticalOffset: 0,

  ///////////////////////////////////////////////////////////////////////////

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

  ///////////////////////////////////////////////////////////////////////////

  // Transition between states
  goToState: function (newState) {
    this.currentState = newState;

    switch (newState) {
      case STATES.START:
        console.log("Game is in START state");
        break;
      case STATES.PLAYING:
        this.initCanvas();
        this.initGrid();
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

  // Render (Draw the game state to the canvas)
  render: function () {
    const canvas = document.getElementById("gameCanvas");
    const ctx = canvas.getContext("2d");

    // Clear dynamic elements before redrawing
    ctx.clearRect(0, 40, canvas.width, canvas.height - 40); // Leave navbar area untouched

    switch (this.currentState) {
      case STATES.START:
        break;
      case STATES.PLAYING:
        this.drawStaticElements(ctx, canvas); // Draw everything (grid + player + navbar)
        this.drawNavbar(ctx, canvas); // Keep navbar up to date
        this.drawPlayer(ctx); // Draw the player in the current position
        break;
      case STATES.END:
        // Draw the end screen (e.g., final score)
        break;
      default:
        break;
    }
  },

  ///////////////////////////////////////////////////////////////////////////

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

    // Initialize the grid (call only once)
    this.initGrid();

    // Draw static elements like grid lines and navbar (do this only once)
    this.drawStaticElements(ctx, gameCanvas);
    this.drawNavbar(ctx, gameCanvas);
  },

  // Initialize grid with sky and dirt
  initGrid: function () {
    // Create a 2D array to represent the grid (16 columns by 9 rows)
    this.grid = Array.from({ length: this.rows }, () =>
      Array(this.cols).fill(null)
    );

    // Fill top 5 rows with sky blocks
    for (let row = 0; row < 5; row++) {
      for (let col = 0; col < this.cols; col++) {
        this.grid[row][col] = "sky"; // Sky blocks
      }
    }

    // Fill bottom 4 rows with dirt blocks
    for (let row = 5; row < this.rows; row++) {
      for (let col = 0; col < this.cols; col++) {
        this.grid[row][col] = "dirt"; // Dirt blocks
      }
    }
  },

  ////////////////////////////////////////////////////////////////////////

  // Main function to draw static elements (grid, lines, and borders)
  drawStaticElements: function (ctx, canvas) {
    const startY = 40; // Leave space for navbar

    // Call the helper functions
    this.clearGameArea(ctx, canvas); // Clear the game area
    this.renderGridCells(ctx, startY); // Render the grid cells (sky and dirt)
    this.drawGridLines(ctx, startY); // Draw grid lines
    this.drawGameBorders(ctx, canvas); // Draw the game area border
  },

  // Clears the game area where the grid will be rendered (keeping the navbar intact)
  clearGameArea: function (ctx, canvas) {
    const { height: cellHeight } = this.gridSize;
    const startY = 40; // Space for navbar
    ctx.clearRect(0, startY, canvas.width, canvas.height - startY);
  },

  // Renders each grid cell as sky or dirt
  renderGridCells: function (ctx, startY) {
    const { width: cellWidth, height: cellHeight } = this.gridSize;

    // Loop through each grid cell and fill it with sky or dirt
    for (let row = 0; row < this.rows; row++) {
      for (let col = 0; col < this.cols; col++) {
        const pixelX = col * cellWidth;
        const pixelY = row * cellHeight + startY;

        // Set the color based on whether it's 'sky' or 'dirt'
        if (this.grid[row][col] === "sky") {
          ctx.fillStyle = "#87CEEB"; // Sky blue
        } else if (this.grid[row][col] === "dirt") {
          ctx.fillStyle = "#8B4513"; // Dirt brown
        }

        // Draw the cell
        ctx.fillRect(pixelX, pixelY, cellWidth, cellHeight);
      }
    }
  },

  // Draws the grid lines (horizontal and vertical)
  drawGridLines: function (ctx, startY) {
    const { width: cellWidth, height: cellHeight } = this.gridSize;

    ctx.strokeStyle = "#ccc"; // Light gray for grid lines
    ctx.lineWidth = 0.5;

    // Draw horizontal grid lines
    for (let row = 0; row <= this.rows; row++) {
      const y = startY + row * cellHeight;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(ctx.canvas.width, y);
      ctx.stroke();
    }

    // Draw vertical grid lines
    for (let col = 0; col <= this.cols; col++) {
      const x = col * cellWidth;
      ctx.beginPath();
      ctx.moveTo(x, startY);
      ctx.lineTo(x, ctx.canvas.height);
      ctx.stroke();
    }
  },

  // Draws the borders around the game area
  drawGameBorders: function (ctx, canvas) {
    const { width: cellWidth, height: cellHeight } = this.gridSize;
    const startY = 40; // Space for navbar

    ctx.strokeStyle = "#000"; // Black border color
    ctx.lineWidth = 2;
    ctx.strokeRect(0, startY, canvas.width, canvas.height - startY); // Draw the outer border
  },

  // Draw the navbar
  drawNavbar: function (ctx, canvas) {
    ctx.fillStyle = "#dea51f";
    ctx.fillRect(0, 0, canvas.width, 40); // Navbar height is 40px
    ctx.fillStyle = "#000";
    ctx.font = "16px Arial";
    ctx.fillText(
      `Player: ${this.playerName} | Score: ${this.score} | Pickaxes: ${this.pickaxes}`,
      10,
      25
    );
  },

  ////////////////////////////////////////////////////////////////////////////

  // Update the grid when the player moves down (digging down)
  updateGrid: function () {
    // Shift all rows up by one row
    for (let row = 0; row < this.rows - 1; row++) {
      for (let col = 0; col < this.cols; col++) {
        this.grid[row][col] = this.grid[row + 1][col]; // Shift rows up
      }
    }

    // Generate a new row of dirt at the bottom
    for (let col = 0; col < this.cols; col++) {
      this.grid[this.rows - 1][col] = "dirt"; // New dirt row at the bottom
    }

    this.renderGridCells(ctx, 40); // Re-render grid cells (sky and dirt)
  },

  ////////////////////////////////////////////////////////////////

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

  // Move the player down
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

      // If the player moves down, update the grid
      if (dy === 1) {
        this.updateGrid(); // Update the grid when player moves down
      }

      // Draw the player at the new position
      this.drawPlayer(ctx, newX, newY);
    }
  },

  ///////////////////////////////////////////////////////////////////////////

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
          Game.updateGrid(); // Update grid (move rows up) without moving player down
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
        Game.movePlayer(); // Swipe down
      }
    }
  },

  ///////////////////////////////////////////////////////////////////////////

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

  // Display Results on Game Over
  displayResults: function () {
    console.log(`Game Over! Final Score: ${this.score}`);
    alert(`Game Over! Your score is ${this.score}`);
  },
};
