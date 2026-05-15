<?php
$conn = new mysqli("localhost", "root", "", "hello");

if ($conn->connect_error) {
    die("Connection failed: " . $conn->connect_error);
}
?>
