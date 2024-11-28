<?php
header('Content-Type: application/json');

// Database connection details
$host = 'db.dcs.aber.ac.uk';
$db = 'cs27020_24_25_ard38';
$user = 'ard38';
$pass = 'Atoc05flash007';  // Replace with your actual password 
$port = 5432;

// Establish a connection
$conn = pg_connect("host=$host port=$port dbname=$db user=$user password=$pass");

if (!$conn) {
    echo json_encode([
        'success' => false,
        'message' => 'Unable to connect to the database.'
    ]);
    exit;
}

// Fetch leaderboard data
$query = "SELECT username, score FROM leaderboard ORDER BY score DESC LIMIT 10";
$res = pg_query($conn, $query);

if (!$res) {
    echo json_encode([
        'success' => false,
        'message' => 'Error fetching leaderboard data.'
    ]);
    exit;
}

// Fetch and structure the leaderboard data
$leaderboard = [];
while ($row = pg_fetch_assoc($res)) {
    $leaderboard[] = $row; // pg_fetch_assoc provides key-value pairs directly
}

// Return the leaderboard data
echo json_encode([
    'success' => true,
    'data' => $leaderboard
]);

pg_close($conn);
?>

