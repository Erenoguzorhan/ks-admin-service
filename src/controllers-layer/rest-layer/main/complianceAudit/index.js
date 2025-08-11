const express = require("express");

// ComplianceAudit Db Object Rest Api Router
const complianceAuditRouter = express.Router();

// add ComplianceAudit controllers

// getComplianceAudit controller
complianceAuditRouter.get(
  "/complianceaudits/:complianceAuditId",
  require("./get-complianceaudit"),
);
// createComplianceAudit controller
complianceAuditRouter.post(
  "/complianceaudits",
  require("./create-complianceaudit"),
);
// updateComplianceAudit controller
complianceAuditRouter.patch(
  "/complianceaudits/:complianceAuditId",
  require("./update-complianceaudit"),
);
// deleteComplianceAudit controller
complianceAuditRouter.delete(
  "/complianceaudits/:complianceAuditId",
  require("./delete-complianceaudit"),
);
// listComplianceAudits controller
complianceAuditRouter.get(
  "/complianceaudits",
  require("./list-complianceaudits"),
);

module.exports = complianceAuditRouter;
