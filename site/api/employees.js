const { employees } = require("../lib");
module.exports = (req, res) => {
  if (req.headers.authorization !== `Bearer ${process.env.APP_TOKEN}`)
    return res.status(401).json({ error: "Jeton invalide" });
  res.json(employees().map((e, i) => ({ key: i + 1, name: e.name })));
};
