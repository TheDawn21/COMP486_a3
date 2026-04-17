<?php
header('Content-Type: application/json');
// Read the data
$input = file_get_contents("php://input");
// Decode the data
$data = json_decode($input, true);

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
// Get the hashed password from the database
$sql = "SELECT password FROM playerData WHERE username = ?";
$stmt = $connection->prepare($sql);
$stmt->bind_param("s", $data["username"]);
$stmt->execute();
$stmt->store_result();

if($stmt->num_rows > 0) {
    $stmt->bind_result($stored_pass);
    $stmt->fetch();

    // Double check the password against the hashed password
    if(password_verify($data["password"], $stored_pass)) {
        // Update the account with the player data (only thing updating currently is the level)
        $update_sql = "UPDATE playerData SET health = ?, damage = ?, level = ?, credits = ?, damage_dark = ?, damage_fire = ?, damage_lightning = ? WHERE username = ?";
        $update_stmt = $connection->prepare($update_sql);
        $update_stmt->bind_param("iiiiiiis", $data["health"], $data["damage"], $data["level"], $data["credits"], $data["dark"], $data["fire"], $data["lightning"], $data["username"]);
        if($update_stmt->execute()) {
            echo json_encode(["status" => "successfully updated", "data" => $data]);
        } else {
            echo json_encode(["status" => "failed updated"]);
        }
        $update_stmt->close();
    }
}

$stmt->close();
$connection->close();
?>