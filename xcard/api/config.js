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

module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin',  '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();

  if (req.method === 'GET') {
    const config = await getConfig();
    return res.status(200).json(config);
  }

  if (req.method === 'POST') {
    const { password, destinationUrl, imageUrl, title, description } = req.body;

    if (password !== ADMIN_PASSWORD) {
      return res.status(401).json({ error: 'Wrong password' });
    }

    const config = { destinationUrl, imageUrl, title, description };
    const ok     = await setConfig(config);

    if (ok) return res.status(200).json({ success: true, config });
    return res.status(500).json({ error: 'Failed to save config' });
  }

  return res.status(405).json({ error: 'Method not allowed' });
};
