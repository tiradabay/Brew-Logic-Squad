<?php
session_start();
include "connect.php";


$search = isset($_GET['search']) ? $_GET['search'] : '';
$search = mysqli_real_escape_string($conn, $search);


// QUERY (match sa columns mo)
if ($search != '') {
    $query = "SELECT PRODUCTID, Name, Price, QTYStock,image
              FROM products 
              WHERE Name LIKE '%$search%'";
} else {
    $query = "SELECT PRODUCTID, Name, Price, QTYStock, image
              FROM products";
}

// EXECUTE
$result = mysqli_query($conn, $query);

// FETCH
$products = [];
while ($row = mysqli_fetch_assoc($result)) {
    $products[] = $row;
}


?>

<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <script src="https://cdn.tailwindcss.com"></script>
  
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>pos-system</title>
  </head>
  <body class="bg-[#f5f5f5] min-h-screen overflow-hidden">
    <!-- NavBar Shit -->
    <header
      class="bg-white border-b border-gray-150relative top-0 z-40 px-6 py-3 flex items-center justify-between">
      <!-- Brand -->
      <div class="flex items-center gap-3">
        <div
          class="w-38 h-10 flex transform translate-y-4 items-center justify-center">
          <img src="pro/brand-logo.svg" alt="" />
        </div>
        <div>
          <div
            class="font-bold text-gray-900 leading-tight text-base"
            style="font-family: var(--font-brand)">
            Brew Logic Squad
          </div>
          <div
            class="text-[10px] text-gray-400 uppercase tracking-widest font-medium">
            Point of Sale System
          </div>
        </div>
      </div>

      <!-- Nav buttons -->
      <nav class="flex items-center gap-2">
        <!-- Menu Button -->
        <button
          onclick="showPage('pos')"
          id="nav-pos"
          class="nav-btn flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 rounded-full transition-all">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            class="w-4 h-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            stroke-width="2">
            <circle cx="9" cy="21" r="1" />
            <circle cx="20" cy="21" r="1" />
            <path
              d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
          </svg>
          Menu
        </button>

        <!-- Order History -->
        <button
          onclick="showPage()"
          id="nav-history"
          class="nav-btn flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 rounded-full transition-all">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            class="w-4 h-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            stroke-width="2">
            <circle cx="12" cy="12" r="10" />
            <polyline points="12 6 12 12 16 14" />
          </svg>
          History
        </button>

        <!-- inventory Button -->
        <button
          onclick="showPage()"
          id="nav-inventory"
          class="nav-btn flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 rounded-full transition-all">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            class="w-4 h-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            stroke-width="2">
            <path d="M12 2l9 4.9V17L12 22 3 17V6.9z" />
            <polyline points="12 22 12 12" />
            <polyline points="3 6.9 12 12 21 6.9" />
          </svg>
        <a href="product_Add.php">Inventory</a>
        </button>

           
        <!----------Loyalty Program-------- -->
           <button
          onclick="showPage()"
          id="nav-inventory"
          class="nav-btn flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 rounded-full transition-all">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            class="w-4 h-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            stroke-width="2">
            <path d="M12 2l9 4.9V17L12 22 3 17V6.9z" />
            <polyline points="12 22 12 12" />
            <polyline points="3 6.9 12 12 21 6.9" />
          </svg>
        <a href="../LoyaltyProgram/index.php">Loyalty Program</a>
        </button>


        <!-- About Us button -->
        <button
          onclick="showPage('about')"
          id="nav-about"
          class="nav-btn w-8 h-8 flex items-center justify-center rounded-full border border-gray-200 text-gray-400 hover:bg-gray-50 ml-1 text-xs font-bold transition-all">
          i
        </button>
      </nav>
    </header>

    <div class="flex" style="height: calc(100vh - 61px); padding-right: 380px;">
      <!-- Scrollable content area -->
      <div class="flex-1 overflow-y-auto" id="main-content">
        <!-- POS PAGE -->
        <div id="page-pos" class="page active p-6">
          <!-- Search Bar -->
          <div class="relative mb-5">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              class="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              stroke-width="2">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            
   <form method="GET" class="relative">
    <input 
        name="search"
        type="text"
        id="search-input"
        value="<?php echo isset($_GET['search']) ? $_GET['search'] : ''; ?>"
        placeholder="Search products..."
        class="w-full pl-10 pr-10 py-2.5 bg-white border border-gray-200 rounded-xl text-sm"
    />

         <!-- X button -->
          <?php if (!empty($_GET['search'])): ?>
           <a href="index.php" 
            class="absolute right-3 top-2.5 text-gray-400 hover:text-red-500 text-sm font-bold">
              ✕
            </a>
           <?php endif; ?>
          </form>
         <br>


          <!--------------- Product grid ------------>

         <div id="product-grid" class="grid grid-cols-4 gap-4">

           <?php foreach ($products as $product): ?>

           <div class="bg-white rounded-xl shadow overflow-hidden">

           <img src="<?php echo !empty($product['image']) ? 'pro/'.$product['image'] : 'pro/default.png'; ?>"
             class="h-40 w-full object-cover rounded-t-xl">
     
             <div class="p-3">

                <h3 class="font-semibold">
               <?php echo $product['Name']; ?>
             </h3>

              <p class="text-sm text-gray-500">
             ₱<?php echo $product['Price']; ?>
            </p>
           <?php if ($product['QTYStock'] > 0): ?>

<a href="add_to_Cart.php?id=<?php echo $product['PRODUCTID']; ?>"
   class="mt-2 w-full bg-gray-900 text-white text-xs py-2 rounded-lg hover:bg-gray-700 block text-center">
    Add
</a>

<?php else: ?>

<button disabled
   class="mt-2 w-full bg-gray-300 text-gray-500 text-xs py-2 rounded-lg cursor-not-allowed">
    Out of Stock
</button>

<?php endif; ?>

           </div>

         </div>

           <?php endforeach; ?>

            </div>
             </div>
             <!-- /main-content -->


           <!----------- Cart Panel----------- -->
       
          <aside class="w-[380px] bg-white border-l border-gray-200 flex flex-col fixed right-0 top-[61px] h-[calc(100vh-61px)]">

          <!-- HEADER -->
          <div class="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
             <span class="font-semibold text-gray-900 text-base">Order</span>

            <a href="clear_cart.php"
              class="text-base text-gray-400 hover:text-red-500 transition-colors">
                  Clear
               </a>
           </div>

          <!-------------- ITEMS ONLY --------------->
          <div class="flex-1 overflow-y-auto px-4 py-3">

         <?php
       $total = 0;

        if (!empty($_SESSION['cart'])):

           foreach ($_SESSION['cart'] as $id => $qty):

        $res = mysqli_query($conn, "SELECT * FROM products WHERE PRODUCTID=$id");
        $p = mysqli_fetch_assoc($res);

        if (!$p) continue;

        $subtotal = $p['Price'] * $qty;
        $total += $subtotal;
      ?>

       <div class="flex items-center gap-3 border-b py-3">

    <img src="<?php echo !empty($p['image']) ? 'pro/'.$p['image'] : 'pro/default.png'; ?>"
         class="w-12 h-12 object-cover rounded-lg">

    <div class="flex-1">

        <p class="text-sm font-medium"><?php echo $p['Name']; ?></p>
        <p class="text-xs text-gray-500">₱<?php echo $p['Price']; ?></p>

        <div class="flex items-center gap-2 mt-1">

            <a href="update_cart.php?id=<?php echo $id; ?>&action=minus"
               class="w-6 h-6 flex items-center justify-center bg-gray-200 rounded">−</a>

            <span class="text-sm font-medium"><?php echo $qty; ?></span>

            <a href="update_cart.php?id=<?php echo $id; ?>&action=plus"
               class="w-6 h-6 flex items-center justify-center bg-gray-900 text-white rounded">+</a>

        </div>

    </div>

    <div class="text-sm font-semibold">
        ₱<?php echo $subtotal; ?>
    </div>

</div>

<?php endforeach; ?>

<?php else: ?>

<div class="h-full flex items-center justify-center text-gray-400">
    Cart is empty
</div>

<?php endif; ?>

</div>

<!-- SUMMARY (FIXED BOTTOM) -->
<div class="border-t px-5 py-4 space-y-3">
 
<form method="POST" action="place_order.php" class="space-y-2">

    

    <!-- 💳 PAYMENT METHOD -->
     <h2>Payment</h2>

<select name="method" class="w-full border p-2 rounded text-sm">
    <option value="Cash">Cash</option>
</select>

<input type="number"
       name="cash"
       id="cash"
       placeholder="Enter Cash Amount"
       class="w-full border p-2 rounded text-sm">

<!-- 🧾 CHANGE DISPLAY -->
<input type="text"
       id="change"
       placeholder="Change"
       class="w-full border p-2 rounded text-sm bg-gray-100"
       readonly>

<!-- hidden total -->
<input type="hidden" id="total" value="<?php echo $total; ?>">
<script>
const cashInput = document.getElementById("cash");
const changeInput = document.getElementById("change");
const totalInput = document.getElementById("total");

cashInput.addEventListener("input", function () {
    let cash = parseFloat(cashInput.value);
    let total = parseFloat(totalInput.value);

    if (!isNaN(cash) && !isNaN(total)) {
        let change = cash - total;
        changeInput.value = change >= 0 ? change.toFixed(2) : "Insufficient";
    } else {
        changeInput.value = "";
    }
});
</script>

<div class="flex justify-between font-bold text-gray-900">
    <span>Total</span>
    <span>₱<?php echo $total; ?></span>
</div>

<button type="submit"
    class="w-full bg-gray-900 text-white py-2.5 rounded-xl">
    Place Order
</button>
  </body>
</html>
