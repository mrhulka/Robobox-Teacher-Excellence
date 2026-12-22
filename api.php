<?php
// Robobox Teacher Excellence — the shared data store every phone syncs with.
//
// One small PHP file, no database server: records live in a JSON file outside the web root, guarded by a
// file lock. Each record carries the version (`_v`) of the change that last wrote it, so a phone asks
// "what changed since version N?" and gets only that. Deletes are kept as tombstones so they sync too.
// ponytail: one JSON file + global lock — fine for a few hundred people; move to MySQL when it outgrows it.
//
//   POST ?a=login     {role,name,password}  → {token}         default password = the person's name
//   GET  ?a=pull&since=N  (token)           → {v, changes:{coll:[rec…]}}
//   POST ?a=push      {ops:[{coll,op:put|patch|del,id,rec}]} (token) → {v}
//   POST ?a=password  {current,next}  (token)
//   POST ?a=file&id=… raw body (token) · GET ?a=file&id=…&token=… → the file
//   GET  ?a=backup (token, Parth) → the whole data file, exactly as stored (no password hashes)
//   GET  ?a=ping → {ok:true}   (the app uses this to know a server is there)
//   GET  ?a=vapid → {key}  ·  POST ?a=subscribe {endpoint} (token)  ·  POST ?a=notify {to:[role:name|role:*|*],title,body} (token)
//   POST ?a=inbox {endpoint} → {notes}   (the service worker asks what a push was about)
//
// Phone notifications are Web Push with no payload (so no message encryption): the push only wakes the phone's
// service worker, which then asks ?a=inbox for that subscription's unread notes and shows them.
//
// Daily copies: the first request each day copies state.json and passwords.json into backups/<date>/ and
// deletes copies older than 30 days. To restore a day, copy its state.json back over robobox-data/state.json.
// Uploaded files (files/) are never changed or deleted by the app, so they are not copied.
//
// ponytail: any signed-in person may write any collection; the per-role rules (teachers can't see scores,
// coordinators see their own teachers) are enforced in the app, not here yet.

declare(strict_types=1);
date_default_timezone_set('Asia/Kolkata'); // daily copies are dated in India time
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

// Outside the web root: a deploy never touches it and a browser can never fetch it.
$DATA = getenv('ROBOBOX_DATA') ?: dirname(__DIR__) . '/robobox-data';
const MAX_FILE = 20 * 1024 * 1024;
const COLLS = ['schools', 'attendance', 'feedback', 'leaves', 'requests', 'tasks', 'materials', 'plans',
  'notices', 'holidays', 'events', 'lessons', 'planUpdates', 'profiles', 'members', 'visitReasons', 'modCheckins', 'assignments', 'timings', 'planMarks', 'planModules', 'planEdits', 'kits'];
const ROLES = ['teacher', 'mod', 'ceo', 'ops', 'hr'];
// Leadership sign-ins — keep in step with CONFIG.leaders in src/config.ts.
const LEADERS = ['Parth', 'Manish', 'Sajesh', 'Yash', 'Test Leader'];
const BACKUP_BY = ['Parth']; // who may download the full backup (CONFIG.leaders: backup: true)
const KEEP_DAYS = 30;
// Test sign-ins for trying each role (CONFIG in src/config.ts adds the matching staff and test school).
const TEST_ACCOUNTS = ['teacher' => ['test teacher', 'test teacher 2'], 'mod' => ['test coordinator'], 'ops' => ['test operations']];

function out(int $code, $body): void { http_response_code($code); echo json_encode($body, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES); exit; }
function body(): array { $j = json_decode(file_get_contents('php://input') ?: '', true); return is_array($j) ? $j : []; }
function readJson(string $f, $default) { if (!is_file($f)) return $default; $j = json_decode((string) file_get_contents($f), true); return $j === null ? $default : $j; }
function writeJson(string $f, $v): void { $tmp = $f . '.tmp'; file_put_contents($tmp, json_encode($v, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES)); rename($tmp, $f); }

if (!is_dir($DATA) && !mkdir($DATA, 0700, true)) out(500, ['error' => 'storage']);
if (!is_dir("$DATA/files")) mkdir("$DATA/files", 0700, true);
$secretFile = "$DATA/secret.key";
if (!is_file($secretFile)) file_put_contents($secretFile, bin2hex(random_bytes(32)));
$SECRET = trim((string) file_get_contents($secretFile));

// Every write happens under this lock, so two phones saving at once can't lose each other's change.
$lock = fopen("$DATA/.lock", 'c');
function locked(callable $fn) { global $lock; flock($lock, LOCK_EX); try { return $fn(); } finally { flock($lock, LOCK_UN); } }

// Once a day: a dated copy of the data, and copies older than KEEP_DAYS removed.
function dailyCopy(): void {
  global $DATA; $dir = "$DATA/backups"; $today = date('Y-m-d');
  if (is_dir("$dir/$today") || !is_file("$DATA/state.json")) return;
  locked(function () use ($dir, $today) {
    global $DATA;
    if (is_dir("$dir/$today")) return; // another request got here first
    if (!is_dir("$dir/$today") && !mkdir("$dir/$today", 0700, true)) return;
    foreach (['state.json', 'passwords.json'] as $f) if (is_file("$DATA/$f")) copy("$DATA/$f", "$dir/$today/$f");
    $cutoff = date('Y-m-d', strtotime('-' . KEEP_DAYS . ' days'));
    foreach (glob("$dir/*", GLOB_ONLYDIR) ?: [] as $d) {
      $name = basename($d);
      if (preg_match('/^\d{4}-\d{2}-\d{2}$/', $name) && $name < $cutoff) { foreach (glob("$d/*") ?: [] as $f) unlink($f); rmdir($d); }
    }
  });
}
dailyCopy();

// --- tokens: role|name|expiry, signed with the server secret (30 days) ---
function b64u(string $s): string { return rtrim(strtr(base64_encode($s), '+/', '-_'), '='); }
function token(string $role, string $name): string {
  global $SECRET; $p = b64u(json_encode(['r' => $role, 'n' => $name, 'x' => time() + 30 * 86400]));
  return $p . '.' . b64u(hash_hmac('sha256', $p, $SECRET, true));
}
function who(): array {
  global $SECRET;
  $t = $_GET['token'] ?? '';
  $h = $_SERVER['HTTP_AUTHORIZATION'] ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '';
  if (preg_match('/^Bearer\s+(\S+)$/', $h, $m)) $t = $m[1];
  $parts = explode('.', $t);
  if (count($parts) !== 2 || !hash_equals(b64u(hash_hmac('sha256', $parts[0], $SECRET, true)), $parts[1])) out(401, ['error' => 'signin']);
  $c = json_decode(base64_decode(strtr($parts[0], '-_', '+/')), true);
  if (!$c || ($c['x'] ?? 0) < time()) out(401, ['error' => 'signin']);
  return $c;
}
$pwKey = fn(string $role, string $name): string => $role . ':' . mb_strtolower($name);
function pwOk(string $key, string $name, string $pw): bool {
  global $DATA; $pws = readJson("$DATA/passwords.json", []);
  if (!isset($pws[$key])) return mb_strtolower(trim($pw)) === mb_strtolower($name); // default: their name, any case
  return password_verify($pw, $pws[$key]);
}

// Only real people may sign in: the staff shipped in dist/seed.js, people added in the app, leadership, Operations, HR.
function known(string $role, string $name): bool {
  global $DATA; $n = mb_strtolower($name); $low = fn(array $xs) => array_map('mb_strtolower', $xs);
  if (in_array($n, TEST_ACCOUNTS[$role] ?? [], true)) return true;
  if ($role === 'ops') return $n === 'operations';
  if ($role === 'hr') return $n === 'hr';
  if ($role === 'ceo') return in_array($n, $low(LEADERS), true);
  $src = (string) @file_get_contents(__DIR__ . '/dist/seed.js'); $i = strpos($src, '{'); $j = strrpos($src, '}');
  $seed = ($i !== false && $j !== false) ? json_decode(substr($src, $i, $j - $i + 1), true) : null;
  $names = $role === 'teacher' ? array_column($seed['teachers'] ?? [], 'name') : ($seed['moderators'] ?? []);
  if (in_array($n, $low($names), true)) return true;
  foreach (readJson("$DATA/state.json", ['data' => []])['data']['members'] ?? [] as $m)
    if (empty($m['_del']) && ($m['role'] ?? '') === $role && mb_strtolower((string) ($m['name'] ?? '')) === $n) return true;
  return false;
}

$a = $_GET['a'] ?? '';
$method = $_SERVER['REQUEST_METHOD'];

if ($a === 'ping') out(200, ['ok' => true]);

// Before signing in, a new phone needs the people added in the app for the name suggestions (name, role, schools only).
if ($a === 'people') {
  $ms = []; foreach (readJson("$DATA/state.json", ['data' => []])['data']['members'] ?? [] as $m)
    if (empty($m['_del'])) $ms[] = ['id' => $m['id'], 'role' => $m['role'] ?? '', 'name' => $m['name'] ?? '', 'schools' => $m['schools'] ?? [], 'grades' => [], 'addedBy' => '', 'createdAt' => ''];
  out(200, ['members' => $ms]);
}

if ($a === 'login' && $method === 'POST') {
  $b = body(); $role = (string) ($b['role'] ?? ''); $name = trim((string) ($b['name'] ?? '')); $pw = (string) ($b['password'] ?? '');
  if (!in_array($role, ROLES, true) || $name === '' || mb_strlen($name) > 80) out(400, ['error' => 'bad']);
  // Slow down guessing: a failed attempt costs a second. Unknown people get the same answer as a wrong password.
  if (!known($role, $name) || !pwOk($pwKey($role, $name), $name, $pw)) { sleep(1); out(401, ['error' => 'password']); }
  out(200, ['token' => token($role, $name)]);
}


// ---------- phone notifications (Web Push, VAPID, empty payload) ----------
function vapid(): array {
  global $DATA; $f = "$DATA/vapid.pem";
  if (!is_file($f)) { $k = openssl_pkey_new(['curve_name' => 'prime256v1', 'private_key_type' => OPENSSL_KEYTYPE_EC]); openssl_pkey_export($k, $pem); file_put_contents($f, $pem); chmod($f, 0600); }
  $k = openssl_pkey_get_private((string) file_get_contents($f)); $ec = openssl_pkey_get_details($k)['ec'];
  $pad = fn(string $x) => str_pad($x, 32, "\0", STR_PAD_LEFT);
  return [$k, b64u("\x04" . $pad($ec['x']) . $pad($ec['y']))];
}
function vapidJwt(string $aud): string {
  [$k] = vapid();
  $host = 'https://' . preg_replace('/[^A-Za-z0-9.\-:]/', '', (string) ($_SERVER['HTTP_HOST'] ?? 'localhost'));
  $data = b64u('{"typ":"JWT","alg":"ES256"}') . '.' . b64u(json_encode(['aud' => $aud, 'exp' => time() + 12 * 3600, 'sub' => $host]));
  openssl_sign($data, $der, $k, OPENSSL_ALGO_SHA256);
  // DER (30 len 02 rlen r 02 slen s) → raw r||s, 32 bytes each
  $rl = ord($der[3]); $r = substr($der, 4, $rl); $sl = ord($der[5 + $rl]); $s = substr($der, 6 + $rl, $sl);
  $fix = fn(string $x) => str_pad(ltrim($x, "\0"), 32, "\0", STR_PAD_LEFT);
  return $data . '.' . b64u($fix($r) . $fix($s));
}
$lk = fn(string $s): string => mb_strtolower(trim($s));
function sendPushes(array $endpoints): array { // → endpoints the push service says are gone
  if (!$endpoints || !function_exists('curl_multi_init')) return [];
  [, $pub] = vapid(); $mh = curl_multi_init(); $hs = [];
  foreach ($endpoints as $ep) {
    $u = parse_url($ep); if (($u['scheme'] ?? '') !== 'https' || empty($u['host'])) continue;
    $h = curl_init($ep);
    curl_setopt_array($h, [CURLOPT_POST => true, CURLOPT_POSTFIELDS => '', CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 6,
      CURLOPT_HTTPHEADER => ['TTL: 86400', 'Urgency: normal', 'Content-Length: 0', 'Authorization: vapid t=' . vapidJwt('https://' . $u['host']) . ', k=' . $pub]]);
    curl_multi_add_handle($mh, $h); $hs[$ep] = $h;
  }
  do { curl_multi_exec($mh, $run); curl_multi_select($mh, 1); } while ($run > 0);
  $gone = [];
  foreach ($hs as $ep => $h) { $c = curl_getinfo($h, CURLINFO_HTTP_CODE); if ($c === 404 || $c === 410) $gone[] = $ep; curl_multi_remove_handle($mh, $h); curl_close($h); }
  curl_multi_close($mh);
  return $gone;
}

if ($a === 'vapid') out(200, ['key' => vapid()[1]]);

// From the 25th, once a month: teachers with a day this month that has no sign-out get a push to reconcile it.
// Runs on the first request of any phone that day, so no cron job is needed. A flag file stops repeats.
function reconReminder(): void {
  global $DATA, $lk; if ((int) date('j') < 25) return; $m = date('Y-m'); $flag = "$DATA/recon-$m";
  if (is_file($flag)) return;
  $eps = locked(function () use ($flag, $m, $lk) {
    global $DATA; if (is_file($flag)) return []; touch($flag);
    $st = readJson("$DATA/state.json", ['v' => 0, 'data' => []]); $today = date('Y-m-d'); $who = [];
    foreach (($st['data']['attendance'] ?? []) as $r) {
      $d = (string) ($r['date'] ?? '');
      if (empty($r['_del']) && !empty($r['inTime']) && empty($r['outTime']) && (($r['recon']['status'] ?? '') !== 'Pending') && $d < $today && strpos($d, $m) === 0) $who[$lk((string) $r['teacher'])] = true;
    }
    if (!$who) return [];
    $to = array_map(fn($n) => 'teacher:' . $n, array_keys($who));
    $notes = readJson("$DATA/notes.json", []);
    $notes[] = ['id' => bin2hex(random_bytes(6)), 't' => microtime(true), 'to' => $to, 'title' => 'Reconcile your sign-outs', 'body' => "Some days this month have no sign-out. Open Attendance and add the time you left before the month ends."];
    writeJson("$DATA/notes.json", array_slice($notes, -500));
    $eps = []; foreach (readJson("$DATA/subs.json", []) as $ep => $sub) if (in_array($sub['key'], $to, true)) $eps[] = $ep;
    return $eps;
  });
  if (!$eps) return;
  $gone = sendPushes($eps);
  if ($gone) locked(function () use ($gone) { global $DATA; $subs = readJson("$DATA/subs.json", []); foreach ($gone as $g) unset($subs[$g]); writeJson("$DATA/subs.json", $subs); });
}
reconReminder();
// One-off location fixes from Robobox, applied once on the server so every phone picks them up (and later pin moves still win).
function fixSchoolLoc(string $id, float $lat, float $lng, string $tag): void {
  global $DATA; $flag = "$DATA/loc-$tag"; if (is_file($flag)) return;
  locked(function () use ($id, $lat, $lng, $flag) {
    global $DATA; if (is_file($flag)) return; touch($flag);
    $st = readJson("$DATA/state.json", ['v' => 0, 'data' => []]); $st['v']++;
    $st['data']['schools'][$id] = array_merge($st['data']['schools'][$id] ?? ['id' => $id], ['lat' => $lat, 'lng' => $lng, '_v' => $st['v']]);
    writeJson("$DATA/state.json", $st);
  });
}
fixSchoolLoc('s12', 19.025730, 73.091492, 'ris-2026-12');

// The service worker, woken by a push, asks which notes it was for. The endpoint is the subscription's secret.
if ($a === 'inbox' && $method === 'POST') {
  $ep = (string) (body()['endpoint'] ?? '');
  $notes = locked(function () use ($ep, $lk) {
    global $DATA; $subs = readJson("$DATA/subs.json", []); if ($ep === '' || !isset($subs[$ep])) return [];
    $key = $subs[$ep]['key']; $role = explode(':', $key)[0]; $seen = $subs[$ep]['seen'] ?? 0; $mine = [];
    foreach (readJson("$DATA/notes.json", []) as $n) {
      if ($n['t'] <= $seen) continue;
      foreach ($n['to'] as $to) if ($to === '*' || $to === $role . ':*' || $lk($to) === $key) { $mine[] = ['id' => $n['id'], 'title' => $n['title'], 'body' => $n['body']]; break; }
    }
    $subs[$ep]['seen'] = microtime(true); writeJson("$DATA/subs.json", $subs);
    return array_slice($mine, -3);
  });
  out(200, ['notes' => $notes]);
}

$me = who(); // everything below needs a signed-in person

if ($a === 'password' && $method === 'POST') {
  $b = body(); $next = (string) ($b['next'] ?? ''); $key = $pwKey($me['r'], $me['n']);
  if (!pwOk($key, $me['n'], (string) ($b['current'] ?? ''))) out(403, ['error' => 'current']);
  if (mb_strlen($next) < 6 || mb_strtolower($next) === mb_strtolower($me['n'])) out(400, ['error' => 'weak']);
  locked(function () use ($key, $next) { global $DATA; $pws = readJson("$DATA/passwords.json", []); $pws[$key] = password_hash($next, PASSWORD_DEFAULT); writeJson("$DATA/passwords.json", $pws); });
  out(200, ['ok' => true]);
}

if ($a === 'subscribe' && $method === 'POST') {
  $b = body(); $ep = (string) ($b['endpoint'] ?? ''); $off = !empty($b['off']);
  if (!preg_match('#^https://#', $ep) || strlen($ep) > 1000) out(400, ['error' => 'bad']);
  locked(function () use ($ep, $off, $me, $lk) { global $DATA; $subs = readJson("$DATA/subs.json", []);
    if ($off) unset($subs[$ep]); else $subs[$ep] = ['key' => $lk($me['r'] . ':' . $me['n']), 'seen' => microtime(true), 'at' => date('c')];
    writeJson("$DATA/subs.json", $subs); });
  out(200, ['ok' => true]);
}

if ($a === 'notify' && $method === 'POST') {
  $b = body(); $to = array_values(array_filter(array_map('strval', is_array($b['to'] ?? null) ? $b['to'] : []), fn($x) => $x !== '' && strlen($x) < 120));
  $title = mb_substr(trim((string) ($b['title'] ?? '')), 0, 120); $text = mb_substr(trim((string) ($b['body'] ?? '')), 0, 300);
  if (!$to || $title === '' || count($to) > 300) out(400, ['error' => 'bad']);
  $me_key = $lk($me['r'] . ':' . $me['n']);
  $eps = locked(function () use ($to, $title, $text, $me_key, $lk) {
    global $DATA; $notes = readJson("$DATA/notes.json", []);
    $notes[] = ['id' => bin2hex(random_bytes(6)), 't' => microtime(true), 'to' => $to, 'title' => $title, 'body' => $text];
    writeJson("$DATA/notes.json", array_slice($notes, -500)); // ponytail: last 500 notes kept; plenty for a day's pushes
    $eps = [];
    foreach (readJson("$DATA/subs.json", []) as $ep => $sub) {
      if ($sub['key'] === $me_key) continue; // never notify the person who did it
      $role = explode(':', $sub['key'])[0];
      foreach ($to as $t) if ($t === '*' || $t === $role . ':*' || $lk($t) === $sub['key']) { $eps[] = $ep; break; }
    }
    return $eps;
  });
  $gone = sendPushes($eps);
  if ($gone) locked(function () use ($gone) { global $DATA; $subs = readJson("$DATA/subs.json", []); foreach ($gone as $g) unset($subs[$g]); writeJson("$DATA/subs.json", $subs); });
  out(200, ['sent' => count($eps) - count($gone)]);
}

if ($a === 'backup' && $method === 'GET') {
  if ($me['r'] !== 'ceo' || !in_array(mb_strtolower($me['n']), array_map('mb_strtolower', BACKUP_BY), true)) out(403, ['error' => 'forbidden']);
  header('Content-Disposition: attachment; filename="robobox-backup-' . date('Y-m-d') . '.json"');
  if (is_file("$DATA/state.json")) readfile("$DATA/state.json"); else echo '{"v":0,"data":{}}';
  exit;
}

if ($a === 'pull' && $method === 'GET') {
  $since = max(0, (int) ($_GET['since'] ?? 0));
  $st = readJson("$DATA/state.json", ['v' => 0, 'data' => []]);
  $changes = [];
  foreach ($st['data'] as $coll => $recs) foreach ($recs as $rec) if (($rec['_v'] ?? 0) > $since) $changes[$coll][] = $rec;
  out(200, ['v' => $st['v'], 'changes' => (object) $changes]);
}

if ($a === 'push' && $method === 'POST') {
  $ops = body()['ops'] ?? [];
  if (!is_array($ops) || count($ops) > 500) out(400, ['error' => 'bad']);
  $v = locked(function () use ($ops) {
    global $DATA; $st = readJson("$DATA/state.json", ['v' => 0, 'data' => []]);
    foreach ($ops as $op) {
      $coll = $op['coll'] ?? ''; $id = (string) ($op['id'] ?? ''); $kind = $op['op'] ?? '';
      if (!in_array($coll, COLLS, true) || $id === '' || strlen($id) > 120) continue;
      $st['v']++;
      $cur = $st['data'][$coll][$id] ?? null;
      if ($kind === 'del') $rec = ['id' => $id, '_del' => true];
      elseif ($kind === 'patch') $rec = array_merge(is_array($cur) && empty($cur['_del']) ? $cur : ['id' => $id], is_array($op['rec'] ?? null) ? $op['rec'] : []);
      elseif ($kind === 'put' && is_array($op['rec'] ?? null)) $rec = $op['rec'];
      else continue;
      $rec['id'] = $id; $rec['_v'] = $st['v'];
      $st['data'][$coll][$id] = $rec;
    }
    writeJson("$DATA/state.json", $st);
    return $st['v'];
  });
  out(200, ['v' => $v]);
}

if ($a === 'file') {
  $id = preg_replace('/[^A-Za-z0-9_\-]/', '', (string) ($_GET['id'] ?? ''));
  if ($id === '') out(400, ['error' => 'bad']);
  $f = "$DATA/files/$id";
  if ($method === 'POST') {
    $len = (int) ($_SERVER['CONTENT_LENGTH'] ?? 0);
    if ($len <= 0 || $len > MAX_FILE) out(413, ['error' => 'size']);
    $in = fopen('php://input', 'rb'); $dst = fopen("$f.tmp", 'wb'); $n = stream_copy_to_stream($in, $dst, MAX_FILE + 1); fclose($dst);
    if ($n > MAX_FILE) { unlink("$f.tmp"); out(413, ['error' => 'size']); }
    rename("$f.tmp", $f);
    writeJson("$f.json", ['type' => substr((string) ($_SERVER['CONTENT_TYPE'] ?? 'application/octet-stream'), 0, 100)]);
    out(200, ['ok' => true]);
  }
  if (!is_file($f)) out(404, ['error' => 'missing']);
  $meta = readJson("$f.json", []);
  header('Content-Type: ' . ($meta['type'] ?? 'application/octet-stream'));
  header('Content-Length: ' . filesize($f));
  header('Content-Disposition: attachment');
  readfile($f); exit;
}

out(404, ['error' => 'unknown']);
