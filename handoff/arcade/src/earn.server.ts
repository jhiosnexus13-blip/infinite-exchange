import { createServerFn } from "@tanstack/react-start";
import { getSql } from "@/lib/db";

const CODE = /^[a-z0-9]{4,12}$/;
const VISITOR = /^[a-z0-9]{8,24}$/;
const ARRIVAL_PAY = 5;
const DAILY_CAP = 40;

export const claimArrival = createServerFn({ method: "POST" })
  .validator((d: { code: string; visitor: string }) => d)
  .handler(async ({ data }) => {
    const code = String(data.code || "").toLowerCase();
    const visitor = String(data.visitor || "").toLowerCase();
    if (!CODE.test(code) || !VISITOR.test(visitor)) return { ok: false as const, pay: 0 };
    const sql = await getSql();
    await sql`insert into earn_codes (code) values (${code}) on conflict (code) do nothing`;
    const today = await sql<{ n: number }>`
      select count(*)::int as n from earn_arrivals
      where code = ${code} and created_at > now() - interval '1 day'`;
    if ((today[0]?.n || 0) >= 8) return { ok: false as const, pay: 0, capped: true };
    const inserted = await sql<{ id: number }>`
      insert into earn_arrivals (code, visitor) values (${code}, ${visitor})
      on conflict (code, visitor) do nothing
      returning id`;
    if (!inserted.length) return { ok: false as const, pay: 0, already: true };
    await sql`update earn_codes set owed = least(owed + ${ARRIVAL_PAY}, claimed + ${DAILY_CAP}), referrals = referrals + 1 where code = ${code}`;
    return { ok: true as const, pay: ARRIVAL_PAY };
  });

export const collectEarnings = createServerFn({ method: "POST" })
  .validator((d: { code: string }) => d)
  .handler(async ({ data }) => {
    const code = String(data.code || "").toLowerCase();
    if (!CODE.test(code)) return { pay: 0, referrals: 0 };
    const sql = await getSql();
    await sql`insert into earn_codes (code) values (${code}) on conflict (code) do nothing`;
    const rows = await sql<{ owed: number; claimed: number; referrals: number }>`
      select owed, claimed, referrals from earn_codes where code = ${code}`;
    const row = rows[0];
    const pay = Math.max(0, (row?.owed || 0) - (row?.claimed || 0));
    if (pay) await sql`update earn_codes set claimed = owed where code = ${code}`;
    return { pay, referrals: row?.referrals || 0 };
  });

export const earnBoard = createServerFn({ method: "GET" }).handler(async () => {
  const sql = await getSql();
  const rows = await sql<{ code: string; referrals: number }>`
    select code, referrals from earn_codes where referrals > 0
    order by referrals desc, created_at asc limit 8`;
  return rows;
});
