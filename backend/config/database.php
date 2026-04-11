<?php
$host = 'localhost';
$user = 'root';
$pass = '';
$db = 'gradgateway_db';

$conn = mysqli_connect($host, $user, $pass, $db);

if (!$conn) {
    die(json_encode(['success' => false, 'message' => 'Database connection failed']));
}

mysqli_set_charset($conn, 'utf8');
?>
