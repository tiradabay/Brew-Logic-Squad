<?php
session_start();
include "connect.php";

if (empty($_SESSION['cart'])) {
    header("Location: index.php");
    exit;
}

// TEMP USER (palitan mo later kung may login system ka)
$user_id = 1;
$customer_id = 1;

// GET PAYMENT DATA
$method = $_POST['method'] ?? 'Cash';
$cash = $_POST['cash'] ?? 0;
$change = $cash - $total;

// 1. CREATE ORDER HEADER (initial total = 0 muna)
mysqli_query($conn, "
    INSERT INTO orders (UserID, CustomerID, Date, TotalAmount)
    VALUES ($user_id, $customer_id, NOW(), 0)
");

$order_id = mysqli_insert_id($conn);

// 2. LOOP CART ITEMS
$total = 0;

foreach ($_SESSION['cart'] as $product_id => $qty) {

    $res = mysqli_query($conn, "SELECT * FROM products WHERE PRODUCTID=$product_id");
    $p = mysqli_fetch_assoc($res);

    if (!$p) continue;

    $subtotal = $p['Price'] * $qty;
    $total += $subtotal;

    // INSERT ORDER DETAILS
    mysqli_query($conn, "
        INSERT INTO orderdetails (OrderID, ProductID, Quantity, Subtotal)
        VALUES ($order_id, $product_id, $qty, $subtotal)
    ");

    // UPDATE STOCK
    mysqli_query($conn, "
        UPDATE products 
        SET QTYStock = QTYStock - $qty
        WHERE PRODUCTID = $product_id
    ");
}

// 3. COMPUTE CHANGE
$change = $cash - $total;

// 4. INSERT PAYMENT (FIXED VERSION)
mysqli_query($conn, "
    INSERT INTO payments (OrderID, Method, Amount)
    VALUES ($order_id, '$method', $cash)
");

// 5. UPDATE ORDER TOTAL
mysqli_query($conn, "
    UPDATE orders
    SET TotalAmount = $total
    WHERE OrderID = $order_id
");

// 6. CLEAR CART
unset($_SESSION['cart']);

// 7. REDIRECT
header("Location: index.php");
exit;
?>