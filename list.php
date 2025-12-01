<?php
require 'config.php';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $user_id = intval($_POST['user_id'] ?? 0);
    if ($user_id) {
        $stmt = $pdo->prepare('SELECT * FROM notes WHERE user_id = ? ORDER BY date_created DESC');
        $stmt->execute([$user_id]);
        $notes = $stmt->fetchAll();
        echo json_encode(['success' => true, 'notes' => $notes]);
    } else {
        echo json_encode(['success' => false, 'message' => 'Missing user_id']);
    }
}
