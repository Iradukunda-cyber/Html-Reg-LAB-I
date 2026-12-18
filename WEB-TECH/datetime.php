<?php
// Compatibility route: the new PHP server clock is server-time.php.
header('Location: server-time.php', true, 302);
exit;
?>
