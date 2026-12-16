const { sql } = require("../lib");
module.exports = async (req, res) => {
  const t = (req.headers.authorization || "").replace("Bearer ", "");
  const me = t ? (await sql`select id, name, status from employees where token=${t} and active`)[0] : null;
  if (!me) return res.status(401).json({ error: "Jeton invalide" });
  const s = req.body && req.body.status;
  if (req.method === "POST" && ["ok", "pause", "off"].includes(s)) {
    await sql`update employees set status=${s} where id=${me.id}`;
    me.status = s;
  }
  const calls = await sql`select id, from_number, reason, state, created_at from calls
    where state in ('waiting','ringing') and created_at > now() - interval '10 minutes'
    and (employee_id is null or employee_id=${me.id}) order by id desc limit 10`;
  const recent = await sql`select from_number, reason, state, created_at from calls
    where employee_id=${me.id} order by id desc limit 10`;
  res.json({ me, calls, recent });
};
