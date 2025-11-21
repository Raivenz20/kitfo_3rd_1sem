<?php
session_start();
include '../config/database.php';

header('Content-Type: application/json');

if (!isset($_SESSION['user_id'])) {
    echo json_encode(['success' => false, 'message' => 'Not logged in']);
    exit;
}

$user_id = $_SESSION['user_id'];

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $recipe_id = $_POST['id'] ?? '';
    $source = $_POST['source'] ?? '';

    if (empty($recipe_id) || empty($source)) {
        echo json_encode(['success' => false, 'message' => 'Missing parameters']);
        exit;
    }

    try {
        if ($source === 'food') {
            $check_sql = "SELECT added_by FROM foods WHERE id = ?";
            $check_stmt = $conn->prepare($check_sql);
            $check_stmt->bind_param("i", $recipe_id);
            $check_stmt->execute();
            $check_result = $check_stmt->get_result();
            
            if ($check_result->num_rows === 0) {
                echo json_encode(['success' => false, 'message' => 'Recipe not found']);
                exit;
            }
            
            $food = $check_result->fetch_assoc();
            $is_admin = $_SESSION['user_status'] === 'admin';
            $is_owner = $food['added_by'] == $user_id;
            
            if (!$is_admin && !$is_owner) {
                echo json_encode(['success' => false, 'message' => 'You do not have permission to delete this recipe']);
                exit;
            }
            
            $conn->begin_transaction();
            
            $delete_fav_sql = "DELETE FROM favorites WHERE food_id = ?";
            $delete_fav_stmt = $conn->prepare($delete_fav_sql);
            $delete_fav_stmt->bind_param("i", $recipe_id);
            $delete_fav_stmt->execute();
            
            $delete_utensils_sql = "DELETE FROM utensils WHERE recipe_id = ? AND recipe_type = 'food'";
            $delete_utensils_stmt = $conn->prepare($delete_utensils_sql);
            $delete_utensils_stmt->bind_param("i", $recipe_id);
            $delete_utensils_stmt->execute();
            
            $delete_steps_sql = "DELETE FROM steps WHERE recipe_id = ? AND recipe_type = 'food'";
            $delete_steps_stmt = $conn->prepare($delete_steps_sql);
            $delete_steps_stmt->bind_param("i", $recipe_id);
            $delete_steps_stmt->execute();
            
            $delete_sql = "DELETE FROM foods WHERE id = ?";
            $delete_stmt = $conn->prepare($delete_sql);
            $delete_stmt->bind_param("i", $recipe_id);
            
        } else if ($source === 'own_recipe') {
            $check_sql = "SELECT user_id FROM own_recipes WHERE id = ? AND user_id = ?";
            $check_stmt = $conn->prepare($check_sql);
            $check_stmt->bind_param("ii", $recipe_id, $user_id);
            $check_stmt->execute();
            $check_result = $check_stmt->get_result();
            
            if ($check_result->num_rows === 0) {
                echo json_encode(['success' => false, 'message' => 'Recipe not found or you do not have permission']);
                exit;
            }
            
            $conn->begin_transaction();
            
            $delete_fav_sql = "DELETE FROM favorites WHERE own_recipe_id = ?";
            $delete_fav_stmt = $conn->prepare($delete_fav_sql);
            $delete_fav_stmt->bind_param("i", $recipe_id);
            $delete_fav_stmt->execute();
            
            $delete_utensils_sql = "DELETE FROM utensils WHERE recipe_id = ? AND recipe_type = 'own_recipe'";
            $delete_utensils_stmt = $conn->prepare($delete_utensils_sql);
            $delete_utensils_stmt->bind_param("i", $recipe_id);
            $delete_utensils_stmt->execute();
            
            $delete_steps_sql = "DELETE FROM steps WHERE recipe_id = ? AND recipe_type = 'own_recipe'";
            $delete_steps_stmt = $conn->prepare($delete_steps_sql);
            $delete_steps_stmt->bind_param("i", $recipe_id);
            $delete_steps_stmt->execute();
            
            $delete_sql = "DELETE FROM own_recipes WHERE id = ? AND user_id = ?";
            $delete_stmt = $conn->prepare($delete_sql);
            $delete_stmt->bind_param("ii", $recipe_id, $user_id);
        } else {
            echo json_encode(['success' => false, 'message' => 'Invalid source']);
            exit;
        }
        
        if ($delete_stmt->execute()) {
            $conn->commit();
            echo json_encode(['success' => true, 'message' => 'Recipe deleted successfully!']);
        } else {
            $conn->rollback();
            throw new Exception("Failed to delete recipe: " . $delete_stmt->error);
        }
        
        $check_stmt->close();
        $delete_fav_stmt->close();
        $delete_utensils_stmt->close();
        $delete_steps_stmt->close();
        $delete_stmt->close();
        
    } catch (Exception $e) {
        $conn->rollback();
        error_log("Delete recipe error: " . $e->getMessage());
        echo json_encode(['success' => false, 'message' => 'Failed to delete recipe. Please try again.']);
    }
} else {
    echo json_encode(['success' => false, 'message' => 'Invalid request method']);
}

$conn->close();
?>
