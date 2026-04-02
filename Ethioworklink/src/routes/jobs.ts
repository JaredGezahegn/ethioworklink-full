import { Router } from "express";
import { z } from "zod";
import { requireAuth } from "../middleware/auth.js";
import {
  createJob,
  createJobApplication,
  deleteJob,
  getApplicationsByCompany,
  getApplicationsBySeeker,
  getJobById,
  listJobs,
  updateApplicationStatus,
  updateJob,
  type ApplicationStatus
} from "../postgres/index.js";

export const jobsRouter = Router();

const createJobSchema = z.object({
  title: z.string().min(2),
  companyId: z.string(),
  companyName: z.string(),
  location: z.string(),
  salary: z.string(),
  description: z.string(),
  requirements: z.string().optional()
});

// --- Applications ---

const createApplicationSchema = z.object({
  jobId: z.string(),
  jobTitle: z.string(),
  seekerId: z.string(),
  seekerName: z.string(),
  seekerEmail: z.string().email(),
  companyId: z.string(),
  coverLetter: z.string().optional()
});

jobsRouter.get("/applications", requireAuth, async (req, res) => {
  const { seekerId, companyId } = req.query;
  
  let data: any[] = [];
  if (seekerId) {
    data = await getApplicationsBySeeker(seekerId as string);
  } else if (companyId) {
    data = await getApplicationsByCompany(companyId as string);
  }
  res.json({ data });
});

// --- Jobs ---

jobsRouter.get("/", async (req, res) => {
  const data = await listJobs();
  res.json({ data });
});

jobsRouter.get("/:id", async (req, res) => {
  const data = await getJobById(req.params.id);
  if (!data) {
    res.status(404).json({ message: "Job not found" });
    return;
  }
  res.json({ data });
});

jobsRouter.post("/", requireAuth, async (req, res) => {
  const parsed = createJobSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: "Invalid payload", errors: parsed.error.flatten().fieldErrors });
    return;
  }

  const data = await createJob(parsed.data);
  res.status(201).json({ data });
});

const updateJobSchema = z.object({
  title: z.string().optional(),
  location: z.string().optional(),
  salary: z.string().optional(),
  description: z.string().optional(),
  requirements: z.string().optional()
});

jobsRouter.put("/:id", requireAuth, async (req, res) => {
  const parsed = updateJobSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: "Invalid payload", errors: parsed.error.flatten().fieldErrors });
    return;
  }

  const data = await updateJob(req.params.id, parsed.data);
  if (!data) {
    res.status(404).json({ message: "Job not found" });
    return;
  }
  res.json({ data });
});

jobsRouter.delete("/:id", requireAuth, async (req, res) => {
  const success = await deleteJob(req.params.id);
  if (!success) {
    res.status(404).json({ message: "Job not found" });
    return;
  }
  res.status(204).end();
});


jobsRouter.post("/:id/apply", requireAuth, async (req, res) => {
  const parsed = createApplicationSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: "Invalid payload", errors: parsed.error.flatten().fieldErrors });
    return;
  }

  const data = await createJobApplication(parsed.data);
  res.status(201).json({ data });
});

jobsRouter.patch("/applications/:id/status", requireAuth, async (req, res) => {
  const { status } = req.body;
  if (!["applied", "reviewing", "accepted", "rejected"].includes(status)) {
    res.status(400).json({ message: "Invalid status" });
    return;
  }

  const data = await updateApplicationStatus(req.params.id, status as ApplicationStatus);
  if (!data) {
    res.status(404).json({ message: "Application not found" });
    return;
  }
  res.json({ data });
});
