import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
const prisma = new PrismaClient();
async function main() {
  const password = await bcrypt.hash("Jigar@2026", 10);
  await prisma.user.upsert({
    where: { email: "acsjigar@gmail.com" },
    update: {},
    create: { name: "Jigar Chaudhari", email: "acsjigar@gmail.com", password, role: "admin" }
  });
  const months = ["Jan 2026","Feb 2026","Mar 2026","Apr 2026","May 2026","Jun 2026"];
  const data = [
    { mca: 45000, income_tax: 32000, gst: 28000, rbi: 15000, ifsca: 25000, sebi: 12000, rera: 18000 },
    { mca: 52000, income_tax: 35000, gst: 30000, rbi: 18000, ifsca: 30000, sebi: 15000, rera: 22000 },
    { mca: 48000, income_tax: 42000, gst: 35000, rbi: 20000, ifsca: 35000, sebi: 18000, rera: 25000 },
    { mca: 55000, income_tax: 38000, gst: 32000, rbi: 22000, ifsca: 40000, sebi: 20000, rera: 28000 },
    { mca: 60000, income_tax: 45000, gst: 38000, rbi: 25000, ifsca: 45000, sebi: 22000, rera: 30000 },
    { mca: 58000, income_tax: 48000, gst: 40000, rbi: 28000, ifsca: 50000, sebi: 25000, rera: 32000 },
  ];
  for (let i = 0; i < months.length; i++) {
    const d = data[i], total = d.mca + d.income_tax + d.gst + d.rbi + d.ifsca + d.sebi + d.rera;
    await prisma.revenueEntry.upsert({ where: { month: months[i] }, update: { ...d, total }, create: { month: months[i], ...d, total } });
  }
  console.log("Seed complete. Login: acsjigar@gmail.com / Jigar@2026");
}
main().catch(e => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
