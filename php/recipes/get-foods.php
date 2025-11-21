<?php
session_start();
include '../config/database.php';

header('Content-Type: application/json');

$search = $_GET['search'] ?? '';
$cuisine = $_GET['cuisine'] ?? '';
$type = $_GET['type'] ?? '';
$max_time = $_GET['max_time'] ?? '';

try {
    $sql = "SELECT f.*, c.name as cuisine_name, dt.name as dish_type_name, 
                   u.nickname as added_by, u.id as added_by_id
            FROM foods f 
            LEFT JOIN cuisines c ON f.cuisine_id = c.id 
            LEFT JOIN dish_types dt ON f.dish_type_id = dt.id
            LEFT JOIN users u ON f.added_by = u.id
            WHERE 1=1";
    
    $params = [];
    $types = "";
    
    if (!empty($search)) {
        $sql .= " AND (f.title LIKE ? OR f.description LIKE ?)";
        $searchTerm = "%$search%";
        $params[] = $searchTerm;
        $params[] = $searchTerm;
        $types .= "ss";
    }
    
    if (!empty($cuisine)) {
        $sql .= " AND f.cuisine_id = ?";
        $params[] = $cuisine;
        $types .= "i";
    }
    
    if (!empty($type)) {
        $sql .= " AND f.dish_type_id = ?";
        $params[] = $type;
        $types .= "i";
    }
    
    if (!empty($max_time)) {
        $sql .= " AND f.cooking_time <= ?";
        $params[] = $max_time;
        $types .= "i";
    }
    
    $sql .= " ORDER BY f.created_at DESC";
    
    $stmt = $conn->prepare($sql);
    
    if (!empty($params)) {
        $stmt->bind_param($types, ...$params);
    }
    
    $stmt->execute();
    $result = $stmt->get_result();
    
    $foods = [];
    while ($row = $result->fetch_assoc()) {
        $is_favorite = false;
        if (isset($_SESSION['user_id'])) {
            $fav_stmt = $conn->prepare("SELECT id FROM favorites WHERE user_id = ? AND food_id = ?");
            $fav_stmt->bind_param("ii", $_SESSION['user_id'], $row['id']);
            $fav_stmt->execute();
            $is_favorite = $fav_stmt->get_result()->num_rows > 0;
            $fav_stmt->close();
        }
        
        $foods[] = [
            'id' => $row['id'],
            'title' => $row['title'],
            'image' => $row['image'] ?: 'Images/food-placeholder.jpg',
            'description' => $row['description'],
            'cuisine' => $row['cuisine_name'],
            'cuisine_id' => $row['cuisine_id'],
            'type' => $row['dish_type_name'],
            'dish_type_id' => $row['dish_type_id'],
            'cooking_time' => $row['cooking_time'],
            'added_by' => $row['added_by'],
            'user_id' => $row['added_by_id'],
            'is_favorite' => $is_favorite,
            'source' => 'food'
        ];
    }
    
    echo json_encode($foods);
    
} catch (Exception $e) {
    error_log("Get foods error: " . $e->getMessage());
    echo json_encode(['error' => 'Failed to fetch foods: ' . $e->getMessage()]);
}

$conn->close();
?>
