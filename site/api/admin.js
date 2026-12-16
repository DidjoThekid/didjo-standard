const { sql } = require("../lib");
module.exports = async (req, res) => {
  const pw = process.env.ADMIN_PASSWORD;
  if (!pw || req.headers.authorization !== `Bearer ${pw}`) return res.status(401).json({ error: "Mot de passe invalide" });
  const b = req.body || {};
  if (req.method === "POST") {
    switch (b.action) {
      case "addEmployee":
        if (!b.name || !/^\+\d{8,15}$/.test(b.number || "")) return res.status(400).json({ error: "Nom ou numéro invalide (format +33742859644)" });
        await sql`insert into employees(name, number) values(${b.name}, ${b.number})`; break;
      case "delEmployee": await sql`delete from employees where id=${+b.id}`; break;
      case "setGreeting":
        await sql`insert into settings(key, value) values('greeting', ${b.value || ""}) on conflict (key) do update set value=excluded.value`; break;
      case "addReason": if (b.label) await sql`insert into reasons(label) values(${b.label})`; break;
      case "delReason": await sql`delete from reasons where id=${+b.id}`; break;
    }
  }
  res.json({
    employees: await sql`select id, name, number, status, token from employees order by id`,
    greeting: (await sql`select value from settings where key='greeting'`)[0]?.value || "",
    reasons: await sql`select id, label from reasons order by id`,
    calls: await sql`select c.from_number, c.reason, c.state, c.created_at, e.name as employee
      from calls c left join employees e on e.id=c.employee_id order by c.id desc limit 30`,
  });
};
