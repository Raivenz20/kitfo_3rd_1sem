<?php
session_start();
include '../config/database.php';

header('Content-Type: application/json');

if (!isset($_SESSION['user_id'])) {
    echo json_encode(['success' => false, 'message' => 'Not logged in']);
    exit;
}

$user_id = $_SESSION['user_id'];
$user_type = $_SESSION['user_status'];

$response = ['success' => false, 'message' => ''];

try {
    $title = $_POST['title'] ?? '';
    $description = $_POST['description'] ?? '';
    $cuisine = $_POST['cuisine_id'] ?? '';
    $type = $_POST['dish_type_id'] ?? '';
    $cookingTime = $_POST['cooking_time'] ?? '';

    if (empty($title)) throw new Exception("Please enter a recipe title");
    if (empty($description)) throw new Exception("Please enter a recipe description");
    if (empty($cuisine)) throw new Exception("Please select a cuisine");
    if (empty($type)) throw new Exception("Please select a dish type");
    if (empty($cookingTime) || $cookingTime <= 0) throw new Exception("Please enter a valid cooking time");
    
    $image_path = '';
    if (isset($_FILES['recipeImage']) && $_FILES['recipeImage']['error'] === UPLOAD_ERR_OK) {
        $image_path = handleImageUpload($_FILES['recipeImage'], $user_type);
    } else {
        throw new Exception("Please upload a recipe image");
    }
    
    $video_path = '';
    if (isset($_FILES['recipeVideo']) && $_FILES['recipeVideo']['error'] === UPLOAD_ERR_OK) {
        $video_path = handleVideoUpload($_FILES['recipeVideo'], $user_type);
    }
    
    if ($user_type === 'admin') {
        $sql = "INSERT INTO foods (title, image, video, description, cuisine_id, dish_type_id, cooking_time, added_by) 
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)";
        $stmt = $conn->prepare($sql);
        $stmt->bind_param("ssssiiii", 
            $title,
            $image_path,
            $video_path,
            $description,
            $cuisine,
            $type,
            $cookingTime,
            $user_id
        );
    } else {
        $sql = "INSERT INTO own_recipes (title, image, video, description, cuisine_id, dish_type_id, cooking_time, user_id) 
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)";
        $stmt = $conn->prepare($sql);
        $stmt->bind_param("ssssiiii", 
            $title,
            $image_path,
            $video_path,
            $description,
            $cuisine,
            $type,
            $cookingTime,
            $user_id
        );
    }
    
    if ($stmt->execute()) {
        $recipe_id = $stmt->insert_id;
        $source_table = $user_type === 'admin' ? 'foods' : 'own_recipes';
        
        if (!empty($_POST['utensils'])) {
            $utensil_sql = "INSERT INTO recipe_utensils (recipe_id, utensil_name, source_table) VALUES (?, ?, ?)";
            $utensil_stmt = $conn->prepare($utensil_sql);
            
            foreach ($_POST['utensils'] as $utensil) {
                if (!empty(trim($utensil))) {
                    $utensil_stmt->bind_param("iss", $recipe_id, $utensil, $source_table);
                    $utensil_stmt->execute();
                }
            }
            $utensil_stmt->close();
        }

        if (!empty($_POST['ingredients'])) {
            $ingredient_sql = "INSERT INTO recipe_ingredients (recipe_id, ingredient_name, source_table) VALUES (?, ?, ?)";
            $ingredient_stmt = $conn->prepare($ingredient_sql);
            
            foreach ($_POST['ingredients'] as $ingredient) {
                if (!empty(trim($ingredient))) {
                    $ingredient_stmt->bind_param("iss", $recipe_id, $ingredient, $source_table);
                    $ingredient_stmt->execute();
                }
            }
            $ingredient_stmt->close();
        }
        
        if (!empty($_POST['steps'])) {
            $step_sql = "INSERT INTO recipe_steps (recipe_id, step_description, step_order, source_table) VALUES (?, ?, ?, ?)";
            $step_stmt = $conn->prepare($step_sql);
            
            foreach ($_POST['steps'] as $index => $step) {
                if (!empty(trim($step))) {
                    $step_order = $index + 1;
                    $step_stmt->bind_param("isis", $recipe_id, $step, $step_order, $source_table);
                    $step_stmt->execute();
                }
            }
            $step_stmt->close();
        }
        
        $response['success'] = true;
        $response['message'] = $user_type === 'admin' ? 'Recipe added to library successfully!' : 'Your recipe has been added successfully!';
        
    } else {
        throw new Exception("Failed to add recipe: " . $stmt->error);
    }
    
    $stmt->close();
    
} catch (Exception $e) {
    $response['message'] = $e->getMessage();
}

echo json_encode($response);

function handleImageUpload($file, $user_type) {
    $upload_dir = $user_type === 'admin' ? '../../uploads/recipes/foods/' : '../../uploads/recipes/own_recipes/';
    
    if (!file_exists($upload_dir)) {
        mkdir($upload_dir, 0777, true);
    }
    
    $allowed_types = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif'];
    $file_type = mime_content_type($file['tmp_name']);
    
    if (!in_array($file_type, $allowed_types)) {
        throw new Exception("Invalid file type. Please upload JPEG, PNG, or GIF images only.");
    }
    
    if ($file['size'] > 5 * 1024 * 1024) {
        throw new Exception("Image size must be less than 5MB.");
    }
    
    $file_extension = pathinfo($file['name'], PATHINFO_EXTENSION);
    $filename = uniqid() . '_' . time() . '.' . $file_extension;
    $file_path = $upload_dir . $filename;
    
    error_log("Attempting to save image to: " . $file_path);
    error_log("Upload directory exists: " . (file_exists($upload_dir) ? 'Yes' : 'No'));
    
    if (!move_uploaded_file($file['tmp_name'], $file_path)) {
        throw new Exception("Failed to upload image. Please try again.");
    }
    
    return 'uploads/recipes/' . ($user_type === 'admin' ? 'foods/' : 'own_recipes/') . $filename;
}

function handleVideoUpload($file, $user_type) {
    $upload_dir = $user_type === 'admin' ? '../../uploads/videos/foods/' : '../../uploads/videos/own_recipes/';
    
    if (!file_exists($upload_dir)) {
        mkdir($upload_dir, 0777, true);
    }
    
    $allowed_types = ['video/mp4', 'video/mkv', 'video/avi', 'video/mov', 'video/wmv'];
    $file_type = mime_content_type($file['tmp_name']);
    
    if (!in_array($file_type, $allowed_types)) {
        throw new Exception("Invalid file type. Please upload MP4, MKV, AVI, MOV, or WMV videos only.");
    }
    
    if ($file['size'] > 100 * 1024 * 1024) { // 100MB limit
        throw new Exception("Video size must be less than 100MB.");
    }
    
    $file_extension = pathinfo($file['name'], PATHINFO_EXTENSION);
    $filename = uniqid() . '_' . time() . '.' . $file_extension;
    $file_path = $upload_dir . $filename;
    
    error_log("Attempting to save video to: " . $file_path);
    error_log("Upload directory exists: " . (file_exists($upload_dir) ? 'Yes' : 'No'));
    
    if (!move_uploaded_file($file['tmp_name'], $file_path)) {
        throw new Exception("Failed to upload video. Please try again.");
    }
    
    return 'uploads/videos/' . ($user_type === 'admin' ? 'foods/' : 'own_recipes/') . $filename;
}
?>