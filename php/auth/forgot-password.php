<?php
session_start();
include '../config/database.php';

header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(['success' => false, 'message' => 'Invalid request method']);
    exit;
}

$username  = trim($_POST['username'] ?? '');
$new_pass  = trim($_POST['new_password'] ?? '');
$confirm   = trim($_POST['confirm_new_password'] ?? '');

if (!$username || !$new_pass || !$confirm) {
    echo json_encode(['success' => false, 'message' => 'All fields are required!']);
    exit;
}

if (strlen($new_pass) < 8) {
    echo json_encode(['success' => false, 'message' => 'New password must be at least 8 characters!']);
    exit;
}

if ($new_pass !== $confirm) {
    echo json_encode(['success' => false, 'message' => 'New passwords do not match!']);
    exit;
}

try {
    $stmt = $conn->prepare("SELECT id FROM users WHERE username = ? OR email = ?");
    $stmt->bind_param("ss", $username, $username);
    $stmt->execute();
    $result = $stmt->get_result();

    if ($result->num_rows !== 1) {
        echo json_encode(['success' => false, 'message' => 'User not found!']);
        exit;
    }

    $user = $result->fetch_assoc();

    $hashed = password_hash($new_pass, PASSWORD_DEFAULT);

    $update = $conn->prepare("UPDATE users SET password = ? WHERE id = ?");
    $update->bind_param("si", $hashed, $user['id']);

    if ($update->execute()) {
        echo json_encode(['success' => true, 'message' => 'Password reset successfully!']);
    } else {
        echo json_encode(['success' => false, 'message' => 'Password update failed!']);
    }

} catch (Exception $e) {
    error_log("Reset error: " . $e->getMessage());
    echo json_encode(['success' => false, 'message' => 'Server error. Try again later.']);
}
