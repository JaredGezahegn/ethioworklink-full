import { Router } from "express";
import { z } from "zod";
import { requireAuth } from "../middleware/auth.js";
import { findCompanyById, listCompanies, suspendCompany, updateCompanyProfile, updateCompanyStatus, updateCompanySubscription, type CompanyStatus, type SubscriptionPlan } from "../postgres/index.js";

export const companiesRouter = Router();

companiesRouter.get("/", async (req, res) => {
  const data = await listCompanies();
  res.json({ data });
});

companiesRouter.get("/:id", async (req, res) => {
  const data = await findCompanyById(req.params.id);
  if (!data) {
    res.status(404).json({ message: "Company not found" });
    return;
  }
  res.json({ data });
});

const updateProfileSchema = z.object({
  companyName: z.string().optional(),
  ownerName: z.string().optional(),
  category: z.string().optional(),
  location: z.string().optional(),
  description: z.string().optional(),
  profilePicture: z.string().optional(),
});

companiesRouter.patch("/:id", requireAuth, async (req, res) => {
  const parsed = updateProfileSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: "Invalid payload", errors: parsed.error.flatten().fieldErrors });
    return;
  }

  const data = await updateCompanyProfile(req.params.id, parsed.data);
  if (!data) {
    res.status(404).json({ message: "Company not found" });
    return;
  }
  res.json({ data });
});

companiesRouter.patch("/:id/subscription", requireAuth, async (req, res) => {
  const { plan } = req.body;
  if (!["free", "monthly", "sixMonth", "yearly"].includes(plan)) {
    res.status(400).json({ message: "Invalid plan" });
    return;
  }

  const data = await updateCompanySubscription(req.params.id, plan as SubscriptionPlan);
  if (!data) {
    res.status(404).json({ message: "Company not found" });
    return;
  }
  res.json({ data });
});

companiesRouter.patch("/:id/approve", requireAuth, async (req, res) => {
  const data = await updateCompanyStatus(req.params.id, "approved");
  if (!data) {
    res.status(404).json({ message: "Company not found" });
    return;
  }
  res.json({ data });
});

companiesRouter.patch("/:id/suspend", requireAuth, async (req, res) => {
  const data = await suspendCompany(req.params.id);
  if (!data) {
    res.status(404).json({ message: "Company not found" });
    return;
  }
  res.json({ data });
});
