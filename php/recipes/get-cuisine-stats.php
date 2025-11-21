<?php
require_once '../config/database.php';
require_once '../auth/check-session.php';

header('Content-Type: application/json');

try {
    $query = "SELECT c.name, COUNT(f.id) as count 
              FROM cuisines c 
              LEFT JOIN foods f ON c.id = f.cuisine_id 
              GROUP BY c.id, c.name 
              ORDER BY count DESC, c.name ASC";
    
    $stmt = $pdo->prepare($query);
    $stmt->execute();
    $cuisineStats = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    echo json_encode($cuisineStats);
} catch (PDOException $e) {
    echo json_encode(['error' => 'Database error: ' . $e->getMessage()]);
}
?>