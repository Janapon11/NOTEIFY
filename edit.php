<?php
require 'config.php';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $note_id     = intval($_POST['note_id'] ?? 0);
    $title       = trim($_POST['title'] ?? '');
    $description = $_POST['description'] ?? '';
    // Accept description as JSON array or string
    if (is_array($description)) {
        $description = json_encode($description, JSON_UNESCAPED_UNICODE);
    } else {
        $decoded = json_decode($description, true);
        if (is_array($decoded)) {
            $description = json_encode($decoded, JSON_UNESCAPED_UNICODE);
        } else {
            $description = json_encode([$description], JSON_UNESCAPED_UNICODE);
        }
    }
    if ($note_id && $title && $description) {
        $stmt = $pdo->prepare('UPDATE notes SET title = ?, description = ? WHERE id = ?');
        $stmt->execute([$title, $description, $note_id]);
        echo json_encode(['success' => true]);
    } else {
        echo json_encode(['success' => false, 'message' => 'Missing fields']);
    }
}
