<?php
require_once '../includes/cors.php';
session_start();
header('Content-Type: application/json');
require_once '../config/database.php';

if (!isset($_SESSION['user_id']) || $_SESSION['role'] !== 'recruiter') {
    echo json_encode(['success' => false, 'message' => 'Unauthorized']);
    exit();
}

$application_id = isset($_POST['application_id']) ? intval($_POST['application_id']) : 0;
$status = isset($_POST['status']) ? mysqli_real_escape_string($conn, $_POST['status']) : '';

if ($application_id === 0 || empty($status)) {
    echo json_encode(['success' => false, 'message' => 'Invalid data']);
    exit();
}

$sql = "UPDATE applications SET status = '$status' WHERE application_id = $application_id";

if (mysqli_query($conn, $sql)) {
    echo json_encode(['success' => true]);
} else {
    echo json_encode(['success' => false, 'message' => mysqli_error($conn)]);
}

mysqli_close($conn);
?>
