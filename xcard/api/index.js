const JSONBIN_API_KEY  = process.env.JSONBIN_API_KEY;
const JSONBIN_BIN_ID   = process.env.JSONBIN_BIN_ID;
const ADMIN_PASSWORD   = process.env.ADMIN_PASSWORD || 'change-me-123';
const JSONBIN_BASE_URL = 'https://api.jsonbin.io/v3';

const DEFAULT_CONFIG = {
  destinationUrl: 'https://youtube.com',
  imageUrl:       'https://placehold.co/1200x630/000000/ffffff?text=Click+to+Watch',
  title:          'Watch Video',
  description:    'Click to watch the full video'
};

async function getConfig() {
  if (!JSONBIN_BIN_ID) return DEFAULT_CONFIG;
  try {
    const res  = await fetch(`${JSONBIN_BASE_URL}/b/${JSONBIN_BIN_ID}/latest`, {
      headers: { 'X-Master-Key': JSONBIN_API_KEY }
    });
    const data = await res.json();
    return data.record || DEFAULT_CONFIG;
  } catch (e) {
    return DEFAULT_CONFIG;
  }
}

async function setConfig(config) {
  const res = await fetch(`${JSONBIN_BASE_URL}/b/${JSONBIN_BIN_ID}`, {
    method:  'PUT',
    headers: { 'X-Master-Key': JSONBIN_API_KEY, 'Content-Type': 'application/json' },
    body:    JSON.stringify(config)
  });
  return res.ok;
}

function adminPage() {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>X Card Admin</title>
<style>
* { box-sizing: border-box; margin: 0; padding: 0; }
body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background: #0f0f0f; color: #fff; min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 1.5rem; }
.card { background: #1a1a1a; border: 1px solid #2a2a2a; border-radius: 16px; padding: 2rem; width: 100%; max-width: 520px; }
h1 { font-size: 20px; font-weight: 600; margin-bottom: 4px; }
.sub { font-size: 13px; color: #666; margin-bottom: 1.5rem; }
label { font-size: 12px; color: #888; display: block; margin-bottom: 6px; text-transform: uppercase; letter-spacing: 0.04em; }
input { width: 100%; padding: 10px 14px; background: #111; border: 1px solid #2a2a2a; border-radius: 8px; color: #fff; font-size: 14px; outline: none; margin-bottom: 16px; }
input:focus { border-color: #555; }
input::placeholder { color: #444; }
.preview-box { border: 1px solid #2a2a2a; border-radius: 10px; overflow: hidden; margin-bottom: 20px; background: #111; min-height: 80px; display: flex; align-items: center; justify-content: center; position: relative; }
.preview-box img { width: 100%; display: block; max-height: 240px; object-fit: cover; }
.play-icon { position: absolute; width: 56px; height: 56px; background: rgba(0,0,0,0.6); border-radius: 50%; display: flex; align-items: center; justify-content: center; border: 2px solid rgba(255,255,255,0.5); }
.play-icon::after { content: ''; border-style: solid; border-width: 10px 0 10px 18px; border-color: transparent transparent transparent #fff; margin-left: 4px; }
.no-img { color: #444; font-size: 13px; }
.btn { width: 100%; padding: 12px; background: #1d9bf0; color: #fff; border: none; border-radius: 8px; font-size: 15px; font-weight: 600; cursor: pointer; }
.btn:hover { background: #1a8cd8; }
.btn:disabled { background: #333; color: #666; cursor: not-allowed; }
.msg { margin-top: 14px; padding: 10px 14px; border-radius: 8px; font-size: 13px; display: none; }
.msg.success { background: #0d2a1a; border: 1px solid #1a5c35; color: #4ade80; display: block; }
.msg.error { background: #2a0d0d; border: 1px solid #5c1a1a; color: #f87171; display: block; }
.current-info { background: #111; border: 1px solid #2a2a2a; border-radius: 8px; padding: 12px 14px; font-size: 12px; color: #666; margin-bottom: 20px; word-break: break-all; line-height: 1.8; }
.current-info span { color: #aaa; }
hr { border: none; border-top: 1px solid #2a2a2a; margin: 20px 0; }
</style>
</head>
<body>
<div class="card">
  <h1>🎬 X Card Admin</h1>
  <p class="sub">Change your image and destination URL anytime</p>
  <div class="current-info" id="current-info">Loading current settings...</div>
  <label>Thumbnail Image URL</label>
  <input type="text" id="imageUrl" placeholder="https://i.imgur.com/your-image.jpg">
  <label>Image Preview</label>
  <div class="preview-box" id="preview-box"><span class="no-img">Enter an image URL above to preview</span></div>
  <label>Destination URL (where clicks go)</label>
  <input type="text" id="destinationUrl" placeholder="https://youtube.com/watch?v=...">
  <label>Card Title</label>
  <input type="text" id="title" placeholder="Watch Video">
  <label>Card Description</label>
  <input type="text" id="description" placeholder="Click to watch the full video">
  <hr>
  <label>Admin Password</label>
  <input type="password" id="password" placeholder="Enter your admin password">
  <button class="btn" id="save-btn" onclick="saveConfig()">Save & Go Live</button>
  <div class="msg" id="msg"></div>
</div>
<script>
async function loadCurrent() {
  try {
    const res = await fetch('/api/config');
    const c = await res.json();
    document.getElementById('current-info').innerHTML = '<span>Image:</span> ' + (c.imageUrl || '—') + '<br><span>URL:</span> ' + (c.destinationUrl || '—');
    document.getElementById('imageUrl').value = c.imageUrl || '';
    document.getElementById('destinationUrl').value = c.destinationUrl || '';
    document.getElementById('title').value = c.title || '';
    document.getElementById('description').value = c.description || '';
    updatePreview(c.imageUrl);
  } catch(e) {
    document.getElementById('current-info').textContent = 'Could not load current settings.';
  }
}
function updatePreview(url) {
  const box = document.getElementById('preview-box');
  if (url && url.startsWith('http')) {
    box.innerHTML = '<img src="' + url + '" alt="preview" onerror="this.parentNode.innerHTML=\'<span class=no-img>Image failed to load</span>\'"><div class="play-icon"></div>';
  } else {
    box.innerHTML = '<span class="no-img">Enter an image URL above to preview</span>';
  }
}
document.getElementById('imageUrl').addEventListener('input', e => updatePreview(e.target.value.trim()));
async function saveConfig() {
  const btn = document.getElementById('save-btn');
  const msg = document.getElementById('msg');
  msg.className = 'msg';
  const payload = {
    password: document.getElementById('password').value,
    imageUrl: document.getElementById('imageUrl').value.trim(),
    destinationUrl: document.getElementById('destinationUrl').value.trim(),
    title: document.getElementById('title').value.trim() || 'Watch Video',
    description: document.getElementById('description').value.trim() || 'Click to watch the full video'
  };
  if (!payload.imageUrl || !payload.destinationUrl) {
    msg.textContent = 'Please fill in both the image URL and destination URL.';
    msg.className = 'msg error';
    return;
  }
  btn.disabled = true;
  btn.textContent = 'Saving...';
  try {
    const res = await fetch('/api/config', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    const data = await res.json();
    if (res.ok) {
      msg.textContent = '✅ Saved! Your X card is now live.';
      msg.className = 'msg success';
      loadCurrent();
    } else {
      msg.textContent = data.error || 'Something went wrong.';
      msg.className = 'msg error';
    }
  } catch(e) {
    msg.textContent = 'Network error. Please try again.';
    msg.className = 'msg error';
  }
  btn.disabled = false;
  btn.textContent = 'Save & Go Live';
}
loadCurrent();
</script>
</body>
</html>`;
}

function cardPage(config) {
  const { destinationUrl, imageUrl, title, description } = config;
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${title || 'Watch Video'}">
<meta name="twitter:description" content="${description || 'Click to watch'}">
<meta name="twitter:image" content="${imageUrl}">
<meta name="twitter:url" content="${destinationUrl}">
<meta property="og:type" content="video.other">
<meta property="og:title" content="${title || 'Watch Video'}">
<meta property="og:description" content="${description || 'Click to watch'}">
<meta property="og:image" content="${imageUrl}">
<meta property="og:url" content="${destinationUrl}">
<title>${title || 'Watch Video'}</title>
<style>
* { margin:0; padding:0; box-sizing:border-box; }
body { background:#000; height:100vh; display:flex; align-items:center; justify-content:center; font-family:sans-serif; color:#fff; }
#bg { position:fixed; inset:0; background:url('${imageUrl}') center/cover; opacity:0.4; z-index:0; }
.wrap { position:relative; z-index:1; text-align:center; }
.play { width:90px; height:90px; background:rgba(255,255,255,0.2); border-radius:50%; display:flex; align-items:center; justify-content:center; margin:0 auto 20px; border:2px solid rgba(255,255,255,0.4); }
.play::after { content:''; border-style:solid; border-width:16px 0 16px 28px; border-color:transparent transparent transparent #fff; margin-left:8px; }
p { font-size:14px; color:#aaa; margin-top:8px; }
a { color:#1d9bf0; }
</style>
<script>setTimeout(()=>{ window.location.replace('${destinationUrl}'); }, 800);<\/script>
</head>
<body>
<div id="bg"></div>
<div class="wrap">
  <div class="play"></div>
  <p>Redirecting you now...</p>
  <p><a href="${destinationUrl}">Click here if not redirected</a></p>
</div>
</body>
</html>`;
}

module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();

  const url = req.url || '';

  // Admin page
  if (url.includes('/admin')) {
    res.setHeader('Content-Type', 'text/html');
    return res.status(200).send(adminPage());
  }

  // Config API
  if (url.includes('/config')) {
    if (req.method === 'GET') {
      const config = await getConfig();
      return res.status(200).json(config);
    }
    if (req.method === 'POST') {
      const { password, destinationUrl, imageUrl, title, description } = req.body;
      if (password !== ADMIN_PASSWORD) return res.status(401).json({ error: 'Wrong password' });
      const config = { destinationUrl, imageUrl, title, description };
      const ok = await setConfig(config);
      if (ok) return res.status(200).json({ success: true, config });
      return res.status(500).json({ error: 'Failed to save' });
    }
  }

  // Main card page (default)
  const config = await getConfig();
  res.setHeader('Content-Type', 'text/html');
  return res.status(200).send(cardPage(config));
};
