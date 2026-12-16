const { sql, xml, esc, cfg, sayc, guard } = require("../../lib");
module.exports = guard(async (req, res) => {
  const b = req.body || {};
  const c = await cfg(), say = sayc(c);
  const emps = await sql`select id, name, number from employees where active and status='ok' order by id`;
  const emp = emps[parseInt(b.Digits, 10) - 1];
  if (!emp) return xml(res, say("Choix invalide.") + `<Hangup/>`);
  const t = Math.min(60, Math.max(5, parseInt(c.ring_timeout, 10) || 20));
  await sql`update calls set employee_id=${emp.id}, state='ringing' where call_sid=${b.CallSid}`;
  xml(res, say(`Je vous mets en relation avec ${emp.name}.`) +
    `<Dial timeout="${t}" answerOnBridge="true" action="https://${req.headers.host}/api/voice/fallback">` +
    `<Number>${esc(emp.number)}</Number></Dial>`);
});
