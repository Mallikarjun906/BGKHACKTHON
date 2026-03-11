const express = require("express");
const r = express.Router();
const { domains, rolesByDomain, generateRoadmap } = require("../utils/roadmapData");
const { protect } = require("../middleware/authMiddleware");
const { isStudent } = require("../middleware/roleMiddleware");
r.get("/domains", (req, res) => res.json({ success: true, data: domains }));
r.get("/roles/:domain", (req, res) => {
  const roles = rolesByDomain[req.params.domain];
  if (!roles) return res.status(404).json({ success: false, message: "Domain not found." });
  res.json({ success: true, data: roles });
});
r.get("/plan/:role", (req, res) => {
  const { domain } = req.query;
  if (!domain) return res.status(400).json({ success: false, message: "domain query required." });
  const plan = generateRoadmap(domain, req.params.role);
  if (!plan) return res.status(404).json({ success: false, message: "Plan not found." });
  res.json({ success: true, data: plan });
});
module.exports = r;
