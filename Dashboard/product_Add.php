<?php
include "connect.php";

$message = "";

// HANDLE ADD ITEM
if(isset($_POST['submit'])){
    $Name = $_POST['Name'];
    $Price = $_POST['Price'];
    $QTYStock = $_POST['QTYStock'];
    $image = $_POST['image'];
   
    $sql = "INSERT INTO products(Name, Price, QTYStock, image)
            VALUES ('$Name', '$Price', '$QTYStock', '$image')";
    if(mysqli_query($conn, $sql)){
        $message = "✅ Item added successfully!";
        $status = "success";
    } else {
        $message = "❌ Error adding item: " . mysqli_error($conn);
        $status = "error";
    }
}
?>

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Add Item</title>
    <style>
        body {
            margin: 0;
            font-family: 'Segoe UI', sans-serif;
            background: #f0f2f5;
            display: flex;
            justify-content: center;
            align-items: flex-start;
            padding-top: 30px;
        }

        .container {
            background: #fff;
            padding: 30px;
            border-radius: 20px;
            width: 400px;
            margin: 10px;
            box-shadow: 0 8px 25px rgba(0,0,0,0.15);
            position: relative;
        }

        h2 {
            text-align: center;
            margin-bottom: 20px;
            color: #0ea5e9;
        }

        label {
            font-size: 13px;
            color: #64748b;
        }

        input, select {
            width: 100%;
            padding: 10px;
            margin-top: 5px;
            margin-bottom: 15px;
            border-radius: 8px;
            border: 1px solid #cbd5e1;
            font-size: 14px;
            transition: 0.3s;
        }

        input:focus, select:focus {
            border-color: #0ea5e9;
            box-shadow: 0 0 8px #0ea5e9;
            outline: none;
        }

        input[type="submit"], .back-btn {
            padding: 10px 15px;
            border-radius: 12px;
            font-weight: bold;
            cursor: pointer;
            border: none;
            transition: 0.3s;
        }

        input[type="submit"] {
            background: linear-gradient(90deg, #06b6d4, #3b82f6);
            color: #fff;
            width: 100%;
        }

        input[type="submit"]:hover {
            transform: translateY(-2px);
            box-shadow: 0 0 12px rgba(3, 105, 161, 0.7);
        }

        .back-btn {
            position: absolute;
            top: 20px;
            right: 20px;
            background: #fff;
            border: 1px solid #0ea5e9;
            color: #0ea5e9;
            text-decoration: none;
            font-size: 12px;
        }

        .back-btn:hover {
            background: #0ea5e9;
            color: #fff;
            box-shadow: 0 0 10px #0ea5e9;
        }

        .message {
            text-align: center;
            padding: 10px;
            border-radius: 10px;
            margin-bottom: 15px;
            font-size: 14px;
        }

        .success {
            background: rgba(34,197,94,0.2);
            border: 1px solid #22c55e;
            color: #166534;
        }

        .error {
            background: rgba(239,68,68,0.2);
            border: 1px solid #ef4444;
            color: #b91c1c;
        }
    </style>
</head>
<body>

<div class="container">
    <a href="index.php" class="back-btn">← Back</a>
    <h2>➕ Add Item</h2>

    <?php if($message != "") echo "<div class='message $status'>$message</div>"; ?>

    <form method="POST">
        <label>Name</label>
        <input type="text" name="Name" placeholder="Name" required>

        <label>Category</label>
        <input type="text" name="QTYStock" placeholder="Stock" required>

        <label>Quantity</label>
        <input type="number" name="Price" placeholder="Price" required>

        <label>Unit</label>
        <input type="file" name="image" placeholder="Image" required>


        <input type="submit" name="submit" value="Add Item">
    </form>
</div>

</body>
</html>