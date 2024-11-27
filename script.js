// JavaScript for Non-Game Logic (Modal and Input Handling)

document.addEventListener("DOMContentLoaded", function () {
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
      Game.preloadImages(); // Load images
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
let resizeTimeout;
window.addEventListener("resize", function () {
  clearTimeout(resizeTimeout);
  resizeTimeout = setTimeout(() => Game.initCanvas(), 150); // Delay canvas resizing
});
// JavaScript: Submit score to the server
function submitScore(username, score) {
  fetch("submit_score.php", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ username, score }),
  })
    .then((response) => response.json())
    .then((data) => {
      if (data.success) {
        console.log("Score submitted successfully");
        fetchLeaderboard(); // Fetch the updated leaderboard after submitting the score
      } else {
        console.error("Error submitting score:", data.message);
      }
    })
    .catch((error) => {
      console.error("Error submitting score:", error);
    });
}

function fetchLeaderboard() {
  fetch('fetch_leaderboard.php')
      .then(response => {
          // Check if the response is OK
          if (!response.ok) {
              throw new Error('Network response was not ok');
          }
          return response.json(); // Parse the response as JSON
      })
      .then(data => {
          console.log("Server response (parsed):", data);  // Log the parsed response

          if (data.success) {
              const leaderboardList = document.getElementById('leaderboardList');
              leaderboardList.innerHTML = ''; // Clear the existing list

              // Loop through the fetched leaderboard data and populate the list
              data.data.forEach(entry => { // 'data' is the key containing leaderboard entries
                  const listItem = document.createElement('li');
                  listItem.className = 'list-group-item d-flex justify-content-between';
                  listItem.innerHTML = `<span>${entry.username}</span><span class="text-gold">${entry.score}</span>`;
                  leaderboardList.appendChild(listItem);
              });
          } else {
              console.error('Error fetching leaderboard:', data.message);
          }
      })
      .catch(error => {
          console.error('Error fetching leaderboard:', error);
      });
}


// Initial call to fetch the leaderboard
fetchLeaderboard();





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
  pickaxes: 100,
  playerPosition: { gridX: 0, gridY: 0 },
  isRunning: false,
  currentState: STATES.START,
  gridSize: { width: 0, height: 0 },
  rows: 9,
  cols: 16,
  verticalOffset: 0,
  // Create an object to store all the images
  blockImages: {
    gold: new Image(),
    emerald: new Image(),
    ruby: new Image(),
    rock: new Image(),
    spikes: new Image(),
    saw: new Image(),
    sky: new Image(),
    dirt: new Image(),
    bg_dirt: new Image(),
    pickaxeRefills: new Image(),
    player: new Image(),
  },

  ///////////////////////////////////////////////////////////////////////////

  start: function () {
    this.score = 0;
    this.pickaxes = 100;
    this.playerPosition = { gridX: 3, gridY: 4 };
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
        //this.checkCollisions();
        //this.updateScore();
        //this.updatePickaxes();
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
    this.renderGridCells(ctx, startY); // Render the grid cells
    this.drawGridLines(ctx, startY); // Draw grid lines
    this.drawGameBorders(ctx, canvas); // Draw the game area border
  },

  // Clears the game area where the grid will be rendered (keeping the navbar intact)
  clearGameArea: function (ctx, canvas) {
    const { height: cellHeight } = this.gridSize;
    const startY = 40; // Space for navbar
    ctx.clearRect(0, startY, canvas.width, canvas.height - startY);
  },

  // Renders each grid cell
  renderGridCells: function (ctx, startY) {
    const { width: cellWidth, height: cellHeight } = this.gridSize;

    // Loop through each grid cell and render the appropriate image
    for (let row = 0; row < this.rows; row++) {
      for (let col = 0; col < this.cols; col++) {
        const pixelX = col * cellWidth;
        const pixelY = row * cellHeight + startY;

        // Choose the image based on block type
        let blockType = this.grid[row][col];
        ctx.drawImage(
          this.blockImages[blockType],
          pixelX,
          pixelY,
          cellWidth,
          cellHeight
        );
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

    // Generate a new row of blocks at the bottom
    for (let col = 0; col < this.cols; col++) {
      this.grid[this.rows - 1][col] = this.generateBlock(); // Use the new block generator
    }
  },

  // Helper function to determine block type based on probability
  generateBlock: function () {
    const random = Math.random(); // Generate a random number between 0 and 1

    // Adjust the probabilities for each block type (in the requested order)
    if (random < 0.6) return "dirt"; // 60% chance for dirt
    if (random < 0.78) return "rock"; // 18% chance for rock (0.6 + 0.18)
    if (random < 0.88) return "spikes"; // 10% chance for spikes (0.78 + 0.1)
    if (random < 0.95) return "saw"; // 7% chance for saw (0.88 + 0.07)
    if (random < 0.99) return "gold"; // 4% chance for gold (0.95 + 0.04)
    if (random < 0.99 + 0.03) return "pickaxeRefills"; // 3% chance for pickaxe refill (0.99 + 0.03)
    if (random < 0.99 + 0.03 + 0.02) return "emerald"; // 2% chance for emerald (0.99 + 0.03 + 0.02)
    return "ruby"; // 1% chance for ruby (everything else goes here)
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

    // Draw the player using the player image (instead of the green rectangle)
    const playerImage = this.blockImages.player; // The player image you loaded
    ctx.drawImage(playerImage, pixelX, pixelY, cellWidth, cellHeight);
  },

  // Move the player down
  movePlayer: function (dx, dy) {
    const canvas = document.getElementById("gameCanvas");
    const ctx = canvas.getContext("2d");
    const { width: cellWidth, height: cellHeight } = this.gridSize;
    const navbarHeight = 40;

    // Calculate new position
    const newX = this.playerPosition.gridX + dx;
    const newY = this.playerPosition.gridY + dy;

    // Prevent moving out of bounds
    if (newX >= 0 && newX < this.cols && newY >= 0 && newY < this.rows) {
      // Check if the new position is valid (not a "rock" or other non-passable block)
      const currentBlock = this.grid[newY][newX];
      if (currentBlock === "rock") {
        console.log("Cannot move into a rock!");
        return; // Prevent the move
      }

      // Erase the player at the current position
      const oldPixelX = this.playerPosition.gridX * cellWidth;
      const oldPixelY = this.playerPosition.gridY * cellHeight + navbarHeight;
      ctx.clearRect(oldPixelX, oldPixelY, cellWidth, cellHeight);

      // Update player's position
      this.playerPosition.gridX = newX;
      this.playerPosition.gridY = newY;

      // Check for collisions at the new position
      this.checkCollisions();
    }
  },

  moveDown: function () {
    const { gridX, gridY } = this.playerPosition; // Current player position
    const cellBelow = { gridX, gridY: gridY + 1 }; // Target position is the cell directly below

    // Check for collisions in the cell below the player
    const currentBlock = this.grid[cellBelow.gridY][cellBelow.gridX];

    if (currentBlock === "rock") {
      // If it's a rock, prevent movement
      console.log("Cannot move down - obstacle (rock) detected!");
      return;
    }

    // Otherwise, the player can move down (if not blocked by rock or trap)
    this.updateGrid(); // Move the grid up and the player down
    this.checkCollisions();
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
          Game.moveDown(); // Update grid (move rows up) without moving player down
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
        Game.updateGrid(); // Swipe down
      }
    }
  },

  ///////////////////////////////////////////////////////////////////////////

  // Check Collisions (e.g., with gems, traps, etc.)
  checkCollisions: function () {
    const { gridX, gridY } = this.playerPosition;
    const currentBlock = this.grid[gridY][gridX]; // Get the block type at player's position

    switch (currentBlock) {
      case "dirt":
        if (this.pickaxes > 0) {
          this.grid[gridY][gridX] = "bg_dirt"; // Replace dirt with background dirt
          this.updatePickaxes(-1); // Use one pickaxe
        } else {
          this.goToState(STATES.END);
        }
        break;

      case "gold":
        this.updateScore(100); // Add 100 points for gold
        this.grid[gridY][gridX] = "bg_dirt"; // Replace gold with background dirt
        break;

      case "emerald":
        this.updateScore(200); // Add 200 points for emerald
        this.grid[gridY][gridX] = "bg_dirt"; // Replace emerald with background dirt
        break;

      case "ruby":
        this.updateScore(500); // Add 500 points for ruby
        this.grid[gridY][gridX] = "bg_dirt"; // Replace ruby with background dirt
        break;

      case "pickaxeRefills":
        this.updatePickaxes(15); // Refill pickaxes
        this.grid[gridY][gridX] = "bg_dirt"; // Replace pickaxe refill with background dirt
        break;

      case "saw":
      case "spikes":
        console.log("Player hit a trap!");
        this.goToState(STATES.END); // End the game if a trap is hit
        break;

      default:
        break;
    }
  },

  // Update Score
  updateScore: function (points) {
    this.score += points; // Add points to the score
    console.log(`Score updated! Current Score: ${this.score}`);
  },

  // Update Pickaxes
  updatePickaxes: function (amount) {
    this.pickaxes += amount; // Adjust pickaxe count
    if (this.pickaxes < 0) this.pickaxes = 0; // Prevent negative pickaxes
    console.log(`Pickaxes updated! Current Pickaxes: ${this.pickaxes}`);
  },

  // Display Results on Game Over
  displayResults: function () {
    console.log(`Game Over! Final Score: ${this.score}`);
    alert(`Game Over! Your score is ${this.score}`);

    const username = document.getElementById("playerName").value.trim();
    if (username) {
      submitScore(username, this.score);
    } else {
      alert("Username is required to submit the score.");
    }
  },

  // Initialize images
  preloadImages: function () {
    this.blockImages.gold.src = "images/gold.png";
    this.blockImages.emerald.src = "images/emerald.png";
    this.blockImages.ruby.src = "images/ruby.png";
    this.blockImages.rock.src = "images/rock.png";
    this.blockImages.spikes.src = "images/spikes.png";
    this.blockImages.saw.src = "images/saw.png";
    this.blockImages.sky.src = "images/sky.png";
    this.blockImages.dirt.src = "images/dirt.png";
    this.blockImages.bg_dirt.src = "images/bg_dirt.png";
    this.blockImages.pickaxeRefills.src = "images/pickaxeRefills.png";
    this.blockImages.player.src = "images/player.png";

    let imagesLoaded = 0;
    const totalImages = Object.keys(this.blockImages).length;

    for (let key in this.blockImages) {
      this.blockImages[key].onload = () => {
        imagesLoaded++;
        if (imagesLoaded === totalImages) {
          console.log("All images are loaded!");
        }
      };
    }
  },
};
