<?php
session_start();
include "connect.php";

if (!isset($_GET['id'])) {
    header("Location: index.php");
    exit;
}

$id = (int) $_GET['id'];

// CHECK STOCK SA DATABASE (hindi sa session!)
$res = mysqli_query($conn, "SELECT QTYStock FROM products WHERE PRODUCTID=$id");
$p = mysqli_fetch_assoc($res);

if (!$p || $p['QTYStock'] <= 0) {
    // out of stock
    header("Location: index.php");
    exit;
}

// create cart kung wala pa
if (!isset($_SESSION['cart'])) {
    $_SESSION['cart'] = [];
}

// dagdag qty
if (isset($_SESSION['cart'][$id])) {
    $_SESSION['cart'][$id]++;
} else {
    $_SESSION['cart'][$id] = 1;
}

header("Location: index.php");
exit;