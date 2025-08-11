const utils = require("./utils");

module.exports = {
  dbGetComplianceaudit: require("./dbGetComplianceaudit"),
  dbCreateComplianceaudit: require("./dbCreateComplianceaudit"),
  dbUpdateComplianceaudit: require("./dbUpdateComplianceaudit"),
  dbDeleteComplianceaudit: require("./dbDeleteComplianceaudit"),
  dbListComplianceaudits: require("./dbListComplianceaudits"),
  createComplianceAudit: utils.createComplianceAudit,
  getIdListOfComplianceAuditByField: utils.getIdListOfComplianceAuditByField,
  getComplianceAuditById: utils.getComplianceAuditById,
  getComplianceAuditAggById: utils.getComplianceAuditAggById,
  getComplianceAuditListByQuery: utils.getComplianceAuditListByQuery,
  getComplianceAuditStatsByQuery: utils.getComplianceAuditStatsByQuery,
  getComplianceAuditByQuery: utils.getComplianceAuditByQuery,
  updateComplianceAuditById: utils.updateComplianceAuditById,
  updateComplianceAuditByIdList: utils.updateComplianceAuditByIdList,
  updateComplianceAuditByQuery: utils.updateComplianceAuditByQuery,
  deleteComplianceAuditById: utils.deleteComplianceAuditById,
  deleteComplianceAuditByQuery: utils.deleteComplianceAuditByQuery,
};
