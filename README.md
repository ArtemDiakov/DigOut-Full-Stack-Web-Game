# DigOut Game

DigOut is an exciting 2D game where the player controls a character to dig through the earth and collect treasures while avoiding hazards. The goal is to collect as many treasures as possible while managing limited resources.

## Game Description

In DigOut, players navigate through various layers of earth, breaking through rocks, collecting valuable items, and avoiding traps and hazards. The deeper you go, the higher the pressure becomes, the stronger desire to save collected gem stones and the higher the risk to lose your life, by being carless. You should properly maintain resources at your disposal. Submerging into the new labyringht every time will definetely enhance the gameplay experience.

- **Objective**: Collect treasures while avoiding hazards.
- **Challenges**: Limited resources (like pickaxes), randomly generated levels as you progress deeper into the earth.
- **Controls**: Use the arrow keys to move the character, or WASD, and swipe on mobile devices.

Play the game online at: [[Link to Game](https://users.aber.ac.uk/ard38/WDY2/assignment_digout_game/index.html)]

## Table of Contents

1. Installation Instructions
2. Before You Start
3. How to Play
4. Running the Game
5. Credits
6. License

## Installation Instructions

### Prerequisites

Before running the game, make sure you have the following software installed:

- [PHP](https://www.php.net/) - Required for backend logic and server-side interactions.
- [PostgreSQL](https://www.postgresql.org/) or any other supported database - Required for storing game data (name, score, etc.).
- A web server (e.g., [Apache](https://httpd.apache.org/)) - To serve the game files.

### Setting Up the Game

1. Clone the repository:

   ```bash
   git clone git@gitlab.aber.ac.uk:ard38/assignment_digout_game.git
   cd assignment_digout_game
   ```

2. Set up the database:

   - Make sure PostgreSQL is installed and running.
   - Create a database and tables:

   ```sql
   CREATE TABLE leaderboard (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) NOT NULL,
    score INT NOT NULL
   );
   ```

   - Create the necessary table(s) (as defined in `userScore.sql`):

   ```bash
   psql -U yourusername -d assignment_digout_game -f userScore.sql
   ```

3. Configure the database connection:

   - Update the `submit_score.php` and `fetch_leaderboard.php` (or your config.php) with your PostgreSQL database connection details (host, user, password, (port)).

4. Deploy the game files to your web server (Apache):

   - Make sure Apache is configured to serve static files (HTML, CSS, JS) and execute PHP scripts.
   - Place the game files in the appropriate directory on your server (e.g., `/var/www/html/assignment_digout_game/` for Apache).

5. Ensure your PHP configuration is correct for database connections and file permissions.

### Hardware Min Requirements

- **Processor**: Any modern CPU (e.g., 1.0 GHz or higher).
- **Memory**: 2 GB of RAM (for local or small-scale setups).
- **Storage**: 100 MB or more of free disk space for game files and database.
- **Network**: A stable internet connection (necessary only if deploying for online play).

- **Note**: A faster processor will help with faster response times and smoother gameplay, particularly for larger or more complex game states. More memory might be required if the game scales to a larger number of users or has more complex backend logic. The actual storage requirement may vary based on how much user data, game progress, and logs are stored in the database. A good network connection will also help with fast loading times and smooth gameplay.

## Before You Start

1. Make sure to set up the database and ensure your connection is working.
2. Check the configuration files (`config.php`) for correct server and database settings.
3. Ensure all necessary dependencies are installed (PHP, PostgreSQL, Apache).

## How to Play

- **Objective**: Navigate through the earth to collect treasures and avoid traps.
- **Controls**:

  - **Arrow keys**: Move the character.
  - **WASD**: Move the character.
  - **Swipes(phone)**: Move the character on small devices.

- **Tips**:
  - Keep an eye on your pickaxes counter; running out of pickaxes will end the game.
  - Choose whether to continue your digging path or risk it and collect some gems.
  - Collect as many treasures as possible to increase your score avoid falling into traps.

## Running the Game

### Frontend (Web Interface)

1. The game is accessible via the web browser. Open the `index.html` file in your browser or deploy it to your server.
2. Navigate to `http://localhost:8080` to start playing the game.

### Backend (JS)

1. The backend logic (e.g., for score tracking, pickaxe counter) is handled via JS scripts.

### Backend (PHP)

1. Data (like name and score) is sent to and retrieved from the server using PHP.
2. Ensure that your Apache server is configured to process PHP files correctly.

## Credits

- **Code**: The game logic was written by [Artem Diakov].
- **Images**: Game assets were sourced from [Kenney.nl](https://kenney.nl), and are available under a [CC0 license](https://creativecommons.org/publicdomain/zero/1.0/).
- **Library**: The webpage uses [Bootstrap v5.2.3](https://getbootstrap.com/docs/5.2/getting-started/introduction/) for handling the layout and responsive design.
- **Ideas**: Game mechanics were inspired by the mobile game [Dig Out!](https://play.google.com/store/apps/details?id=com.venomob.digout).

## License

This project is licensed under the MIT License - see the [LICENSE.md](LICENSE) file for details.
