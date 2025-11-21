<?php
session_start();
include '../config/database.php';

header('Content-Type: application/json');

if (isset($_SESSION['user_id'])) {
    $user_id = $_SESSION['user_id'];
    
    try {
        $stmt = $conn->prepare("SELECT id, username, email, nickname, status, theme, profile_picture FROM users WHERE id = ?");
        $stmt->bind_param("i", $user_id);
        $stmt->execute();
        $result = $stmt->get_result();
        
        if ($result->num_rows === 1) {
            $user = $result->fetch_assoc();
            $_SESSION['user_status'] = $user['status'];
            echo json_encode([
                'success' => true,
                'user' => $user
            ]);
        } else {
            session_destroy();
            echo json_encode(['success' => false, 'message' => 'User not found']);
        }
        
        $stmt->close();
    } catch (Exception $e) {
        error_log("Session check error: " . $e->getMessage());
        echo json_encode(['success' => false, 'message' => 'Database error']);
    }
} else {
    echo json_encode(['success' => false, 'message' => 'Not logged in']);
}

$conn->close();
?>