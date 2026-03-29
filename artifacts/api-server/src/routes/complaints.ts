import { Router } from "express";
import {
  CreateComplaintBody,
  RespondToComplaintBody,
  EscalateComplaintBody,
  GetComplaintParams,
  RespondToComplaintParams,
  EscalateComplaintParams,
} from "@workspace/api-zod";
import {
  getComplaints,
  getComplaintDetail,
  createComplaintFromInput,
  respondToComplaint,
  escalateComplaint,
  getAuditLog,
} from "../data/mockData.js";

const router = Router();

router.get("/complaints", (_req, res) => {
  res.json(getComplaints());
});

router.post("/complaints", (req, res) => {
  const body = CreateComplaintBody.parse(req.body);
  const complaint = createComplaintFromInput(
    body.channel,
    body.text,
    body.customerId,
    body.subChannel ?? undefined,
    body.refId ?? undefined,
    body.metadata as Record<string, unknown> ?? undefined
  );
  res.status(201).json(complaint);
});

router.get("/complaints/:id", (req, res) => {
  const { id } = GetComplaintParams.parse(req.params);
  const detail = getComplaintDetail(id);
  if (!detail) {
    res.status(404).json({ error: "Complaint not found" });
    return;
  }
  res.json(detail);
});

router.post("/complaints/:id/respond", (req, res) => {
  const { id } = RespondToComplaintParams.parse(req.params);
  const body = RespondToComplaintBody.parse(req.body);
  const complaint = respondToComplaint(id, body.response, body.action);
  if (!complaint) {
    res.status(404).json({ error: "Complaint not found" });
    return;
  }
  res.json(complaint);
});

router.post("/complaints/:id/escalate", (req, res) => {
  const { id } = EscalateComplaintParams.parse(req.params);
  const body = EscalateComplaintBody.parse(req.body);
  const complaint = escalateComplaint(id, body.team, body.reason);
  if (!complaint) {
    res.status(404).json({ error: "Complaint not found" });
    return;
  }
  res.json(complaint);
});

router.get("/audit-log", (_req, res) => {
  res.json(getAuditLog());
});

export default router;
