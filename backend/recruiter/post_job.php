<?php
require_once '../includes/cors.php';
session_start();
header('Content-Type: application/json');
require_once '../config/database.php';

if (!isset($_SESSION['user_id']) || $_SESSION['role'] !== 'recruiter') {
    echo json_encode(['success' => false, 'message' => 'Unauthorized']);
    exit();
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(['success' => false, 'message' => 'Invalid request']);
    exit();
}

$user_id = $_SESSION['user_id'];

// Get company_id
$comp = mysqli_query($conn, "SELECT company_id FROM company_profiles WHERE user_id = $user_id");
if (mysqli_num_rows($comp) == 0) {
    echo json_encode(['success' => false, 'message' => 'Company profile not found']);
    exit();
}
$comp_data = mysqli_fetch_assoc($comp);
$recruiter_id = $comp_data['company_id'];

$company = mysqli_real_escape_string($conn, $_POST['company'] ?? '');
$title = mysqli_real_escape_string($conn, $_POST['job_title'] ?? '');
$package = mysqli_real_escape_string($conn, $_POST['package'] ?? '');
$location = mysqli_real_escape_string($conn, $_POST['location'] ?? '');
$description = mysqli_real_escape_string($conn, $_POST['description'] ?? '');

if (empty($company) || empty($title) || empty($description)) {
    echo json_encode(['success' => false, 'message' => 'Company, title, description required']);
    exit();
}

$sql = "INSERT INTO jobs (recruiter_id, title, company, description, package, location) 
        VALUES ('$recruiter_id', '$title', '$company', '$description', '$package', '$location')";

if (mysqli_query($conn, $sql)) {
    echo json_encode(['success' => true, 'message' => 'Job posted successfully']);
} else {
    echo json_encode(['success' => false, 'message' => 'Database error: ' . mysqli_error($conn)]);
}

mysqli_close($conn);
?>
