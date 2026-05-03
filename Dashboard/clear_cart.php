<?php
session_start();

// clear cart session
unset($_SESSION['cart']);

// balik sa main page
header("Location: index.php");
exit;
?>