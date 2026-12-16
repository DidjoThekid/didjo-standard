// Utilitaires partagés
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const employees = () => {
  try { return JSON.parse(process.env.EMPLOYEES || "[]"); } catch { return []; }
};
const xml = (res, body) => {
  res.setHeader("Content-Type", "text/xml; charset=utf-8");
  res.status(200).send(`<?xml version="1.0" encoding="UTF-8"?><Response>${body}</Response>`);
};
const say = (t) => `<Say language="fr-FR" voice="Polly.Lea">${esc(t)}</Say>`;
module.exports = { esc, employees, xml, say };
