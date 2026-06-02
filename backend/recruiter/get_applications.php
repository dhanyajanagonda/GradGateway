<?php
require_once '../includes/cors.php';
session_start();
header('Content-Type: application/json');
require_once '../config/database.php';

if (!isset($_SESSION['user_id']) || $_SESSION['role'] !== 'recruiter') {
    echo json_encode([]);
    exit();
}

$user_id = $_SESSION['user_id'];

$comp = mysqli_query($conn, "SELECT company_id FROM company_profiles WHERE user_id = $user_id");
$comp_data = mysqli_fetch_assoc($comp);
$recruiter_id = $comp_data['company_id'];

$sql = "SELECT a.*, j.title as job_title, j.company, s.full_name, s.branch, s.roll_number
        FROM applications a
        JOIN jobs j ON a.job_id = j.id
        JOIN student_profiles s ON a.student_id = s.profile_id
        WHERE j.recruiter_id = $recruiter_id
        ORDER BY a.applied_date DESC";

$result = mysqli_query($conn, $sql);

$apps = [];
while ($row = mysqli_fetch_assoc($result)) {
    $apps[] = $row;
}

echo json_encode($apps);
mysqli_close($conn);
?>
