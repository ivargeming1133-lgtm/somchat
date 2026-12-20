// SOM_CHAT push server (Cloudflare Worker). Ku dheji Cloudflare -> Workers -> Edit code.
// Secret loo baahan yahay: SA_JSON (Firebase service account JSON oo dhan).
const PROJECT = 'somchat-3fde6';
const ORIGINS = ['https://ivargeming1133-lgtm.github.io'];
const JWKS_URL = 'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com';
const FS = 'https://firestore.googleapis.com/v1/projects/' + PROJECT + '/databases/(default)/documents';

let jwksCache = null, jwksAt = 0, accCache = null, accExp = 0;

const b64u = s => { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; return Uint8Array.from(atob(s), c => c.charCodeAt(0)); };
const b64uStr = s => new TextDecoder().decode(b64u(s));
const enc = o => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o)))).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
const bytesB64u = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');

function cors(req) {
  const o = req.headers.get('Origin') || '';
  return {
    'Access-Control-Allow-Origin': ORIGINS.includes(o) ? o : ORIGINS[0],
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Vary': 'Origin'
  };
}
const json = (req, obj, status = 200) => new Response(JSON.stringify(obj), { status, headers: Object.assign({ 'Content-Type': 'application/json' }, cors(req)) });

async function verifyIdToken(tok) {
  const parts = String(tok || '').split('.');
  if (parts.length !== 3) throw new Error('token');
  const head = JSON.parse(b64uStr(parts[0])), pay = JSON.parse(b64uStr(parts[1]));
  if (head.alg !== 'RS256') throw new Error('alg');
  const now = Math.floor(Date.now() / 1000);
  if (pay.aud !== PROJECT || pay.iss !== 'https://securetoken.google.com/' + PROJECT || !pay.sub || pay.exp < now || pay.iat > now + 300) throw new Error('claims');
  if (!jwksCache || Date.now() - jwksAt > 3600000) {
    const r = await fetch(JWKS_URL); if (!r.ok) throw new Error('jwks');
    jwksCache = await r.json(); jwksAt = Date.now();
  }
  const jwk = (jwksCache.keys || []).find(k => k.kid === head.kid);
  if (!jwk) throw new Error('kid');
  const key = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  const ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, b64u(parts[2]), new TextEncoder().encode(parts[0] + '.' + parts[1]));
  if (!ok) throw new Error('sig');
  return pay.sub;
}

async function accessToken(env) {
  if (accCache && Date.now() < accExp - 60000) return accCache;
  const sa = JSON.parse(env.SA_JSON);
  const now = Math.floor(Date.now() / 1000);
  const unsigned = enc({ alg: 'RS256', typ: 'JWT' }) + '.' + enc({
    iss: sa.client_email, sub: sa.client_email, aud: sa.token_uri || 'https://oauth2.googleapis.com/token',
    scope: 'https://www.googleapis.com/auth/datastore https://www.googleapis.com/auth/firebase.messaging', iat: now, exp: now + 3600
  });
  const pem = sa.private_key.replace(/-----[A-Z ]+-----/g, '').replace(/\s+/g, '');
  const key = await crypto.subtle.importKey('pkcs8', Uint8Array.from(atob(pem), c => c.charCodeAt(0)), { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, new TextEncoder().encode(unsigned));
  const r = await fetch(sa.token_uri || 'https://oauth2.googleapis.com/token', {
    method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: 'grant_type=' + encodeURIComponent('urn:ietf:params:oauth:grant-type:jwt-bearer') + '&assertion=' + unsigned + '.' + bytesB64u(sig)
  });
  const j = await r.json();
  if (!j.access_token) throw new Error('oauth');
  accCache = j.access_token; accExp = Date.now() + (j.expires_in || 3600) * 1000;
  return accCache;
}

const strs = f => ((f && f.arrayValue && f.arrayValue.values) || []).map(v => v.stringValue).filter(Boolean);
async function getDocFields(env, path) {
  const r = await fetch(FS + '/' + path, { headers: { Authorization: 'Bearer ' + await accessToken(env) } });
  if (!r.ok) return null;
  return (await r.json()).fields || {};
}
async function setTokens(env, uid, list) {
  await fetch(FS + '/users/' + uid + '?updateMask.fieldPaths=fcm', {
    method: 'PATCH', headers: { Authorization: 'Bearer ' + await accessToken(env), 'Content-Type': 'application/json' },
    body: JSON.stringify({ fields: { fcm: { arrayValue: { values: list.map(t => ({ stringValue: t })) } } } })
  });
}

async function pushTo(env, uid, sender, data) {
  const f = await getDocFields(env, 'users/' + uid);
  if (!f) return 0;
  if (strs(f.blockedUsers).includes(sender)) return 0;
  const tokens = strs(f.fcm);
  let sent = 0; const dead = [];
  const at = await accessToken(env);
  await Promise.all(tokens.map(async t => {
    const r = await fetch('https://fcm.googleapis.com/v1/projects/' + PROJECT + '/messages:send', {
      method: 'POST', headers: { Authorization: 'Bearer ' + at, 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: { token: t, data, android: { priority: 'high' }, webpush: { headers: { Urgency: 'high', TTL: data.kind === 'call' ? '45' : '86400' } } } })
    });
    if (r.ok) sent++; else if (r.status === 404 || r.status === 400) dead.push(t);
  }));
  if (dead.length) await setTokens(env, uid, tokens.filter(t => !dead.includes(t)));
  return sent;
}

const clip = (s, n) => String(s == null ? '' : s).slice(0, n);

export default {
  async fetch(req, env) {
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(req) });
    if (req.method !== 'POST') return json(req, { ok: true, name: 'somchat-push' });
    let b; try { b = await req.json(); } catch (e) { return json(req, { error: 'json' }, 400); }
    let sender;
    try { sender = await verifyIdToken(b.token); } catch (e) { return json(req, { error: 'auth' }, 401); }
    try {
      const fromName = clip(b.fromName, 60) || 'Qof';
      let recips = [], data;
      if (b.kind === 'call') {
        const c = await getDocFields(env, 'calls/' + clip(b.callId, 200));
        if (!c || !c.caller || c.caller.stringValue !== sender || !c.callee) return json(req, { error: 'call' }, 403);
        recips = [c.callee.stringValue];
        data = { kind: 'call', title: '📞 Wicitaan ' + (b.callType === 'video' ? 'video' : 'cod'), body: fromName + ' ayaa ku wacaya', tag: 'somchat-call', callId: clip(b.callId, 200) };
      } else {
        const cid = clip(b.cid, 200);
        const text = clip(b.text, 120);
        if (b.group) {
          const g = await getDocFields(env, 'groups/' + cid);
          const mem = g ? strs(g.members) : [];
          if (!mem.includes(sender)) return json(req, { error: 'member' }, 403);
          recips = mem.filter(x => x !== sender).slice(0, 60);
          data = { kind: 'msg', title: clip(g.name && g.name.stringValue, 60) || 'Koox', body: fromName + ': ' + text, cid, group: '1', tag: 'chat_' + cid };
        } else {
          const p = cid.split('_');
          if (p.length !== 2 || !p.includes(sender)) return json(req, { error: 'member' }, 403);
          recips = [p.find(x => x !== sender)];
          data = { kind: 'msg', title: fromName, body: text, cid, group: '0', tag: 'chat_' + cid };
        }
      }
      let sent = 0;
      for (const u of recips) sent += await pushTo(env, u, sender, data);
      return json(req, { ok: true, sent });
    } catch (e) { return json(req, { error: 'server' }, 500); }
  }
};
