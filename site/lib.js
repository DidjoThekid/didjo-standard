const { neon } = require("@neondatabase/serverless");
const crypto = require("crypto");
const sql = neon(process.env.DATABASE_URL);
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const xml = (res, body) => {
  res.setHeader("Content-Type", "text/xml; charset=utf-8");
  res.status(200).send(`<?xml version="1.0" encoding="UTF-8"?><Response>${body}</Response>`);
};
// Réglages par défaut (modifiables dans l'admin)
const DEF = {
  greeting: "Bienvenue.", ask_reason: "Quelle est la raison de votre appel ?",
  unavailable_msg: "Personne n'est disponible pour le moment.", voicemail_msg: "Laissez un message après le bip.",
  closed_msg: "Nous sommes actuellement fermés.", goodbye_msg: "Merci, au revoir.",
  voice: "Polly.Lea", ring_timeout: "20", voicemail_enabled: "1",
  hours_enabled: "0", hours_open: "09:00", hours_close: "18:00", days: "1,2,3,4,5",
};
const cfg = async () => {
  const rows = await sql`select key, value from settings`;
  return { ...DEF, ...Object.fromEntries(rows.map((r) => [r.key, r.value])) };
};
const sayc = (c) => (t) => `<Say language="fr-FR" voice="${esc(c.voice)}">${esc(t)}</Say>`;
const isOpen = (c) => {
  if (c.hours_enabled !== "1") return true;
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Paris", weekday: "short",
    hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date()).map((x) => [x.type, x.value]));
  const d = { Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6, Sun: 7 }[p.weekday];
  const t = `${p.hour}:${p.minute}`;
  return c.days.split(",").includes(String(d)) && t >= c.hours_open && t < c.hours_close;
};
const voicemail = (host, c, say, intro) => c.voicemail_enabled === "1"
  ? say(`${intro} ${c.voicemail_msg}`) +
    `<Record maxLength="120" playBeep="true" recordingStatusCallback="https://${host}/api/voice/recording"/>` + say(c.goodbye_msg)
  : say(intro) + say(c.goodbye_msg) + `<Hangup/>`;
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
  catch (e) { console.error(e); xml(res, `<Say language="fr-FR">Une erreur est survenue. Veuillez rappeler plus tard.</Say><Hangup/>`); }
};
module.exports = { sql, esc, xml, DEF, cfg, sayc, isOpen, voicemail, guard };
