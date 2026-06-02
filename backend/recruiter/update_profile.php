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

$company_name = $_POST['company_name'] ?? '';
$industry = $_POST['industry'] ?? '';
$location = $_POST['company_location'] ?? '';
$phone = $_POST['contact_phone'] ?? '';
$website = $_POST['website'] ?? '';
$description = $_POST['company_description'] ?? '';
$employees = $_POST['employee_count'] ?? '';
$founded = $_POST['founded_year'] ?? '';
$hiring = $_POST['hiring_for'] ?? '';
$benefits = $_POST['benefits'] ?? '';

if (empty($company_name) || empty($industry) || empty($location)) {
    echo json_encode(['success' => false, 'message' => 'Company name, industry, location required']);
    exit();
}

$sql = "UPDATE company_profiles SET 
        company_name = '$company_name',
        industry = '$industry',
        company_location = '$location',
        contact_phone = '$phone',
        website = '$website',
        company_description = '$description',
        employee_count = '$employees',
        founded_year = '$founded',
        hiring_for = '$hiring',
        benefits = '$benefits',
        profile_completed = TRUE
        WHERE user_id = $user_id";

if (mysqli_query($conn, $sql)) {
    echo json_encode(['success' => true, 'message' => 'Profile updated']);
} else {
    echo json_encode(['success' => false, 'message' => mysqli_error($conn)]);
}

mysqli_close($conn);
?>
