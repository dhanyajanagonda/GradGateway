<?php
require_once '../includes/cors.php';
session_start();
header('Content-Type: application/json');
require_once '../config/database.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(['success' => false, 'message' => 'Invalid request']);
    exit();
}

$id_number = $_POST['id_number'] ?? '';
$email = $_POST['email'] ?? '';
$password = $_POST['password'] ?? '';
$role = $_POST['role'] ?? '';

// Student validation - check ID number matches email prefix
if ($role === 'student') {
    if (empty($id_number)) {
        echo json_encode(['success' => false, 'message' => 'ID Number required']);
        exit();
    }
    
    $emailPrefix = explode('@', $email)[0];
    if ($id_number !== $emailPrefix) {
        echo json_encode(['success' => false, 'message' => 'ID Number must match email username']);
        exit();
    }
    
    // Try to find student by ID number first
    $sql = "SELECT u.* FROM users u 
            JOIN student_profiles sp ON u.user_id = sp.user_id 
            WHERE sp.roll_number = '$id_number' AND u.role = 'student'";
    $result = mysqli_query($conn, $sql);
    
    if (mysqli_num_rows($result) == 1) {
        $user = mysqli_fetch_assoc($result);
        if (password_verify($password, $user['password'])) {
            $_SESSION['user_id'] = $user['user_id'];
            $_SESSION['username'] = $user['username'];
            $_SESSION['role'] = $user['role'];
            echo json_encode(['success' => true, 'user_id' => $user['user_id'], 'username' => $user['username'], 'role' => $user['role']]);
            exit();
        } else {
            echo json_encode(['success' => false, 'message' => 'Invalid password']);
            exit();
        }
    }
}

$sql = "SELECT * FROM users WHERE email = '$email' AND role = '$role'";
$result = mysqli_query($conn, $sql);

if (mysqli_num_rows($result) == 1) {
    $user = mysqli_fetch_assoc($result);
    if (password_verify($password, $user['password'])) {
        $_SESSION['user_id'] = $user['user_id'];
        $_SESSION['username'] = $user['username'];
        $_SESSION['role'] = $user['role'];
        echo json_encode(['success' => true, 'user_id' => $user['user_id'], 'username' => $user['username'], 'role' => $user['role']]);
    } else {
        echo json_encode(['success' => false, 'message' => 'Invalid password']);
    }
} else {
    echo json_encode(['success' => false, 'message' => 'User not found']);
}

mysqli_close($conn);
?>
