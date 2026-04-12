<?php
// Custom function for PHP 7.x
if (!function_exists('str_ends_with')) {
    function str_ends_with($haystack, $needle) {
        return substr($haystack, -strlen($needle)) === $needle;
    }
}

header('Content-Type: application/json');
require_once '../config/database.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(['success' => false, 'message' => 'Invalid request']);
    exit();
}

$username = $_POST['username'] ?? '';
$id_number = $_POST['id_number'] ?? '';
$company_name = $_POST['company_name'] ?? '';
$email = $_POST['email'] ?? '';
$password = $_POST['password'] ?? '';
$role = $_POST['role'] ?? '';

if (empty($username) || empty($email) || empty($password) || empty($role)) {
    echo json_encode(['success' => false, 'message' => 'All fields required']);
    exit();
}

if (strlen($password) < 6) {
    echo json_encode(['success' => false, 'message' => 'Password must be 6+ characters']);
    exit();
}

if ($role === 'student') {
    if (!str_ends_with($email, '@rguktrkv.ac.in')) {
        echo json_encode(['success' => false, 'message' => 'Use @rguktrkv.ac.in email']);
        exit();
    }
    
    if (empty($id_number)) {
        echo json_encode(['success' => false, 'message' => 'ID Number required']);
        exit();
    }
    
    $emailPrefix = explode('@', $email)[0];
    if ($id_number !== $emailPrefix) {
        echo json_encode(['success' => false, 'message' => 'ID Number must match email username']);
        exit();
    }
}

if ($role === 'recruiter' && empty($company_name)) {
    echo json_encode(['success' => false, 'message' => 'Company name required']);
    exit();
}

$check = mysqli_query($conn, "SELECT user_id FROM users WHERE email = '$email'");
if (mysqli_num_rows($check) > 0) {
    echo json_encode(['success' => false, 'message' => 'Email already exists']);
    exit();
}

$hashed = password_hash($password, PASSWORD_DEFAULT);

$sql = "INSERT INTO users (username, email, password, role) VALUES ('$username', '$email', '$hashed', '$role')";
if (mysqli_query($conn, $sql)) {
    $user_id = mysqli_insert_id($conn);
    
    if ($role === 'student') {
        mysqli_query($conn, "INSERT INTO student_profiles (user_id, full_name, roll_number) VALUES ($user_id, '$username', '$id_number')");
    } else {
        mysqli_query($conn, "INSERT INTO company_profiles (user_id, company_name, recruiter_name) VALUES ($user_id, '$company_name', '$username')");
    }
    
    echo json_encode(['success' => true, 'message' => 'Registration successful']);
} else {
    echo json_encode(['success' => false, 'message' => 'Registration failed: ' . mysqli_error($conn)]);
}

mysqli_close($conn);
?>
