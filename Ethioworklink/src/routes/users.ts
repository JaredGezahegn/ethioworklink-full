import { Router } from "express";
import { requireAuth, type AuthenticatedRequest } from "../middleware/auth.js";
import { activateUser, listUsers, suspendUser } from "../postgres/index.js";

export const usersRouter = Router();

usersRouter.get("/me", requireAuth, (req: AuthenticatedRequest, res) => {
  res.json({
    uid: req.user?.uid,
    email: req.user?.email,
    name: req.user?.name
  });
});

usersRouter.get("/", requireAuth, async (req, res) => {
  // Assume admin check here if we had full JWT
  const users = await listUsers();
  res.json({ data: users });
});

usersRouter.patch("/:id/suspend", requireAuth, async (req, res) => {
  const user = await suspendUser(req.params.id);
  if (!user) {
    res.status(404).json({ message: "User not found" });
    return;
  }
  res.json({ data: user });
});

usersRouter.patch("/:id/activate", requireAuth, async (req, res) => {
  const user = await activateUser(req.params.id);
  if (!user) {
    res.status(404).json({ message: "User not found" });
    return;
  }
  res.json({ data: user });
});
