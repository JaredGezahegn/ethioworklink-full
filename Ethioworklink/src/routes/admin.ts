import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { query } from "../postgres/db.js";

export const adminRouter = Router();

adminRouter.get("/stats", requireAuth, async (_req, res) => {
  const usersCo = await query(`SELECT COUNT(*) as count FROM users WHERE role != 'admin'`);
  const companiesCo = await query(`SELECT COUNT(*) as count FROM companies`);
  const servicesCo = await query(`SELECT COUNT(*) as count FROM services`);
  const jobsCo = await query(`SELECT COUNT(*) as count FROM jobs`);

  res.json({
    data: {
      totalUsers: Number(usersCo.rows[0].count),
      totalCompanies: Number(companiesCo.rows[0].count),
      totalServices: Number(servicesCo.rows[0].count),
      totalJobs: Number(jobsCo.rows[0].count),
    }
  });
});
