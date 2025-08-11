module.exports = (headers) => {
  // ComplianceAudit Db Object Rest Api Router
  const complianceAuditMcpRouter = [];
  // getComplianceAudit controller
  complianceAuditMcpRouter.push(require("./get-complianceaudit")(headers));
  // createComplianceAudit controller
  complianceAuditMcpRouter.push(require("./create-complianceaudit")(headers));
  // updateComplianceAudit controller
  complianceAuditMcpRouter.push(require("./update-complianceaudit")(headers));
  // deleteComplianceAudit controller
  complianceAuditMcpRouter.push(require("./delete-complianceaudit")(headers));
  // listComplianceAudits controller
  complianceAuditMcpRouter.push(require("./list-complianceaudits")(headers));
  return complianceAuditMcpRouter;
};
