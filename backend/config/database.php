<?php
$host = 'host.docker.internal';  // Docker's special hostname for host machine
$user = 'root';
$pass = '';  // Your MySQL password (empty by default in XAMPP)
$dbname = 'gradgateway_db';

$conn = mysqli_connect($host, $user, $pass, $dbname);

if (!$conn) {
    die(json_encode(['success' => false, 'message' => 'Database connection failed: ' . mysqli_connect_error()]));
}

mysqli_set_charset($conn, 'utf8');
?>
