const { sql, DEF, cfg } = require("../lib");
const S3 = ["ok", "pause", "off"], OST = ["new", "processing", "done", "cancelled"], NUM = /^\+\d{8,15}$/;
const bad = (res, m) => res.status(400).json({ error: m });
module.exports = async (req, res) => {
  const pw = process.env.ADMIN_PASSWORD;
  if (!pw || req.headers.authorization !== `Bearer ${pw}`) return res.status(401).json({ error: "Mot de passe invalide" });
  const b = req.body || {};
  if (req.method === "POST") {
    switch (b.action) {
      case "addEmployee":
        if (!b.name || !NUM.test(b.number || "")) return bad(res, "Nom ou numéro invalide (format +33742859644)");
        await sql`insert into employees(name, number) values(${b.name}, ${b.number})`; break;
      case "updateEmployee":
        if (!b.name || !NUM.test(b.number || "") || !S3.includes(b.status)) return bad(res, "Nom, numéro ou statut invalide");
        await sql`update employees set name=${b.name}, number=${b.number}, status=${b.status}, active=${!!b.active} where id=${+b.id}`; break;
      case "resetToken": await sql`update employees set token=gen_random_uuid()::text where id=${+b.id}`; break;
      case "delEmployee": await sql`delete from employees where id=${+b.id}`; break;
      case "addReason": if (b.label) await sql`insert into reasons(label) values(${b.label})`; break;
      case "updateReason": if (b.label) await sql`update reasons set label=${b.label} where id=${+b.id}`; break;
      case "delReason": await sql`delete from reasons where id=${+b.id}`; break;
      case "saveSettings":
        for (const k of Object.keys(DEF)) if (b.values && k in b.values) {
          const v = String(b.values[k]).slice(0, 500);
          await sql`insert into settings(key, value) values(${k}, ${v}) on conflict (key) do update set value=excluded.value`;
        } break;
      case "delCall": await sql`delete from calls where id=${+b.id}`; break;
      case "clearCalls": await sql`delete from calls`; break;
      case "delVoicemail": await sql`delete from voicemails where id=${+b.id}`; break;
      case "addOrder":
        if (!b.customer) return bad(res, "Nom du client requis");
        await sql`insert into orders(customer, phone, details, amount) values(${b.customer}, ${b.phone || ""}, ${b.details || ""}, ${+b.amount || 0})`; break;
      case "updateOrder":
        if (!OST.includes(b.status)) return bad(res, "Statut invalide");
        await sql`update orders set status=${b.status} where id=${+b.id}`; break;
      case "delOrder": await sql`delete from orders where id=${+b.id}`; break;
      default: return bad(res, "Action inconnue");
    }
  }
  res.json({
    employees: await sql`select id, name, number, status, active, token from employees order by id`,
    settings: await cfg(),
    reasons: await sql`select id, label from reasons order by id`,
    calls: await sql`select c.id, c.from_number, c.reason, c.state, c.created_at, e.name as employee
      from calls c left join employees e on e.id=c.employee_id order by c.id desc limit 100`,
    voicemails: await sql`select id, from_number, url, duration, created_at from voicemails order by id desc limit 50`,
    orders: await sql`select id, customer, phone, details, amount, status, created_at from orders order by id desc limit 100`,
  });
};
