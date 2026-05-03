<?php
include '../connect.php';

function generateLoyaltyID() {
    return str_pad(rand(0, 9999999), 7, '0', STR_PAD_LEFT);
}

$message = "";

if (isset($_POST['add'])) {

    $name = $_POST['name'];
    $contact = $_POST['contact'];

    $loyalty_id = generateLoyaltyID();

    $sql = "INSERT INTO customer (Name, Contact, loyalty_id, LoyaltyPoints)
            VALUES ('$name', '$contact', '$loyalty_id', 0)";

    if (mysqli_query($conn, $sql)) {
        $message = "Customer added! Loyalty ID: " . $loyalty_id;
    } else {
        $message = "Error adding customer!";
    }
}
?>

<!DOCTYPE html>
<html>
<head>
    <title>Add Customer</title>
    <script src="https://cdn.tailwindcss.com"></script>
</head>

<body class="bg-gray-100 flex items-center justify-center min-h-screen">

<div class="bg-white p-6 rounded shadow w-96">

    <h2 class="text-xl font-bold mb-4">Add Customer</h2>

    <?php if ($message) { ?>
        <div class="bg-green-100 text-green-700 p-2 mb-3 rounded">
            <?= $message ?>
        </div>
    <?php } ?>

    <form method="POST">

        <input type="text" name="name" placeholder="Customer Name"
               class="border p-2 w-full mb-3" required>

        <input type="text" name="contact" placeholder="Contact Number"
               class="border p-2 w-full mb-3" required>

        <button type="submit" name="add"
                class="bg-blue-500 text-white px-4 py-2 w-full rounded">
            Add Customer
        </button>

    </form>

</div>

</body>
</html>