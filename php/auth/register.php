<?php
session_start();
include '../config/database.php';

header('Content-Type: application/json');

error_reporting(E_ALL);
ini_set('display_errors', 0);

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $username = trim($_POST['username'] ?? '');
    $email = trim($_POST['email'] ?? '');
    $nickname = trim($_POST['nickname'] ?? '');
    $gender = $_POST['gender'] ?? '';
    $specified_gender = isset($_POST['specified_gender']) ? trim($_POST['specified_gender']) : null;
    $password = $_POST['password'] ?? '';
    
    error_log("Registration attempt - Username: $username, Email: $email");
    
    if (empty($username) || empty($email) || empty($nickname) || empty($gender) || empty($password)) {
        echo json_encode(['success' => false, 'message' => 'All fields are required!']);
        exit;
    }
    
    if (strlen($password) < 8) {
        echo json_encode(['success' => false, 'message' => 'Password must be at least 8 characters long!']);
        exit;
    }
    
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        echo json_encode(['success' => false, 'message' => 'Invalid email format!']);
        exit;
    }
    
    if (strlen($username) < 3) {
        echo json_encode(['success' => false, 'message' => 'Username must be at least 3 characters long!']);
        exit;
    }
    
    if (!preg_match('/^[a-zA-Z0-9_]+$/', $username)) {
        echo json_encode(['success' => false, 'message' => 'Username can only contain letters, numbers, and underscores!']);
        exit;
    }
    
    if ($gender === 'Other' && empty($specified_gender)) {
        echo json_encode(['success' => false, 'message' => 'Please specify your gender!']);
        exit;
    }
    
    try {
        $check_stmt = $conn->prepare("SELECT id FROM users WHERE username = ? OR email = ?");
        if (!$check_stmt) {
            throw new Exception("Prepare failed: " . $conn->error);
        }
        
        $check_stmt->bind_param("ss", $username, $email);
        
        if (!$check_stmt->execute()) {
            throw new Exception("Execute failed: " . $check_stmt->error);
        }
        
        $check_result = $check_stmt->get_result();
        
        if ($check_result->num_rows > 0) {
            echo json_encode(['success' => false, 'message' => 'Username or email already exists!']);
            $check_stmt->close();
            exit;
        }
        $check_stmt->close();
        
        $hashed_password = password_hash($password, PASSWORD_DEFAULT);
        
        $final_gender = ($gender === 'Other' && $specified_gender) ? $specified_gender : $gender;
        
        $insert_stmt = $conn->prepare("INSERT INTO users (username, email, nickname, gender, specified_gender, password, status) VALUES (?, ?, ?, ?, ?, ?, 'user')");
        if (!$insert_stmt) {
            throw new Exception("Prepare failed: " . $conn->error);
        }
        
        $insert_stmt->bind_param("ssssss", $username, $email, $nickname, $gender, $specified_gender, $hashed_password);
        
        if ($insert_stmt->execute()) {
            $user_id = $insert_stmt->insert_id;
            error_log("New user registered: " . $username . " with ID: " . $user_id);
            echo json_encode(['success' => true, 'message' => 'Registration successful! You can now login.']);
        } else {
            throw new Exception("Insert failed: " . $insert_stmt->error);
        }
        
        $insert_stmt->close();
        
    } catch (Exception $e) {
        error_log("Registration error: " . $e->getMessage());
        echo json_encode(['success' => false, 'message' => 'Registration failed. Please try again.']);
    }
} else {
    echo json_encode(['success' => false, 'message' => 'Invalid request method']);
}

$conn->close();
?>