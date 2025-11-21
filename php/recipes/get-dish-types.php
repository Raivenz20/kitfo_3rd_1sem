<?php
include '../config/database.php';

header('Content-Type: application/json');

try {
    $sql = "SELECT id, name FROM dish_types ORDER BY name";
    $result = $conn->query($sql);
    
    $dishTypes = [];
    while ($row = $result->fetch_assoc()) {
        $dishTypes[] = [
            'id' => $row['id'],
            'name' => $row['name']
        ];
    }
    
    echo json_encode($dishTypes);
    
} catch (Exception $e) {
    error_log("Get dish types error: " . $e->getMessage());
    echo json_encode(['error' => 'Failed to fetch dish types']);
}

$conn->close();
?>