const { sql, xml, say, guard } = require("../../lib");
module.exports = guard(async (req, res) => {
  const b = req.body || {};
  if (b.DialCallStatus === "completed") {
    await sql`update calls set state='done' where call_sid=${b.CallSid}`;
    return xml(res, `<Hangup/>`);
  }
  await sql`update calls set state='missed' where call_sid=${b.CallSid}`;
  xml(res, say("Votre correspondant n'est pas disponible. Laissez un message après le bip.") +
    `<Record maxLength="120" playBeep="true"/>` + say("Merci, au revoir."));
});
