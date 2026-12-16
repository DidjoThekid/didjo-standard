const { employees, xml, say } = require("../../lib");
module.exports = (req, res) => {
  const emps = employees();
  const menu = emps.map((e, i) => `Tapez ${i + 1} pour ${e.name}.`).join(" ");
  const greeting = process.env.GREETING || "Bienvenue.";
  xml(res,
    `<Gather input="dtmf" numDigits="1" timeout="6" action="https://${req.headers.host}/api/voice/menu">` +
    say(`${greeting} ${menu}`) + `</Gather>` +
    say("Nous n'avons pas reçu de réponse. Au revoir.") + `<Hangup/>`);
};
