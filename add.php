<?php
require 'config.php';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $user_id     = intval($_POST['user_id'] ?? 0);
    $title       = trim($_POST['title'] ?? '');
    $description = trim($_POST['description'] ?? '');
    if ($user_id && $title && $description) {
        $stmt = $pdo->prepare('INSERT INTO notes (user_id, title, description, date_created) VALUES (?, ?, ?, NOW())');
        $stmt->execute([$user_id, $title, $description]);
        echo json_encode(['success' => true]);
    } else {
        echo json_encode(['success' => false, 'message' => 'Missing fields']);
    }
}
