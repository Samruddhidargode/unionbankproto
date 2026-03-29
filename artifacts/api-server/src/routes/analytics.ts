import { Router } from "express";
import {
  getTrendsData,
  getRootCauseData,
  getWordCloudData,
  getKnowledgeGraphData,
  generateRegulatoryCSV,
} from "../data/mockData.js";

const router = Router();

router.get("/analytics/trends", (_req, res) => {
  res.json(getTrendsData());
});

router.get("/analytics/rootcause", (_req, res) => {
  res.json(getRootCauseData());
});

router.get("/analytics/wordcloud", (_req, res) => {
  res.json(getWordCloudData());
});

router.get("/analytics/knowledge-graph", (_req, res) => {
  res.json(getKnowledgeGraphData());
});

router.get("/reports/regulatory", (_req, res) => {
  const csv = generateRegulatoryCSV();
  const date = new Date().toISOString().split("T")[0];
  res.setHeader("Content-Type", "text/csv");
  res.setHeader("Content-Disposition", `attachment; filename="RBI_Complaint_Report_${date}.csv"`);
  res.send(csv);
});

export default router;
