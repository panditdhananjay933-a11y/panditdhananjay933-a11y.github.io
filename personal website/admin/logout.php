<?php
session_start();
require_once __DIR__ . '/../includes/auth.php';
logout_admin();
header('Location: /admin/login.php');
exit;
