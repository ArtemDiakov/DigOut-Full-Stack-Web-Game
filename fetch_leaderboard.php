<?php
header('Content-Type: application/json');

// Database connection details
$host = 'db.dcs.aber.ac.uk';
$db = 'cs25320_24_25_ard38';
$user = 'ard38';
$pass = 'Atoc05flash007';  // Replace with your actual password 
$port = 5432;  // Default PostgreSQL port (change if needed)

// Try to establish a connection
$conn = pg_connect("host=$host port=$port dbname=$db user=$user password=$pass");

if (!$conn) {
    // Return JSON response with error message if connection fails
    echo json_encode([
        'success' => false,
        'message' => 'Error: Unable to connect to the database.'
    ]);
    exit; // Stop further execution
}

// Query to fetch leaderboard data
$query = "SELECT username, score FROM leaderboard ORDER BY score DESC LIMIT 10";
$res = pg_query($conn, $query);

if (!$res) {
    // Capture and log the error message from PostgreSQL
    $error = pg_last_error($conn);
    echo json_encode([
        'success' => false,
        'message' => "Error: Unable to fetch leaderboard data. PostgreSQL error: $error"
    ]);
    exit; // Stop further execution
}

// If the query is successful, fetch the leaderboard data
$leaderboard = [];
while ($a = pg_fetch_array($res)) {
    $leaderboard[] = [
        'username' => $a["username"],
        'score' => $a["score"]
    ];
}

// Return the leaderboard data as a JSON response
echo json_encode([
    'success' => true,
    'data' => $leaderboard
]);

// Close the connection
pg_close($conn);
?>
