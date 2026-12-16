const { sql, xml, say, guard } = require("../../lib");
module.exports = guard(async (req, res) => {
  const b = req.body || {};
  const host = req.headers.host;
  const reasons = await sql`select label from reasons order by id`;
  const reason = reasons[parseInt(b.Digits, 10) - 1]?.label;
  if (!reason) return xml(res, say("Choix invalide.") + `<Redirect>https://${host}/api/voice/incoming</Redirect>`);
  await sql`update calls set reason=${reason} where call_sid=${b.CallSid}`;
  const emps = await sql`select name from employees where active and status='ok' order by id`;
  if (!emps.length)
    return xml(res, say("Personne n'est disponible pour le moment. Laissez un message après le bip.") +
      `<Record maxLength="120" playBeep="true"/>` + say("Merci, au revoir."));
  const menu = emps.map((e, i) => `Tapez ${i + 1} pour ${e.name}.`).join(" ");
  xml(res, `<Gather input="dtmf" numDigits="1" timeout="6" action="https://${host}/api/voice/transfer">` +
    say(menu) + `</Gather>` + `<Redirect>https://${host}/api/voice/reason?retry=1</Redirect>`);
});
