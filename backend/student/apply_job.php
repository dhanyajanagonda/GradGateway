<?php
require_once '../includes/cors.php';
session_start();
header('Content-Type: application/json');
require_once '../config/database.php';

if (!isset($_SESSION['user_id']) || $_SESSION['role'] !== 'student') {
    echo json_encode(['success' => false, 'message' => 'Login required']);
    exit();
}

$user_id = $_SESSION['user_id'];

// Get student profile
$profile = mysqli_query($conn, "SELECT profile_id FROM student_profiles WHERE user_id = $user_id");
$profile_data = mysqli_fetch_assoc($profile);
$student_id = $profile_data['profile_id'];

$job_id = $_POST['job_id'] ?? '';
$full_name = $_POST['full_name'] ?? '';
$email = $_POST['email'] ?? '';
$phone = $_POST['phone'] ?? '';
$grad_year = $_POST['grad_year'] ?? '';

if (empty($job_id) || empty($full_name) || empty($email) || empty($phone) || empty($grad_year)) {
    echo json_encode(['success' => false, 'message' => 'All fields required']);
    exit();
}

// CHECK FOR DUPLICATE APPLICATION
$check_sql = "SELECT application_id FROM applications WHERE job_id = '$job_id' AND student_id = '$student_id'";
$check_result = mysqli_query($conn, $check_sql);
if (mysqli_num_rows($check_result) > 0) {
    echo json_encode(['success' => false, 'message' => 'You have already applied for this job']);
    exit();
}

$resume_path = '';
if (isset($_FILES['resume']) && $_FILES['resume']['error'] == 0) {
    $upload_dir = '../uploads/resumes/';
    if (!file_exists($upload_dir)) {
        mkdir($upload_dir, 0777, true);
    }
    
    $ext = pathinfo($_FILES['resume']['name'], PATHINFO_EXTENSION);
    $filename = time() . '_' . uniqid() . '.' . $ext;
    move_uploaded_file($_FILES['resume']['tmp_name'], $upload_dir . $filename);
    $resume_path = $filename;
}

$sql = "INSERT INTO applications (job_id, student_id, full_name, email, phone, graduation_year, resume_path, status) 
        VALUES ('$job_id', '$student_id', '$full_name', '$email', '$phone', '$grad_year', '$resume_path', 'Pending')";

if (mysqli_query($conn, $sql)) {
    echo json_encode(['success' => true, 'message' => 'Application submitted']);
} else {
    echo json_encode(['success' => false, 'message' => mysqli_error($conn)]);
}

mysqli_close($conn);
?>
