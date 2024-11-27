<?php
// fetch_leaderboard.php
header('Content-Type: application/json');

// Database connection
$host = 'localhost';
$db = 'your_database_name';
$user = 'your_database_user';
$pass = 'your_database_password';

try {
    $pdo = new PDO("pgsql:host=$host;dbname=$db", $user, $pass, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
    ]);
} catch (PDOException $e) {
    echo json_encode(['success' => false, 'message' => 'Database connection failed: ' . $e->getMessage()]);
    exit;
}

// Fetch leaderboard
$stmt = $pdo->query('SELECT username, score FROM leaderboard ORDER BY score DESC LIMIT 10');
echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
