const { neon } = require("@neondatabase/serverless");
const crypto = require("crypto");
const sql = neon(process.env.DATABASE_URL);
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const xml = (res, body) => {
  res.setHeader("Content-Type", "text/xml; charset=utf-8");
  res.status(200).send(`<?xml version="1.0" encoding="UTF-8"?><Response>${body}</Response>`);
};
const say = (t) => `<Say language="fr-FR" voice="Polly.Lea">${esc(t)}</Say>`;
// Vérifie que la requête vient bien de Twilio (active si TWILIO_AUTH_TOKEN est défini)
const verify = (req) => {
  const t = process.env.TWILIO_AUTH_TOKEN;
  if (!t) return true;
  const p = req.body || {};
  const data = `https://${req.headers.host}${req.url}` + Object.keys(p).sort().map((k) => k + p[k]).join("");
  return crypto.createHmac("sha1", t).update(data).digest("base64") === req.headers["x-twilio-signature"];
};
const guard = (fn) => async (req, res) => {
  if (!verify(req)) return res.status(403).end();
  try { await fn(req, res); }
  catch (e) { console.error(e); xml(res, say("Une erreur est survenue. Veuillez rappeler plus tard.") + "<Hangup/>"); }
};
module.exports = { sql, esc, xml, say, guard };
