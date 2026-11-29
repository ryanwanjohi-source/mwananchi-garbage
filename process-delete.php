<?php
// process-delete.php — DELETE: remove one booking, then return to the list.
session_start();
require __DIR__ . '/includes/db.php';

if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['id'])) {
 $stmt = $pdo->prepare('DELETE FROM bookings WHERE id = :id');
 $stmt->execute([':id' => (int) $_POST['id']]);
 header('Location: bookings.php?deleted=1');
 exit;
}

header('Location: bookings.php');
exit;
