<?php
session_start();
include '../config/database.php';

header('Content-Type: application/json');

if (!isset($_SESSION['user_id'])) {
    echo json_encode(['error' => 'Not logged in']);
    exit;
}

$user_id = $_SESSION['user_id'];

$search = isset($_GET['search']) ? trim($_GET['search']) : '';
$cuisine = isset($_GET['cuisine']) ? intval($_GET['cuisine']) : 0;
$type = isset($_GET['type']) ? intval($_GET['type']) : 0;
$max_time = isset($_GET['max_time']) ? intval($_GET['max_time']) : 0;

try {
    $sql_foods = "SELECT f.id, f.title, f.image, f.description, f.cooking_time,
                         c.name as cuisine_name, c.id as cuisine_id,
                         dt.name as dish_type_name, dt.id as dish_type_id,
                         u.nickname as added_by, u.id as added_by_id,
                         'food' as source
                  FROM favorites fav 
                  JOIN foods f ON fav.food_id = f.id
                  LEFT JOIN cuisines c ON f.cuisine_id = c.id 
                  LEFT JOIN dish_types dt ON f.dish_type_id = dt.id
                  LEFT JOIN users u ON f.added_by = u.id
                  WHERE fav.user_id = ? AND fav.food_id IS NOT NULL";

    if (!empty($search)) {
        $sql_foods .= " AND (f.title LIKE ? OR f.description LIKE ?)";
    }

    if ($cuisine > 0) {
        $sql_foods .= " AND f.cuisine_id = ?";
    }

    if ($type > 0) {
        $sql_foods .= " AND f.dish_type_id = ?";
    }

    if ($max_time > 0) {
        $sql_foods .= " AND f.cooking_time <= ?";
    }

    $stmt_foods = $conn->prepare($sql_foods);

    $param_types = "i";
    $param_values = [$user_id];

    if (!empty($search)) {
        $search_term = "%$search%";
        $param_types .= "ss";
        $param_values[] = $search_term;
        $param_values[] = $search_term;
    }

    if ($cuisine > 0) {
        $param_types .= "i";
        $param_values[] = $cuisine;
    }

    if ($type > 0) {
        $param_types .= "i";
        $param_values[] = $type;
    }

    if ($max_time > 0) {
        $param_types .= "i";
        $param_values[] = $max_time;
    }

    $stmt_foods->bind_param($param_types, ...$param_values);
    $stmt_foods->execute();
    $result_foods = $stmt_foods->get_result();

    $favorites = [];
    while ($row = $result_foods->fetch_assoc()) {
        $favorites[] = [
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
            'is_favorite' => true,
            'source' => $row['source']
        ];
    }
    $stmt_foods->close();

    $sql_recipes = "SELECT r.id, r.title, r.image, r.description, r.cooking_time,
                           c.name as cuisine_name, c.id as cuisine_id,
                           dt.name as dish_type_name, dt.id as dish_type_id,
                           r.user_id,
                           'own_recipe' as source
                    FROM favorites fav 
                    JOIN own_recipes r ON fav.own_recipe_id = r.id
                    LEFT JOIN cuisines c ON r.cuisine_id = c.id 
                    LEFT JOIN dish_types dt ON r.dish_type_id = dt.id
                    WHERE fav.user_id = ? AND fav.own_recipe_id IS NOT NULL";

    if (!empty($search)) {
        $sql_recipes .= " AND (r.title LIKE ? OR r.description LIKE ?)";
    }

    if ($cuisine > 0) {
        $sql_recipes .= " AND r.cuisine_id = ?";
    }

    if ($type > 0) {
        $sql_recipes .= " AND r.dish_type_id = ?";
    }

    if ($max_time > 0) {
        $sql_recipes .= " AND r.cooking_time <= ?";
    }

    $stmt_recipes = $conn->prepare($sql_recipes);

    $param_types = "i";
    $param_values = [$user_id];

    if (!empty($search)) {
        $search_term = "%$search%";
        $param_types .= "ss";
        $param_values[] = $search_term;
        $param_values[] = $search_term;
    }

    if ($cuisine > 0) {
        $param_types .= "i";
        $param_values[] = $cuisine;
    }

    if ($type > 0) {
        $param_types .= "i";
        $param_values[] = $type;
    }

    if ($max_time > 0) {
        $param_types .= "i";
        $param_values[] = $max_time;
    }

    $stmt_recipes->bind_param($param_types, ...$param_values);
    $stmt_recipes->execute();
    $result_recipes = $stmt_recipes->get_result();

    while ($row = $result_recipes->fetch_assoc()) {
        $favorites[] = [
            'id' => $row['id'],
            'title' => $row['title'],
            'image' => $row['image'] ?: 'Images/food-placeholder.jpg',
            'description' => $row['description'],
            'cuisine' => $row['cuisine_name'],
            'cuisine_id' => $row['cuisine_id'],
            'type' => $row['dish_type_name'],
            'dish_type_id' => $row['dish_type_id'],
            'cooking_time' => $row['cooking_time'],
            'user_id' => $row['user_id'],
            'is_favorite' => true,
            'source' => $row['source']
        ];
    }
    $stmt_recipes->close();

    echo json_encode($favorites);

} catch (Exception $e) {
    error_log("Get favorites error: " . $e->getMessage());
    echo json_encode(['error' => 'Failed to fetch favorites: ' . $e->getMessage()]);
}

$conn->close();
?>
