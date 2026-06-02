<?php
require_once '../includes/cors.php';
session_start();
header('Content-Type: application/json');
require_once '../config/database.php';

if (!isset($_SESSION['user_id']) || $_SESSION['role'] !== 'recruiter') {
    echo json_encode(null);
    exit();
}

$user_id = $_SESSION['user_id'];

$result = mysqli_query($conn, "SELECT * FROM company_profiles WHERE user_id = $user_id");
$profile = mysqli_fetch_assoc($result);

$user = mysqli_query($conn, "SELECT email FROM users WHERE user_id = $user_id");
$user_data = mysqli_fetch_assoc($user);
$profile['email'] = $user_data['email'];

echo json_encode($profile);
mysqli_close($conn);
?>
