const { employees, xml, say, esc } = require("../../lib");
module.exports = (req, res) => {
  const emps = employees();
  const choice = parseInt((req.body && req.body.Digits) || "", 10) - 1;
  const emp = emps[choice];
  if (!emp) return xml(res, say("Choix invalide.") + `<Redirect>https://${req.headers.host}/api/voice/incoming</Redirect>`);
  xml(res,
    say(`Je vous mets en relation avec ${emp.name}.`) +
    `<Dial timeout="20" answerOnBridge="true" action="https://${req.headers.host}/api/voice/fallback">` +
    `<Number>${esc(emp.number)}</Number></Dial>`);
};
