<?php
header('Content-Type: application/json');
// Read the data
$input = file_get_contents("php://input");
// Decode the data
$data = json_decode($input, true);

$username = $data["username"];
$password = $data["password"];

$db_host = "localhost";
$db_user = "root";
$db_pass = "";
$db_name = "assignment2";

// Create Connection
$connection = new mysqli($db_host, $db_user, $db_pass, $db_name);

// Check Connection
if($connection->connect_error) {
    die(json_encode(["error" => "Connection failed: " . $connection->connect_error]));
}

// Attempt to log in to an account with the given username and password
$sql = "SELECT password, health, damage, level, credits, damage_dark, damage_fire, damage_lightning FROM playerData WHERE username = ?";
$stmt = $connection->prepare($sql);
$stmt->bind_param("s", $username);
$stmt->execute();
$stmt->store_result();

// If there was a username that matched
if($stmt->num_rows > 0) {
    $stmt->bind_result($stored_pass, $health, $damage, $level, $credits, $dark, $fire, $lightning);
    $stmt->fetch();

    // Check if password is the same
    if(password_verify($password, $stored_pass)) {
        // Password matched the hashed version so get the player info
        $response = [
            "action" => "login",
            "username" => $username,
            "password" => $password,
            "health" => $health,
            "damage" => $damage,
            "level" => $level,
            "credits" => $credits,
            "dark" => $dark,
            "fire" => $fire,
            "lightning" => $lightning
        ];
        echo json_encode($response);
    } else {
        echo json_encode(["error" => "invalid password"]);
    }
} else {
    // No username matched so create an account with that username and password
    $hashedPass = password_hash($password, PASSWORD_DEFAULT);
    $sql = "INSERT INTO playerData (username, password) VALUES (?, ?)";
    $stmt = $connection->prepare($sql);
    $stmt->bind_param("ss", $username, $hashedPass);
    if($stmt->execute()) {
        $response = [
            "action" => "register",
            "username" => $username,
            "password" => $password,
        ];
        echo json_encode($response);
    } else {
        echo json_encode(["error" => "failed to register"]);
    }
}

$stmt->close();
$connection->close();
?>