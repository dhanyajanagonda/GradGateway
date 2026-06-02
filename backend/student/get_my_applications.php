<?php
require_once '../includes/cors.php';
session_start();
header('Content-Type: application/json');
require_once '../config/database.php';

if (!isset($_SESSION['user_id']) || $_SESSION['role'] !== 'student') {
    echo json_encode([]);
    exit();
}

$user_id = $_SESSION['user_id'];

// Get student profile id
$profile = mysqli_query($conn, "SELECT profile_id FROM student_profiles WHERE user_id = $user_id");
if (!$profile || mysqli_num_rows($profile) == 0) {
    echo json_encode([]);
    exit();
}
$profile_data = mysqli_fetch_assoc($profile);
$student_id = $profile_data['profile_id'];

// Get all applications for this student with job details
$sql = "SELECT a.*, j.title as job_title, j.company as company_name 
        FROM applications a
        JOIN jobs j ON a.job_id = j.id
        WHERE a.student_id = $student_id
        ORDER BY a.applied_date DESC";

$result = mysqli_query($conn, $sql);

$applications = [];
while ($row = mysqli_fetch_assoc($result)) {
    $applications[] = $row;
}

echo json_encode($applications);
mysqli_close($conn);
?>
