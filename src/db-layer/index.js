const mainFunctions = require("./main");

module.exports = {
  // main Database
  // RegistrationPolicy Db Object
  dbGetRegistrationpolicy: mainFunctions.dbGetRegistrationpolicy,
  dbCreateRegistrationpolicy: mainFunctions.dbCreateRegistrationpolicy,
  dbUpdateRegistrationpolicy: mainFunctions.dbUpdateRegistrationpolicy,
  dbDeleteRegistrationpolicy: mainFunctions.dbDeleteRegistrationpolicy,
  createRegistrationPolicy: mainFunctions.createRegistrationPolicy,
  getIdListOfRegistrationPolicyByField:
    mainFunctions.getIdListOfRegistrationPolicyByField,
  getRegistrationPolicyById: mainFunctions.getRegistrationPolicyById,
  getRegistrationPolicyAggById: mainFunctions.getRegistrationPolicyAggById,
  getRegistrationPolicyListByQuery:
    mainFunctions.getRegistrationPolicyListByQuery,
  getRegistrationPolicyStatsByQuery:
    mainFunctions.getRegistrationPolicyStatsByQuery,
  getRegistrationPolicyByQuery: mainFunctions.getRegistrationPolicyByQuery,
  updateRegistrationPolicyById: mainFunctions.updateRegistrationPolicyById,
  updateRegistrationPolicyByIdList:
    mainFunctions.updateRegistrationPolicyByIdList,
  updateRegistrationPolicyByQuery:
    mainFunctions.updateRegistrationPolicyByQuery,
  deleteRegistrationPolicyById: mainFunctions.deleteRegistrationPolicyById,
  deleteRegistrationPolicyByQuery:
    mainFunctions.deleteRegistrationPolicyByQuery,
  // Invitation Db Object
  dbGetInvitation: mainFunctions.dbGetInvitation,
  dbCreateInvitation: mainFunctions.dbCreateInvitation,
  dbUpdateInvitation: mainFunctions.dbUpdateInvitation,
  dbDeleteInvitation: mainFunctions.dbDeleteInvitation,
  dbListInvitations: mainFunctions.dbListInvitations,
  createInvitation: mainFunctions.createInvitation,
  getIdListOfInvitationByField: mainFunctions.getIdListOfInvitationByField,
  getInvitationById: mainFunctions.getInvitationById,
  getInvitationAggById: mainFunctions.getInvitationAggById,
  getInvitationListByQuery: mainFunctions.getInvitationListByQuery,
  getInvitationStatsByQuery: mainFunctions.getInvitationStatsByQuery,
  getInvitationByQuery: mainFunctions.getInvitationByQuery,
  updateInvitationById: mainFunctions.updateInvitationById,
  updateInvitationByIdList: mainFunctions.updateInvitationByIdList,
  updateInvitationByQuery: mainFunctions.updateInvitationByQuery,
  deleteInvitationById: mainFunctions.deleteInvitationById,
  deleteInvitationByQuery: mainFunctions.deleteInvitationByQuery,
  getInvitationByInviteCode: mainFunctions.getInvitationByInviteCode,
  // UserRateLimit Db Object
  dbGetUserratelimit: mainFunctions.dbGetUserratelimit,
  dbCreateUserratelimit: mainFunctions.dbCreateUserratelimit,
  dbUpdateUserratelimit: mainFunctions.dbUpdateUserratelimit,
  dbDeleteUserratelimit: mainFunctions.dbDeleteUserratelimit,
  dbListUserratelimits: mainFunctions.dbListUserratelimits,
  createUserRateLimit: mainFunctions.createUserRateLimit,
  getIdListOfUserRateLimitByField:
    mainFunctions.getIdListOfUserRateLimitByField,
  getUserRateLimitById: mainFunctions.getUserRateLimitById,
  getUserRateLimitAggById: mainFunctions.getUserRateLimitAggById,
  getUserRateLimitListByQuery: mainFunctions.getUserRateLimitListByQuery,
  getUserRateLimitStatsByQuery: mainFunctions.getUserRateLimitStatsByQuery,
  getUserRateLimitByQuery: mainFunctions.getUserRateLimitByQuery,
  updateUserRateLimitById: mainFunctions.updateUserRateLimitById,
  updateUserRateLimitByIdList: mainFunctions.updateUserRateLimitByIdList,
  updateUserRateLimitByQuery: mainFunctions.updateUserRateLimitByQuery,
  deleteUserRateLimitById: mainFunctions.deleteUserRateLimitById,
  deleteUserRateLimitByQuery: mainFunctions.deleteUserRateLimitByQuery,
  getUserRateLimitByUserId: mainFunctions.getUserRateLimitByUserId,
  // ComplianceAudit Db Object
  dbGetComplianceaudit: mainFunctions.dbGetComplianceaudit,
  dbCreateComplianceaudit: mainFunctions.dbCreateComplianceaudit,
  dbUpdateComplianceaudit: mainFunctions.dbUpdateComplianceaudit,
  dbDeleteComplianceaudit: mainFunctions.dbDeleteComplianceaudit,
  dbListComplianceaudits: mainFunctions.dbListComplianceaudits,
  createComplianceAudit: mainFunctions.createComplianceAudit,
  getIdListOfComplianceAuditByField:
    mainFunctions.getIdListOfComplianceAuditByField,
  getComplianceAuditById: mainFunctions.getComplianceAuditById,
  getComplianceAuditAggById: mainFunctions.getComplianceAuditAggById,
  getComplianceAuditListByQuery: mainFunctions.getComplianceAuditListByQuery,
  getComplianceAuditStatsByQuery: mainFunctions.getComplianceAuditStatsByQuery,
  getComplianceAuditByQuery: mainFunctions.getComplianceAuditByQuery,
  updateComplianceAuditById: mainFunctions.updateComplianceAuditById,
  updateComplianceAuditByIdList: mainFunctions.updateComplianceAuditByIdList,
  updateComplianceAuditByQuery: mainFunctions.updateComplianceAuditByQuery,
  deleteComplianceAuditById: mainFunctions.deleteComplianceAuditById,
  deleteComplianceAuditByQuery: mainFunctions.deleteComplianceAuditByQuery,
};
