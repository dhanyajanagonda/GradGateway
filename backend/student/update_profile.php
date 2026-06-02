<?php
require_once '../includes/cors.php';
session_start();
header('Content-Type: application/json');
require_once '../config/database.php';

if (!isset($_SESSION['user_id']) || $_SESSION['role'] !== 'student') {
    echo json_encode(['success' => false, 'message' => 'Unauthorized']);
    exit();
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(['success' => false, 'message' => 'Invalid request']);
    exit();
}

$user_id = $_SESSION['user_id'];

$full_name = $_POST['full_name'] ?? '';
$roll_number = $_POST['roll_number'] ?? '';
$branch = $_POST['branch'] ?? '';
$grad_year = $_POST['graduation_year'] ?? '';
$phone = $_POST['phone'] ?? '';
$skills = $_POST['skills'] ?? '';

if (empty($full_name) || empty($roll_number) || empty($branch) || empty($grad_year) || empty($phone)) {
    echo json_encode(['success' => false, 'message' => 'All fields required']);
    exit();
}

$sql = "UPDATE student_profiles SET 
        full_name = '$full_name',
        roll_number = '$roll_number',
        branch = '$branch',
        graduation_year = '$grad_year',
        phone = '$phone',
        skills = '$skills',
        profile_completed = TRUE
        WHERE user_id = $user_id";

if (mysqli_query($conn, $sql)) {
    echo json_encode(['success' => true, 'message' => 'Profile updated']);
} else {
    echo json_encode(['success' => false, 'message' => mysqli_error($conn)]);
}

mysqli_close($conn);
?>
