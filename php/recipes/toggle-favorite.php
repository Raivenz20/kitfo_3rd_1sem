<?php
include '../config/database.php';
session_start();

header('Content-Type: application/json');

error_reporting(E_ALL);
ini_set('display_errors', 0);

error_log("=== TOGGLE FAVORITE REQUEST ===");
error_log("POST data: " . print_r($_POST, true));
error_log("SESSION data: " . print_r($_SESSION, true));

if (!isset($_SESSION['user_id'])) {
    error_log("User not logged in");
    echo json_encode(['success' => false, 'message' => 'Not logged in. Please login again.']);
    exit;
}

$user_id = $_SESSION['user_id'];
error_log("User ID: " . $user_id);

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $food_id = isset($_POST['food_id']) ? intval($_POST['food_id']) : null;
    $own_recipe_id = isset($_POST['own_recipe_id']) ? intval($_POST['own_recipe_id']) : null;
    $action = $_POST['action'] ?? '';
    
    error_log("Action: " . $action . ", Food ID: " . $food_id . ", Own Recipe ID: " . $own_recipe_id);
    
    if (!$action) {
        error_log("No action provided");
        echo json_encode(['success' => false, 'message' => 'Action is required']);
        exit;
    }
    
    if ((!$food_id && !$own_recipe_id)) {
        error_log("No food_id or own_recipe_id provided");
        echo json_encode(['success' => false, 'message' => 'Either food_id or own_recipe_id is required']);
        exit;
    }
    
    try {
        if ($action === 'add') {
            $check_sql = "SELECT id FROM favorites WHERE user_id = ? AND ";
            if ($food_id) {
                $check_sql .= "food_id = ?";
                $param = $food_id;
            } else {
                $check_sql .= "own_recipe_id = ?";
                $param = $own_recipe_id;
            }
            
            error_log("Check SQL: " . $check_sql);
            
            $check_stmt = $conn->prepare($check_sql);
            $check_stmt->bind_param("ii", $user_id, $param);
            $check_stmt->execute();
            $check_result = $check_stmt->get_result();
            
            if ($check_result->num_rows === 0) {
                $insert_sql = "INSERT INTO favorites (user_id, food_id, own_recipe_id) VALUES (?, ?, ?)";
                error_log("Insert SQL: " . $insert_sql);
                
                $insert_stmt = $conn->prepare($insert_sql);
                $insert_stmt->bind_param("iii", $user_id, $food_id, $own_recipe_id);
                
                if ($insert_stmt->execute()) {
                    error_log("Favorite added successfully");
                    echo json_encode(['success' => true, 'message' => 'Added to favorites']);
                } else {
                    error_log("Insert failed: " . $insert_stmt->error);
                    echo json_encode(['success' => false, 'message' => 'Failed to add favorite: ' . $insert_stmt->error]);
                }
                $insert_stmt->close();
            } else {
                error_log("Already in favorites");
                echo json_encode(['success' => false, 'message' => 'Already in favorites']);
            }
            $check_stmt->close();
            
        } elseif ($action === 'remove') {
            $delete_sql = "DELETE FROM favorites WHERE user_id = ? AND ";
            if ($food_id) {
                $delete_sql .= "food_id = ?";
                $param = $food_id;
            } else {
                $delete_sql .= "own_recipe_id = ?";
                $param = $own_recipe_id;
            }
            
            error_log("Delete SQL: " . $delete_sql);
            
            $delete_stmt = $conn->prepare($delete_sql);
            $delete_stmt->bind_param("ii", $user_id, $param);
            
            if ($delete_stmt->execute()) {
                error_log("Favorite removed successfully");
                echo json_encode(['success' => true, 'message' => 'Removed from favorites']);
            } else {
                error_log("Delete failed: " . $delete_stmt->error);
                echo json_encode(['success' => false, 'message' => 'Failed to remove favorite: ' . $delete_stmt->error]);
            }
            $delete_stmt->close();
        } else {
            error_log("Invalid action: " . $action);
            echo json_encode(['success' => false, 'message' => 'Invalid action']);
        }
        
    } catch (Exception $e) {
        error_log("Exception: " . $e->getMessage());
        echo json_encode(['success' => false, 'message' => 'Database error: ' . $e->getMessage()]);
    }
} else {
    error_log("Invalid request method: " . $_SERVER['REQUEST_METHOD']);
    echo json_encode(['success' => false, 'message' => 'Invalid request method']);
}

$conn->close();
?>