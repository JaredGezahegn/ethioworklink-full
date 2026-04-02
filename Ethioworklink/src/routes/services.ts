import { Router } from "express";
import { z } from "zod";
import { requireAuth, type AuthenticatedRequest } from "../middleware/auth.js";
import {
  createReview,
  createService,
  createServiceRequest,
  deleteService,
  getRequestsByCompany,
  getRequestsBySeeker,
  getReviewsByService,
  getServiceById,
  listServiceRequests,
  listServices,
  markRequestAsRead,
  searchServices,
  updateRequestStatus,
  updateService,
  type RequestStatus
} from "../postgres/index.js";

export const servicesRouter = Router();

// --- Service Requests ---

const createServiceRequestSchema = z.object({
  serviceId: z.string(),
  serviceName: z.string(),
  seekerId: z.string(),
  seekerName: z.string(),
  companyId: z.string(),
  companyName: z.string(),
  message: z.string().optional(),
  description: z.string().optional()
});

servicesRouter.get("/requests", requireAuth, async (req: AuthenticatedRequest, res) => {
  const { seekerId, companyId } = req.query;
  
  let data;
  if (seekerId) {
    data = await getRequestsBySeeker(seekerId as string);
  } else if (companyId) {
    data = await getRequestsByCompany(companyId as string);
  } else {
    data = await listServiceRequests(); // Admin or full list
  }
  res.json({ data });
});

// --- Services ---

servicesRouter.get("/", async (req, res) => {
  const { keyword, location, category } = req.query;
  
  if (keyword || location || category) {
    const data = await searchServices(
      keyword as string, 
      location as string, 
      category as string
    );
    res.json({ data });
  } else {
    const data = await listServices();
    res.json({ data });
  }
});

const createServiceSchema = z.object({
  title: z.string().min(3),
  category: z.string().min(2),
  location: z.string().min(2),
  companyId: z.string().min(1),
  companyName: z.string().min(1),
  description: z.string(),
  price: z.string().optional(),
  photos: z.array(z.string()).optional(),
  clientName: z.string().optional(),
  completedDate: z.string().optional()
});

servicesRouter.post("/", requireAuth, async (req: AuthenticatedRequest, res) => {
  const parsed = createServiceSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      message: "Invalid payload",
      errors: parsed.error.flatten().fieldErrors
    });
    return;
  }

  const newService = await createService(parsed.data);
  res.status(201).json({ data: newService });
});

servicesRouter.get("/:id", async (req, res) => {
  const data = await getServiceById(req.params.id);
  if (!data) {
    res.status(404).json({ message: "Service not found" });
    return;
  }
  res.json({ data });
});

const updateServiceSchema = z.object({
  title: z.string().optional(),
  category: z.string().optional(),
  location: z.string().optional(),
  description: z.string().optional(),
  price: z.string().optional(),
  photos: z.array(z.string()).optional(),
  clientName: z.string().optional(),
  completedDate: z.string().optional()
});

servicesRouter.put("/:id", requireAuth, async (req, res) => {
  const parsed = updateServiceSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: "Invalid payload", errors: parsed.error.flatten().fieldErrors });
    return;
  }

  const data = await updateService(req.params.id, parsed.data);
  if (!data) {
    res.status(404).json({ message: "Service not found" });
    return;
  }
  res.json({ data });
});

servicesRouter.delete("/:id", requireAuth, async (req, res) => {
  const success = await deleteService(req.params.id);
  if (!success) {
    res.status(404).json({ message: "Service not found" });
    return;
  }
  res.status(204).end();
});

// --- Reviews ---

const createReviewSchema = z.object({
  userId: z.string(),
  userName: z.string(),
  rating: z.number().min(1).max(5),
  comment: z.string()
});

servicesRouter.get("/:id/reviews", async (req, res) => {
  const data = await getReviewsByService(req.params.id);
  res.json({ data });
});

servicesRouter.post("/:id/reviews", requireAuth, async (req, res) => {
  const parsed = createReviewSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: "Invalid payload", errors: parsed.error.flatten().fieldErrors });
    return;
  }

  const data = await createReview({
    serviceId: req.params.id,
    ...parsed.data
  });
  res.status(201).json({ data });
});


servicesRouter.post("/requests", requireAuth, async (req: AuthenticatedRequest, res) => {
  const parsed = createServiceRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      message: "Invalid payload",
      errors: parsed.error.flatten().fieldErrors
    });
    return;
  }

  const newRequest = await createServiceRequest(parsed.data);
  res.status(201).json({ data: newRequest });
});

servicesRouter.patch("/requests/:id/status", requireAuth, async (req, res) => {
  const { status } = req.body;
  if (!["pending", "accepted", "rejected", "completed"].includes(status)) {
    res.status(400).json({ message: "Invalid status" });
    return;
  }

  const data = await updateRequestStatus(req.params.id, status as RequestStatus);
  if (!data) {
    res.status(404).json({ message: "Service request not found" });
    return;
  }
  res.json({ data });
});

servicesRouter.patch("/requests/:id/read", requireAuth, async (req, res) => {
  const data = await markRequestAsRead(req.params.id);
  if (!data) {
    res.status(404).json({ message: "Service request not found" });
    return;
  }
  res.json({ data });
});
