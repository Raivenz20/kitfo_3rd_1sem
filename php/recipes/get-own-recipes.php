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
    $sql = "SELECT r.*, c.name as cuisine_name, c.id as cuisine_id, 
                   dt.name as dish_type_name, dt.id as dish_type_id
            FROM own_recipes r 
            LEFT JOIN cuisines c ON r.cuisine_id = c.id 
            LEFT JOIN dish_types dt ON r.dish_type_id = dt.id
            WHERE r.user_id = ?";

    if (!empty($search)) {
        $sql .= " AND (r.title LIKE ? OR r.description LIKE ?)";
    }

    if ($cuisine > 0) {
        $sql .= " AND r.cuisine_id = ?";
    }

    if ($type > 0) {
        $sql .= " AND r.dish_type_id = ?";
    }

    if ($max_time > 0) {
        $sql .= " AND r.cooking_time <= ?";
    }

    $sql .= " ORDER BY r.created_at DESC";

    $stmt = $conn->prepare($sql);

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

    $stmt->bind_param($param_types, ...$param_values);
    $stmt->execute();
    $result = $stmt->get_result();

    $recipes = [];
    while ($row = $result->fetch_assoc()) {
        $is_favorite = false;
        $fav_stmt = $conn->prepare("SELECT id FROM favorites WHERE user_id = ? AND own_recipe_id = ?");
        $fav_stmt->bind_param("ii", $user_id, $row['id']);
        $fav_stmt->execute();
        $is_favorite = $fav_stmt->get_result()->num_rows > 0;
        $fav_stmt->close();

        $recipes[] = [
            'id' => $row['id'],
            'title' => $row['title'],
            'image' => $row['image'] ?: 'Images/food-placeholder.jpg',
            'description' => $row['description'],
            'cuisine' => $row['cuisine_name'],
            'cuisine_id' => $row['cuisine_id'],
            'type' => $row['dish_type_name'],
            'dish_type_id' => $row['dish_type_id'],
            'cooking_time' => $row['cooking_time'],
            'user_id' => $user_id,
            'is_favorite' => $is_favorite,
            'source' => 'own_recipe'
        ];
    }

    echo json_encode($recipes);

} catch (Exception $e) {
    error_log("Get own recipes error: " . $e->getMessage());
    echo json_encode(['error' => 'Failed to fetch recipes: ' . $e->getMessage()]);
}

$conn->close();
?>
