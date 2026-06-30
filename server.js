import dotenv from 'dotenv';
dotenv.config();
import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import { PrismaClient } from '@prisma/client';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const prisma = new PrismaClient();
const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'jca-secret-key-2026';

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

const storage = multer.diskStorage({
  destination: (req, file, cb) => { cb(null, 'uploads/'); },
  filename: (req, file, cb) => { const u = Date.now() + '-' + Math.round(Math.random()*1e9); cb(null, u + '-' + file.originalname); }
});
const upload = multer({ storage, limits: { fileSize: 10*1024*1024 } });

function auth(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'No token' });
  try { req.user = jwt.verify(token, JWT_SECRET); next(); }
  catch { res.status(401).json({ error: 'Invalid token' }); }
}

// Blog posts
const blogPosts = [
  { id: "b1", title: "MCA Introduces New Beneficial Ownership Reporting Requirements", excerpt: "The MCA has introduced significant changes to beneficial ownership reporting that every company must comply with.", content: "The Ministry of Corporate Affairs (MCA) has introduced significant amendments to the Companies (Significant Beneficial Owners) Rules, 2018...", category: "MCA", author: "Jigar Chaudhari", date: "2026-06-28", readTime: "5 min", tags: ["MCA", "SBO", "Compliance"] },
  { id: "b2", title: "Understanding IFSCA Regulations for Investment Advisors", excerpt: "A comprehensive guide to IFSCA regulations governing investment advisory services in IFSC.", content: "The International Financial Services Centres Authority (IFSCA) has established a comprehensive regulatory framework...", category: "IFSCA", author: "Jigar Chaudhari", date: "2026-06-25", readTime: "7 min", tags: ["IFSCA", "Investment Advisory", "GIFT City"] },
  { id: "b3", title: "GST Annual Return: Key Changes for FY 2025-26", excerpt: "Important updates to GSTR-9 and GSTR-9C that taxpayers need to know before filing.", content: "The GST Council has introduced several changes to the annual return filing process...", category: "GST", author: "CA Rahul Mehta", date: "2026-06-22", readTime: "6 min", tags: ["GST", "GSTR-9", "Annual Return"] },
  { id: "b4", title: "RERA Compliance Checklist for Real Estate Developers", excerpt: "Essential compliance requirements every real estate developer must follow under RERA.", content: "The Real Estate (Regulation and Development) Act mandates specific compliance requirements...", category: "RERA", author: "Neha Gupta", date: "2026-06-20", readTime: "8 min", tags: ["RERA", "Real Estate", "Compliance"] },
  { id: "b5", title: "Income Tax Filing Deadline Extended: What You Need to Know", excerpt: "CBDT extends the due date for ITR filing. Key implications for taxpayers.", content: "The Central Board of Direct Taxes has extended the due date for filing income tax returns...", category: "Income Tax", author: "Jigar Chaudhari", date: "2026-06-18", readTime: "4 min", tags: ["Income Tax", "ITR", "CBDT"] },
  { id: "b6", title: "RBI Updates Foreign Investment Reporting Norms", excerpt: "New guidelines for FLA return and foreign investment compliance.", content: "The Reserve Bank of India has updated the Foreign Liabilities and Assets (FLA) return filing requirements...", category: "RBI", author: "Amit Desai", date: "2026-06-15", readTime: "6 min", tags: ["RBI", "FLA", "Foreign Investment"] },
  { id: "b7", title: "SEBI's New Framework for Investment Advisers", excerpt: "Analysis of SEBI's updated regulations for registered investment advisers.", content: "SEBI has introduced a revised regulatory framework for investment advisers...", category: "SEBI", author: "Jigar Chaudhari", date: "2026-06-12", readTime: "5 min", tags: ["SEBI", "Investment Adviser", "Regulations"] },
  { id: "b8", title: "LLP Annual Compliance: Forms and Due Dates", excerpt: "Complete guide to annual compliance requirements for Limited Liability Partnerships.", content: "Every LLP registered in India must file annual returns and statements with the MCA...", category: "MCA", author: "Priya Sharma", date: "2026-06-10", readTime: "6 min", tags: ["MCA", "LLP", "Annual Compliance"] },
  { id: "b9", title: "Section 12A & 80G Registration for Trusts: Updated Process", excerpt: "Step-by-step guide to obtaining tax exemptions for charitable trusts.", content: "The process for registering trusts and institutions under Section 12A and 80G has been streamlined...", category: "Income Tax", author: "Jigar Chaudhari", date: "2026-06-08", readTime: "7 min", tags: ["Income Tax", "Trust", "12A", "80G"] },
  { id: "b10", title: "GIFT City: Tax Incentives for IFSC Units", excerpt: "Detailed analysis of tax benefits available to units operating in GIFT IFSC.", content: "Units operating within GIFT IFSC enjoy significant tax incentives...", category: "IFSCA", author: "Amit Desai", date: "2026-06-05", readTime: "8 min", tags: ["IFSCA", "GIFT City", "Tax Incentives"] },
  { id: "b11", title: "TDS Compliance: Common Mistakes and How to Avoid Them", excerpt: "Practical guide to TDS compliance covering common errors faced by deductors.", content: "Tax Deducted at Source (TDS) compliance remains a challenge for many businesses...", category: "Income Tax", author: "CA Rahul Mehta", date: "2026-06-02", readTime: "6 min", tags: ["Income Tax", "TDS", "Compliance"] },
  { id: "b12", title: "Startup India: MCA Benefits and Registration Process", excerpt: "How startups can benefit from MCA's Startup India initiative.", content: "The Startup India initiative offers numerous benefits including self-certification compliance...", category: "MCA", author: "Jigar Chaudhari", date: "2026-05-28", readTime: "5 min", tags: ["MCA", "Startup India", "DPIIT"] }
];

// Auth
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'Email and password required' });
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return res.status(401).json({ error: 'Invalid credentials' });
  const valid = await bcrypt.compare(password, user.password);
  if (!valid) return res.status(401).json({ error: 'Invalid credentials' });
  const token = jwt.sign({ id: user.id, email: user.email, name: user.name, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
  res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
});
app.get('/api/auth/me', auth, async (req, res) => {
  const user = await prisma.user.findUnique({ where: { id: req.user.id }, select: { id: true, name: true, email: true, role: true } });
  res.json(user);
});

// Clients
app.get('/api/clients', auth, async (req, res) => {
  const clients = await prisma.client.findMany({ orderBy: { createdAt: 'desc' }, include: { _count: { select: { filings: true, documents: true } } } });
  res.json(clients);
});
app.get('/api/clients/:id', auth, async (req, res) => {
  const client = await prisma.client.findUnique({ where: { id: req.params.id }, include: { filings: true, documents: true } });
  if (!client) return res.status(404).json({ error: 'Not found' });
  res.json(client);
});
app.post('/api/clients', auth, async (req, res) => {
  const client = await prisma.client.create({ data: req.body });
  await prisma.activity.create({ data: { type: 'client_added', description: `New client "${client.name}" added`, clientId: client.id, clientName: client.name } });
  res.json(client);
});
app.put('/api/clients/:id', auth, async (req, res) => { res.json(await prisma.client.update({ where: { id: req.params.id }, data: req.body })); });
app.delete('/api/clients/:id', auth, async (req, res) => { await prisma.client.delete({ where: { id: req.params.id } }); res.json({ success: true }); });

// Filings
app.get('/api/filings', auth, async (req, res) => {
  const where = {}; if (req.query.law) where.law = req.query.law; if (req.query.status) where.status = req.query.status; if (req.query.clientId) where.clientId = req.query.clientId;
  res.json(await prisma.filing.findMany({ where, orderBy: { dueDate: 'asc' } }));
});
app.post('/api/filings', auth, async (req, res) => {
  const filing = await prisma.filing.create({ data: req.body });
  await prisma.activity.create({ data: { type: 'filing_created', description: `Filing "${filing.formName}" created for ${filing.clientName}`, clientId: filing.clientId, clientName: filing.clientName, filingId: filing.id } });
  res.json(filing);
});
app.put('/api/filings/:id', auth, async (req, res) => { res.json(await prisma.filing.update({ where: { id: req.params.id }, data: req.body })); });
app.delete('/api/filings/:id', auth, async (req, res) => { await prisma.filing.delete({ where: { id: req.params.id } }); res.json({ success: true }); });

// Documents
app.get('/api/documents', auth, async (req, res) => {
  res.json(await prisma.document.findMany({ where: req.query.clientId ? { clientId: req.query.clientId } : {}, orderBy: { uploadedAt: 'desc' } }));
});
app.post('/api/documents', auth, upload.single('file'), async (req, res) => {
  const doc = await prisma.document.create({ data: { clientId: req.body.clientId, filingId: req.body.filingId || null, name: req.body.name || req.file.originalname, filename: req.file.filename, path: req.file.path, size: `${(req.file.size/1024).toFixed(0)} KB`, type: req.file.mimetype, law: req.body.law || null, uploadedAt: new Date().toISOString().split('T')[0] } });
  res.json(doc);
});
app.delete('/api/documents/:id', auth, async (req, res) => { await prisma.document.delete({ where: { id: req.params.id } }); res.json({ success: true }); });

// Revenue
app.get('/api/revenue', auth, async (req, res) => { res.json(await prisma.revenueEntry.findMany({ orderBy: { month: 'asc' } })); });
app.post('/api/revenue', auth, async (req, res) => {
  const d = req.body; d.total = (d.mca||0)+(d.income_tax||0)+(d.gst||0)+(d.rbi||0)+(d.ifsca||0)+(d.sebi||0)+(d.rera||0);
  res.json(await prisma.revenueEntry.upsert({ where: { month: d.month }, update: d, create: d }));
});

// Dashboard
app.get('/api/dashboard/stats', auth, async (req, res) => {
  const [totalClients, activeFilings, pendingFilings, overdueFilings, revenueAgg, filingsDueThisWeek] = await Promise.all([
    prisma.client.count(), prisma.filing.count(), prisma.filing.count({ where: { status: 'pending' } }),
    prisma.filing.count({ where: { status: 'overdue' } }), prisma.revenueEntry.aggregate({ _sum: { total: true } }),
    prisma.filing.count({ where: { dueDate: { lte: new Date(Date.now()+7*24*60*60*1000).toISOString().split('T')[0] }, status: { in: ['pending','in_progress'] } } })
  ]);
  const currentMonth = new Date().toISOString().slice(0,7);
  const currentRevenue = await prisma.revenueEntry.findUnique({ where: { month: currentMonth } });
  res.json({ totalClients, activeFilings, pendingFilings, revenueThisMonth: currentRevenue?.total||0, filingsDueThisWeek, overdueFilings, totalRevenue: revenueAgg._sum.total||0 });
});
app.get('/api/activities', auth, async (req, res) => { res.json(await prisma.activity.findMany({ orderBy: { createdAt: 'desc' }, take: 50 })); });

// Blog (public)
app.get('/api/blog', (req, res) => res.json(blogPosts));
app.get('/api/blog/:id', (req, res) => { const p = blogPosts.find(x => x.id === req.params.id); if (!p) return res.status(404).json({ error: 'Not found' }); res.json(p); });

// Serve frontend
app.use(express.static(path.join(__dirname, 'dist')));
app.get('*', (req, res) => { res.sendFile(path.join(__dirname, 'dist', 'index.html')); });

app.listen(PORT, () => console.log(`JCA Server on port ${PORT}`));
