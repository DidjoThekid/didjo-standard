const { sql, xml, cfg, sayc, voicemail, guard } = require("../../lib");
module.exports = guard(async (req, res) => {
  const b = req.body || {};
  if (b.DialCallStatus === "completed") {
    await sql`update calls set state='done' where call_sid=${b.CallSid}`;
    return xml(res, `<Hangup/>`);
  }
  const c = await cfg();
  await sql`update calls set state='missed' where call_sid=${b.CallSid}`;
  xml(res, voicemail(req.headers.host, c, sayc(c), c.unavailable_msg));
});
