const { sql, xml, cfg, sayc, voicemail, guard } = require("../../lib");
module.exports = guard(async (req, res) => {
  const b = req.body || {}, host = req.headers.host;
  const c = await cfg(), say = sayc(c);
  if (!(req.query && req.query.skip)) {
    const reasons = await sql`select label from reasons order by id`;
    const reason = reasons[parseInt(b.Digits, 10) - 1]?.label;
    if (!reason) return xml(res, say("Choix invalide.") + `<Redirect>https://${host}/api/voice/incoming</Redirect>`);
    await sql`update calls set reason=${reason} where call_sid=${b.CallSid}`;
  }
  const emps = await sql`select name from employees where active and status='ok' order by id`;
  if (!emps.length) {
    await sql`update calls set state='missed' where call_sid=${b.CallSid}`;
    return xml(res, voicemail(host, c, say, c.unavailable_msg));
  }
  const menu = emps.map((e, i) => `Tapez ${i + 1} pour ${e.name}.`).join(" ");
  xml(res, `<Gather input="dtmf" numDigits="1" timeout="6" action="https://${host}/api/voice/transfer">` +
    say(menu) + `</Gather>` + say(c.goodbye_msg) + `<Hangup/>`);
});
