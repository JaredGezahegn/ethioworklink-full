import bcrypt from "bcryptjs";
import { Router } from "express";
import { z } from "zod";
import { createCompany, createUser, findCompanyByEmail, findUserByEmail, type CompanyStatus, type SubscriptionPlan, type UserRole } from "../postgres/index.js";

const registerSeekerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
  location: z.string().optional(),
});

const registerCompanySchema = z.object({
  companyName: z.string().min(2),
  ownerName: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
  category: z.string().min(2),
  location: z.string().min(2),
  description: z.string().min(10),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
});

export const authRouter = Router();

authRouter.post("/register/seeker", async (req, res) => {
  const parsed = registerSeekerSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: "Invalid payload", errors: parsed.error.flatten().fieldErrors });
    return;
  }

  const { name, email, password, location } = parsed.data;

  if (await findUserByEmail(email)) {
    res.status(400).json({ message: "Email already exists" });
    return;
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await createUser({ name, email, passwordHash, role: "seeker", location });
  res.status(201).json({ data: { id: user.id } });
});

authRouter.post("/register/company", async (req, res) => {
  const parsed = registerCompanySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: "Invalid payload", errors: parsed.error.flatten().fieldErrors });
    return;
  }

  const { password, ...companyData } = parsed.data;

  if (await findCompanyByEmail(companyData.email)) {
    res.status(400).json({ message: "Email already exists" });
    return;
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const company = await createCompany({ ...companyData, passwordHash });
  res.status(201).json({ data: { id: company.id } });
});

authRouter.post("/login", async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: "Invalid payload", errors: parsed.error.flatten().fieldErrors });
    return;
  }

  const { email, password } = parsed.data;

  const user = await findUserByEmail(email);
  if (user && await bcrypt.compare(password, user.passwordHash)) {
    if (user.suspended) {
      res.status(403).json({ message: "Account suspended" });
      return;
    }
    // Return fake token, as requested, frontend will persist user
    res.json({ token: "fake-jwt-token", user: { id: user.id, role: user.role } });
    return;
  }

  const company = await findCompanyByEmail(email);
  if (company && await bcrypt.compare(password, company.passwordHash)) {
    if (company.suspended) {
      res.status(403).json({ message: "Company suspended" });
      return;
    }
    res.json({ token: "fake-jwt-token", user: { id: company.id, role: "company" } });
    return;
  }

  res.status(401).json({ message: "Invalid email or password" });
});
