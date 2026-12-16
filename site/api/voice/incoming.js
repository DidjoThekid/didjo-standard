const { sql, xml, cfg, sayc, isOpen, voicemail, guard } = require("../../lib");
module.exports = guard(async (req, res) => {
  const b = req.body || {}, host = req.headers.host;
  const c = await cfg(), say = sayc(c);
  await sql`insert into calls(call_sid, from_number) values(${b.CallSid}, ${b.From}) on conflict (call_sid) do nothing`;
  if (!isOpen(c)) {
    await sql`update calls set state='missed' where call_sid=${b.CallSid}`;
    return xml(res, voicemail(host, c, say, c.closed_msg));
  }
  const r = await sql`select label from reasons order by id`;
  if (!r.length) return xml(res, say(c.greeting) + `<Redirect>https://${host}/api/voice/reason?skip=1</Redirect>`);
  const menu = r.map((x, i) => `Tapez ${i + 1} pour ${x.label}.`).join(" ");
  xml(res, `<Gather input="dtmf" numDigits="1" timeout="6" action="https://${host}/api/voice/reason">` +
    say(`${c.greeting} ${c.ask_reason} ${menu}`) + `</Gather>` + say(c.goodbye_msg) + `<Hangup/>`);
});
