<?php
require_once '../includes/cors.php';
header('Content-Type: application/json');
require_once '../config/database.php';

$result = mysqli_query($conn, "SELECT * FROM jobs WHERE status = 'active' OR status IS NULL ORDER BY posted_date DESC");

$jobs = [];
while ($row = mysqli_fetch_assoc($result)) {
    $jobs[] = $row;
}

echo json_encode($jobs);
mysqli_close($conn);
?>
