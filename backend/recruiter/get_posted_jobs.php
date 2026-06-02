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

$result = mysqli_query($conn, "SELECT * FROM jobs WHERE recruiter_id = $recruiter_id ORDER BY posted_date DESC");

$jobs = [];
while ($row = mysqli_fetch_assoc($result)) {
    $jobs[] = $row;
}

echo json_encode($jobs);
mysqli_close($conn);
?>
