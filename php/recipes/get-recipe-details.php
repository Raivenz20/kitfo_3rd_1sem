<?php
session_start();
include '../config/database.php';

header('Content-Type: application/json');

if (!isset($_SESSION['user_id'])) {
    echo json_encode(['error' => 'Not logged in']);
    exit;
}

$id = $_GET['id'] ?? '';
$source = $_GET['source'] ?? '';

if (empty($id) || empty($source)) {
    echo json_encode(['error' => 'Missing parameters: id and source are required']);
    exit;
}

try {
    $source_table = ($source === 'food') ? 'foods' : 'own_recipes';
    
    if ($source === 'food') {
        $sql = "SELECT f.*, c.name as cuisine, c.id as cuisine_id, 
                       dt.name as type, dt.id as dish_type_id,
                       u.nickname as added_by
                FROM foods f 
                LEFT JOIN cuisines c ON f.cuisine_id = c.id 
                LEFT JOIN dish_types dt ON f.dish_type_id = dt.id
                LEFT JOIN users u ON f.added_by = u.id
                WHERE f.id = ?";
        $stmt = $conn->prepare($sql);
        $stmt->bind_param("i", $id);
    } else if ($source === 'own_recipe') {
        $sql = "SELECT r.*, c.name as cuisine, c.id as cuisine_id, 
                       dt.name as type, dt.id as dish_type_id
                FROM own_recipes r 
                LEFT JOIN cuisines c ON r.cuisine_id = c.id 
                LEFT JOIN dish_types dt ON r.dish_type_id = dt.id
                WHERE r.id = ?";
        
        $stmt = $conn->prepare($sql);
        $stmt->bind_param("i", $id);
    } else {
        echo json_encode(['error' => 'Invalid source. Must be "food" or "own_recipe"']);
        exit;
    }
    
    $stmt->execute();
    $result = $stmt->get_result();
    
    if ($result->num_rows === 0) {
        echo json_encode(['error' => 'Recipe not found']);
        exit;
    }
    
    $recipe = $result->fetch_assoc();
    
    $utensils = [];
    $ingredients = [];
    $steps = [];
    
    try {
        $utensils_sql = "SELECT utensil_name FROM recipe_utensils WHERE recipe_id = ? AND source_table = ?";
        $utensils_stmt = $conn->prepare($utensils_sql);
        $utensils_stmt->bind_param("is", $id, $source_table);
        $utensils_stmt->execute();
        $utensils_result = $utensils_stmt->get_result();
        
        while ($row = $utensils_result->fetch_assoc()) {
            $utensils[] = $row['utensil_name'];
        }
        $utensils_stmt->close();
    } catch (Exception $e) {
        error_log("Error fetching utensils for recipe $id: " . $e->getMessage());
    }

    try {
        $ingredients_sql = "SELECT ingredient_name FROM recipe_ingredients WHERE recipe_id = ? AND source_table = ?";
        $ingredients_stmt = $conn->prepare($ingredients_sql);
        $ingredients_stmt->bind_param("is", $id, $source_table);
        $ingredients_stmt->execute();
        $ingredients_result = $ingredients_stmt->get_result();

        while ($ingredient_row = $ingredients_result->fetch_assoc()) {
            $ingredients[] = $ingredient_row['ingredient_name'];
        }
        $ingredients_stmt->close();
    } catch (Exception $e) {
        error_log("Error fetching ingredients for recipe $id: " . $e->getMessage());
    }
    
    try {
        $steps_sql = "SELECT step_description FROM recipe_steps WHERE recipe_id = ? AND source_table = ? ORDER BY step_order";
        $steps_stmt = $conn->prepare($steps_sql);
        $steps_stmt->bind_param("is", $id, $source_table);
        $steps_stmt->execute();
        $steps_result = $steps_stmt->get_result();
        
        while ($row = $steps_result->fetch_assoc()) {
            $steps[] = $row['step_description'];
        }
        $steps_stmt->close();
    } catch (Exception $e) {
        error_log("Error fetching steps for recipe $id: " . $e->getMessage());
    }
    
    $recipe['utensils'] = $utensils;
    $recipe['ingredients'] = $ingredients;
    $recipe['steps'] = $steps;
    
    echo json_encode($recipe);
    
} catch (Exception $e) {
    error_log("Get recipe details error: " . $e->getMessage());
    echo json_encode(['error' => 'Failed to fetch recipe details: ' . $e->getMessage()]);
}

$conn->close();
?>
