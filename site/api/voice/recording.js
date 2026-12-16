const { sql, guard } = require("../../lib");
// Twilio appelle cette adresse quand un message vocal est prêt
module.exports = guard(async (req, res) => {
  const b = req.body || {};
  if (/^https:\/\//.test(b.RecordingUrl || "")) {
    await sql`insert into voicemails(call_sid, from_number, url, duration)
      values(${b.CallSid}, (select from_number from calls where call_sid=${b.CallSid}), ${b.RecordingUrl + ".mp3"}, ${parseInt(b.RecordingDuration, 10) || 0})`;
  }
  res.status(200).end();
});
