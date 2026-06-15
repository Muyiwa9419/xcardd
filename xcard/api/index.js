const JSONBIN_API_KEY  = process.env.JSONBIN_API_KEY;
const JSONBIN_BIN_ID   = process.env.JSONBIN_BIN_ID;
const ADMIN_PASSWORD   = process.env.ADMIN_PASSWORD || 'change-me-123';
const JSONBIN_BASE_URL = 'https://api.jsonbin.io/v3';

const DEFAULT_CONFIG = {
  destinationUrl: 'https://youtube.com',
  imageUrl: 'https://placehold.co/1200x630/000000/ffffff?text=Click+to+Watch',
  title: 'Watch Video',
  description: 'Click to watch the full video'
};

async function getConfig() {
  if (!JSONBIN_BIN_ID) return DEFAULT_CONFIG;
  try {
    const res = await fetch(`${JSONBIN_BASE_URL}/b/${JSONBIN_BIN_ID}/latest`, {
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
    method: 'PUT',
    headers: { 'X-Master-Key': JSONBIN_API_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify(config)
  });
  return res.ok;
}

const ADMIN_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>X Card Admin</title>
<style>
* { box-sizing: border-box; margin: 0; padding: 0; }
body { font-family: -apple-system, BlinkMacSystemFont, sans-serif; background: #0f0f0f; color: #fff; min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 1.5rem; }
.wrap { background: #1a1a1a; border: 1px solid #2a2a2a; border-radius: 16px; padding: 2rem; width: 100%; max-width: 520px; }
h1 { font-size: 20px; font-weight: 600; margin-bottom: 4px; }
.sub { font-size: 13px; color: #666; margin-bottom: 1.5rem; }
.lbl { font-size: 12px; color: #888; display: block; margin-bottom: 6px; text-transform: uppercase; letter-spacing: 0.04em; }
input { width: 100%; padding: 10px 14px; background: #111; border: 1px solid #2a2a2a; border-radius: 8px; color: #fff; font-size: 14px; outline: none; margin-bottom: 16px; }
input:focus { border-color: #555; }
input::placeholder { color: #444; }
.pbox { border: 1px solid #2a2a2a; border-radius: 10px; overflow: hidden; margin-bottom: 20px; background: #111; min-height: 80px; display: flex; align-items: center; justify-content: center; position: relative; }
.pbox img { width: 100%; display: block; max-height: 240px; object-fit: cover; }
.picon { position: absolute; width: 56px; height: 56px; background: rgba(0,0,0,0.6); border-radius: 50%; display: flex; align-items: center; justify-content: center; border: 2px solid rgba(255,255,255,0.5); }
.picon::after { content: ''; border-style: solid; border-width: 10px 0 10px 18px; border-color: transparent transparent transparent #fff; margin-left: 4px; }
.noimg { color: #444; font-size: 13px; }
.btn { width: 100%; padding: 12px; background: #1d9bf0; color: #fff; border: none; border-radius: 8px; font-size: 15px; font-weight: 600; cursor: pointer; }
.btn:hover { background: #1a8cd8; }
.btn:disabled { background: #333; color: #666; cursor: not-allowed; }
.msg { margin-top: 14px; padding: 10px 14px; border-radius: 8px; font-size: 13px; display: none; }
.ok { background: #0d2a1a; border: 1px solid #1a5c35; color: #4ade80; display: block; }
.err { background: #2a0d0d; border: 1px solid #5c1a1a; color: #f87171; display: block; }
.info { background: #111; border: 1px solid #2a2a2a; border-radius: 8px; padding: 12px 14px; font-size: 12px; color: #666; margin-bottom: 20px; word-break: break-all; line-height: 1.8; }
.info span { color: #aaa; }
hr { border: none; border-top: 1px solid #2a2a2a; margin: 20px 0; }
</style>
</head>
<body>
<div class="wrap">
  <h1>X Card Admin</h1>
  <p class="sub">Change your image and destination URL anytime</p>
  <div class="info" id="info">Loading current settings...</div>
  <label class="lbl">Thumbnail Image URL</label>
  <input type="text" id="imageUrl" placeholder="https://i.imgur.com/yourimage.jpeg">
  <label class="lbl">Image Preview</label>
  <div class="pbox" id="pbox"><span class="noimg">Enter an image URL above to preview</span></div>
  <label class="lbl">Destination URL (where clicks go)</label>
  <input type="text" id="destUrl" placeholder="https://youtube.com/watch?v=...">
  <label class="lbl">Card Title</label>
  <input type="text" id="title" placeholder="Watch Video">
  <label class="lbl">Card Description</label>
  <input type="text" id="desc" placeholder="Click to watch the full video">
  <hr>
  <label class="lbl">Admin Password</label>
  <input type="password" id="pass" placeholder="Enter your admin password">
  <button class="btn" id="savebtn" onclick="doSave()">Save and Go Live</button>
  <div class="msg" id="msg"></div>
</div>
<script>
function updatePreview(url) {
  var box = document.getElementById("pbox");
  if (url && url.indexOf("http") === 0) {
    var img = document.createElement("img");
    img.src = url;
    img.alt = "preview";
    img.onerror = function() { box.innerHTML = "<span class=noimg>Image failed to load</span>"; };
    var icon = document.createElement("div");
    icon.className = "picon";
    box.innerHTML = "";
    box.appendChild(img);
    box.appendChild(icon);
  } else {
    box.innerHTML = "<span class=noimg>Enter an image URL above to preview</span>";
  }
}

document.getElementById("imageUrl").addEventListener("input", function() {
  updatePreview(this.value.trim());
});

function loadCurrent() {
  fetch("/api/index")
    .then(function(r) { return r.json(); })
    .then(function(c) {
      document.getElementById("info").innerHTML = "<span>Image:</span> " + (c.imageUrl || "-") + "<br><span>URL:</span> " + (c.destinationUrl || "-");
      document.getElementById("imageUrl").value = c.imageUrl || "";
      document.getElementById("destUrl").value = c.destinationUrl || "";
      document.getElementById("title").value = c.title || "";
      document.getElementById("desc").value = c.description || "";
      updatePreview(c.imageUrl);
    })
    .catch(function() {
      document.getElementById("info").textContent = "Could not load current settings.";
    });
}

function doSave() {
  var btn = document.getElementById("savebtn");
  var msg = document.getElementById("msg");
  msg.className = "msg";
  var payload = {
    password: document.getElementById("pass").value,
    imageUrl: document.getElementById("imageUrl").value.trim(),
    destinationUrl: document.getElementById("destUrl").value.trim(),
    title: document.getElementById("title").value.trim() || "Watch Video",
    description: document.getElementById("desc").value.trim() || "Click to watch"
  };
  if (!payload.imageUrl || !payload.destinationUrl) {
    msg.textContent = "Please fill in both the image URL and destination URL.";
    msg.className = "msg err";
    return;
  }
  btn.disabled = true;
  btn.textContent = "Saving...";
  fetch("/api/index", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  })
  .then(function(r) { return r.json(); })
  .then(function(data) {
    if (data.success) {
      msg.textContent = "Saved! Your X card is now live.";
      msg.className = "msg ok";
      loadCurrent();
    } else {
      msg.textContent = data.error || "Something went wrong.";
      msg.className = "msg err";
    }
  })
  .catch(function() {
    msg.textContent = "Network error. Please try again.";
    msg.className = "msg err";
  })
  .finally(function() {
    btn.disabled = false;
    btn.textContent = "Save and Go Live";
  });
}

loadCurrent();
</script>
</body>
</html>`;

function cardPage(config) {
  var dest = config.destinationUrl || 'https://youtube.com';
  var img  = config.imageUrl || '';
  var ttl  = config.title || 'Watch Video';
  var dsc  = config.description || 'Click to watch';
  return '<!DOCTYPE html><html lang="en"><head>' +
    '<meta charset="UTF-8">' +
    '<meta name="viewport" content="width=device-width, initial-scale=1.0">' +
    '<meta name="twitter:card" content="summary_large_image">' +
    '<meta name="twitter:title" content="' + ttl + '">' +
    '<meta name="twitter:description" content="' + dsc + '">' +
    '<meta name="twitter:image" content="' + img + '">' +
    '<meta name="twitter:url" content="' + dest + '">' +
    '<meta property="og:type" content="video.other">' +
    '<meta property="og:title" content="' + ttl + '">' +
    '<meta property="og:description" content="' + dsc + '">' +
    '<meta property="og:image" content="' + img + '">' +
    '<meta property="og:url" content="' + dest + '">' +
    '<title>' + ttl + '</title>' +
    '<style>*{margin:0;padding:0;box-sizing:border-box;}body{background:#000;height:100vh;display:flex;align-items:center;justify-content:center;font-family:sans-serif;color:#fff;}' +
    '#bg{position:fixed;inset:0;background:url(' + img + ') center/cover;opacity:0.4;z-index:0;}' +
    '.wrap{position:relative;z-index:1;text-align:center;}' +
    '.play{width:90px;height:90px;background:rgba(255,255,255,0.2);border-radius:50%;display:flex;align-items:center;justify-content:center;margin:0 auto 20px;border:2px solid rgba(255,255,255,0.4);}' +
    '.play::after{content:"";border-style:solid;border-width:16px 0 16px 28px;border-color:transparent transparent transparent #fff;margin-left:8px;}' +
    'p{font-size:14px;color:#aaa;margin-top:8px;}a{color:#1d9bf0;}</style>' +
    '<script>setTimeout(function(){window.location.replace("' + dest + '");},800);<\/script>' +
    '</head><body><div id="bg"></div><div class="wrap"><div class="play"></div>' +
    '<p>Redirecting you now...</p><p><a href="' + dest + '">Click here if not redirected</a></p>' +
    '</div></body></html>';
}

module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();

  var url = req.url || '';

  if (url.indexOf('/admin') !== -1) {
    res.setHeader('Content-Type', 'text/html');
    return res.status(200).send(ADMIN_HTML);
  }

  if (req.method === 'POST') {
    var body = req.body;
    if (body.password !== ADMIN_PASSWORD) {
      return res.status(401).json({ error: 'Wrong password' });
    }
    var config = {
      destinationUrl: body.destinationUrl,
      imageUrl: body.imageUrl,
      title: body.title,
      description: body.description
    };
    var ok = await setConfig(config);
    if (ok) return res.status(200).json({ success: true, config: config });
    return res.status(500).json({ error: 'Failed to save' });
  }

  if (req.method === 'GET') {
    var config = await getConfig();
    if (url.indexOf('/config') !== -1) {
      return res.status(200).json(config);
    }
    res.setHeader('Content-Type', 'text/html');
    return res.status(200).send(cardPage(config));
  }

  return res.status(405).json({ error: 'Method not allowed' });
};
