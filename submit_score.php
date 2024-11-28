<?php
// submit_score.php
header('Content-Type: application/json');

// Database connection
$host = 'db.dcs.aber.ac.uk';
$db = 'cs27020_24_25_ard38';
$user = 'ard38';
$pass = 'Atoc05flash007';  // Replace with your actual password 
$port = 5432;

try {
    $pdo = new PDO("pgsql:host=$host;dbname=$db", $user, $pass, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
    ]);
} catch (PDOException $e) {
    echo json_encode(['success' => false, 'message' => 'Database connection failed: ' . $e->getMessage()]);
    exit;
}

// Get JSON input
$data = json_decode(file_get_contents('php://input'), true);

if (isset($data['username'], $data['score'])) {
    $username = htmlspecialchars($data['username']);
    $score = intval($data['score']);

    // Insert into leaderboard
    $stmt = $pdo->prepare('INSERT INTO leaderboard (username, score) VALUES (:username, :score)');
    if ($stmt->execute([':username' => $username, ':score' => $score])) {
        echo json_encode(['success' => true]);
    } else {
        echo json_encode(['success' => false, 'message' => 'Failed to insert score.']);
    }
} else {
    echo json_encode(['success' => false, 'message' => 'Invalid input.']);
}
