<?php
require_once '../includes/cors.php';
session_start();
session_destroy();
header('Location: ../../frontend/login.html');
exit();
?>
