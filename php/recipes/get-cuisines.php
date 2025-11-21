<?php
include '../config/database.php';

header('Content-Type: application/json');

try {
    $sql = "SELECT id, name FROM cuisines ORDER BY name";
    $result = $conn->query($sql);
    
    $cuisines = [];
    while ($row = $result->fetch_assoc()) {
        $cuisines[] = [
            'id' => $row['id'],
            'name' => $row['name']
        ];
    }
    
    echo json_encode($cuisines);
    
} catch (Exception $e) {
    error_log("Get cuisines error: " . $e->getMessage());
    echo json_encode(['error' => 'Failed to fetch cuisines']);
}

$conn->close();
?>