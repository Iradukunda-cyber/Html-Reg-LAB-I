<?php
// Compatibility route: dashboard access is checked by the JavaScript role dashboards.
header('Location: student-dashboard.html', true, 302);
exit;
?>
