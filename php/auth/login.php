<?php
session_start();
include '../config/database.php';

header('Content-Type: application/json');

error_reporting(E_ALL);
ini_set('display_errors', 0);

error_log("Login attempt - POST data: " . print_r($_POST, true));

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $username = trim($_POST['username'] ?? '');
    $password = $_POST['password'] ?? '';
    
    if (empty($username) || empty($password)) {
        error_log("Login failed: Empty username or password");
        echo json_encode(['success' => false, 'message' => 'Username/email and password are required!']);
        exit;
    }
    
    try {
        $stmt = $conn->prepare("SELECT id, username, email, password, nickname, status, theme, profile_picture FROM users WHERE username = ? OR email = ?");
        if (!$stmt) {
            throw new Exception("Prepare failed: " . $conn->error);
        }
        
        $stmt->bind_param("ss", $username, $username);
        
        if (!$stmt->execute()) {
            throw new Exception("Execute failed: " . $stmt->error);
        }
        
        $result = $stmt->get_result();
        
        if ($result->num_rows === 1) {
            $user = $result->fetch_assoc();
            error_log("User found: " . $user['username'] . ", ID: " . $user['id']);
            
            if (password_verify($password, $user['password'])) {
                session_regenerate_id(true);
                
                $_SESSION['user_id'] = $user['id'];
                $_SESSION['username'] = $user['username'];
                $_SESSION['nickname'] = $user['nickname'];
                $_SESSION['status'] = $user['status'];
                $_SESSION['theme'] = $user['theme'];
                $_SESSION['profile_picture'] = $user['profile_picture'];
                $_SESSION['last_login'] = time();
                
                error_log("Login successful for user: " . $user['username']);
                
                echo json_encode([
                    'success' => true, 
                    'message' => 'Login successful! Redirecting...'
                ]);
            } else {
                error_log("Login failed: Invalid password for user: " . $user['username']);
                echo json_encode(['success' => false, 'message' => 'Invalid password!']);
            }
        } else {
            error_log("Login failed: User not found - " . $username);
            echo json_encode(['success' => false, 'message' => 'User not found!']);
        }
        
        $stmt->close();
        
    } catch (Exception $e) {
        error_log("Login error: " . $e->getMessage());
        echo json_encode(['success' => false, 'message' => 'System error. Please try again later.']);
    }
} else {
    echo json_encode(['success' => false, 'message' => 'Invalid request method']);
}

$conn->close();
?>