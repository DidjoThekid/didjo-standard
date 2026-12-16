const { xml, say } = require("../../lib");
module.exports = (req, res) => {
  const status = (req.body && req.body.DialCallStatus) || "";
  if (status === "completed") return xml(res, `<Hangup/>`);
  xml(res, say("Votre correspondant n'est pas disponible. Laissez un message après le bip.") +
    `<Record maxLength="120" playBeep="true"/>` + say("Merci, au revoir."));
};
