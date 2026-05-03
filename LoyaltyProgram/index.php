<?php
include '../connect.php'; // connection mo sa database
?>
</div>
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
          <img src="Logo/brand-logo.svg" alt="" />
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
        
        <a href="../Dashboard/index.php"
   class="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 rounded-full transition-all">

  <svg xmlns="http://www.w3.org/2000/svg"
       class="w-4 h-4"
       fill="none"
       viewBox="0 0 24 24"
       stroke="currentColor"
       stroke-width="2">
    <path d="M12 2l9 4.9V17L12 22 3 17V6.9z" />
    <polyline points="12 22 12 12" />
    <polyline points="3 6.9 12 12 21 6.9" />
  </svg>

  Loyalty
</a>

              <a href="../LoyaltyProgram/add_customer.php"
   class="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 rounded-full transition-all">

  <svg xmlns="http://www.w3.org/2000/svg"
       class="w-4 h-4"
       fill="none"
       viewBox="0 0 24 24"
       stroke="currentColor"
       stroke-width="2">
    <path d="M12 2l9 4.9V17L12 22 3 17V6.9z" />
    <polyline points="12 22 12 12" />
    <polyline points="3 6.9 12 12 21 6.9" />
  </svg>

 Register Customer
</a>
        </header>

        <div class="p-6">

  <h1 class="text-2xl font-bold mb-4">Loyalty Dashboard</h1>

  <?php
  $query = "SELECT COUNT(*) as total FROM customer";
  $result = mysqli_query($conn, $query);
  $data = mysqli_fetch_assoc($result);
  ?>

  <div class="bg-white p-4 rounded shadow w-64">
    <p class="text-gray-500">Total Customers</p>
    <p class="text-2xl font-bold"><?= $data['total'] ?></p>
  </div>

</div>
        

</body>
</html>