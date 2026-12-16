const { sql, xml, say, guard } = require("../../lib");
module.exports = guard(async (req, res) => {
  const b = req.body || {};
  await sql`insert into calls(call_sid, from_number) values(${b.CallSid}, ${b.From}) on conflict (call_sid) do nothing`;
  const g = (await sql`select value from settings where key='greeting'`)[0]?.value || "Bienvenue.";
  const r = await sql`select label from reasons order by id`;
  const menu = r.map((x, i) => `Tapez ${i + 1} pour ${x.label}.`).join(" ");
  xml(res,
    `<Gather input="dtmf" numDigits="1" timeout="6" action="https://${req.headers.host}/api/voice/reason">` +
    say(`${g} Quelle est la raison de votre appel ? ${menu}`) + `</Gather>` +
    say("Nous n'avons pas reçu de réponse. Au revoir.") + `<Hangup/>`);
});
