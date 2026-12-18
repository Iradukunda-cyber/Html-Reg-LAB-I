<?php
// Compatibility route: the coursework demo now has separate role-based logins.
header('Location: student-login.html', true, 302);
exit;
?>
