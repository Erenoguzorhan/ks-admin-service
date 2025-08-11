const registrationPolicyFunctions = require("./registrationPolicy");
const invitationFunctions = require("./invitation");
const userRateLimitFunctions = require("./userRateLimit");
const complianceAuditFunctions = require("./complianceAudit");

module.exports = {
  // main Database
  // RegistrationPolicy Db Object
  dbGetRegistrationpolicy: registrationPolicyFunctions.dbGetRegistrationpolicy,
  dbCreateRegistrationpolicy:
    registrationPolicyFunctions.dbCreateRegistrationpolicy,
  dbUpdateRegistrationpolicy:
    registrationPolicyFunctions.dbUpdateRegistrationpolicy,
  dbDeleteRegistrationpolicy:
    registrationPolicyFunctions.dbDeleteRegistrationpolicy,
  createRegistrationPolicy:
    registrationPolicyFunctions.createRegistrationPolicy,
  getIdListOfRegistrationPolicyByField:
    registrationPolicyFunctions.getIdListOfRegistrationPolicyByField,
  getRegistrationPolicyById:
    registrationPolicyFunctions.getRegistrationPolicyById,
  getRegistrationPolicyAggById:
    registrationPolicyFunctions.getRegistrationPolicyAggById,
  getRegistrationPolicyListByQuery:
    registrationPolicyFunctions.getRegistrationPolicyListByQuery,
  getRegistrationPolicyStatsByQuery:
    registrationPolicyFunctions.getRegistrationPolicyStatsByQuery,
  getRegistrationPolicyByQuery:
    registrationPolicyFunctions.getRegistrationPolicyByQuery,
  updateRegistrationPolicyById:
    registrationPolicyFunctions.updateRegistrationPolicyById,
  updateRegistrationPolicyByIdList:
    registrationPolicyFunctions.updateRegistrationPolicyByIdList,
  updateRegistrationPolicyByQuery:
    registrationPolicyFunctions.updateRegistrationPolicyByQuery,
  deleteRegistrationPolicyById:
    registrationPolicyFunctions.deleteRegistrationPolicyById,
  deleteRegistrationPolicyByQuery:
    registrationPolicyFunctions.deleteRegistrationPolicyByQuery,
  // Invitation Db Object
  dbGetInvitation: invitationFunctions.dbGetInvitation,
  dbCreateInvitation: invitationFunctions.dbCreateInvitation,
  dbUpdateInvitation: invitationFunctions.dbUpdateInvitation,
  dbDeleteInvitation: invitationFunctions.dbDeleteInvitation,
  dbListInvitations: invitationFunctions.dbListInvitations,
  createInvitation: invitationFunctions.createInvitation,
  getIdListOfInvitationByField:
    invitationFunctions.getIdListOfInvitationByField,
  getInvitationById: invitationFunctions.getInvitationById,
  getInvitationAggById: invitationFunctions.getInvitationAggById,
  getInvitationListByQuery: invitationFunctions.getInvitationListByQuery,
  getInvitationStatsByQuery: invitationFunctions.getInvitationStatsByQuery,
  getInvitationByQuery: invitationFunctions.getInvitationByQuery,
  updateInvitationById: invitationFunctions.updateInvitationById,
  updateInvitationByIdList: invitationFunctions.updateInvitationByIdList,
  updateInvitationByQuery: invitationFunctions.updateInvitationByQuery,
  deleteInvitationById: invitationFunctions.deleteInvitationById,
  deleteInvitationByQuery: invitationFunctions.deleteInvitationByQuery,
  getInvitationByInviteCode: invitationFunctions.getInvitationByInviteCode,
  // UserRateLimit Db Object
  dbGetUserratelimit: userRateLimitFunctions.dbGetUserratelimit,
  dbCreateUserratelimit: userRateLimitFunctions.dbCreateUserratelimit,
  dbUpdateUserratelimit: userRateLimitFunctions.dbUpdateUserratelimit,
  dbDeleteUserratelimit: userRateLimitFunctions.dbDeleteUserratelimit,
  dbListUserratelimits: userRateLimitFunctions.dbListUserratelimits,
  createUserRateLimit: userRateLimitFunctions.createUserRateLimit,
  getIdListOfUserRateLimitByField:
    userRateLimitFunctions.getIdListOfUserRateLimitByField,
  getUserRateLimitById: userRateLimitFunctions.getUserRateLimitById,
  getUserRateLimitAggById: userRateLimitFunctions.getUserRateLimitAggById,
  getUserRateLimitListByQuery:
    userRateLimitFunctions.getUserRateLimitListByQuery,
  getUserRateLimitStatsByQuery:
    userRateLimitFunctions.getUserRateLimitStatsByQuery,
  getUserRateLimitByQuery: userRateLimitFunctions.getUserRateLimitByQuery,
  updateUserRateLimitById: userRateLimitFunctions.updateUserRateLimitById,
  updateUserRateLimitByIdList:
    userRateLimitFunctions.updateUserRateLimitByIdList,
  updateUserRateLimitByQuery: userRateLimitFunctions.updateUserRateLimitByQuery,
  deleteUserRateLimitById: userRateLimitFunctions.deleteUserRateLimitById,
  deleteUserRateLimitByQuery: userRateLimitFunctions.deleteUserRateLimitByQuery,
  getUserRateLimitByUserId: userRateLimitFunctions.getUserRateLimitByUserId,
  // ComplianceAudit Db Object
  dbGetComplianceaudit: complianceAuditFunctions.dbGetComplianceaudit,
  dbCreateComplianceaudit: complianceAuditFunctions.dbCreateComplianceaudit,
  dbUpdateComplianceaudit: complianceAuditFunctions.dbUpdateComplianceaudit,
  dbDeleteComplianceaudit: complianceAuditFunctions.dbDeleteComplianceaudit,
  dbListComplianceaudits: complianceAuditFunctions.dbListComplianceaudits,
  createComplianceAudit: complianceAuditFunctions.createComplianceAudit,
  getIdListOfComplianceAuditByField:
    complianceAuditFunctions.getIdListOfComplianceAuditByField,
  getComplianceAuditById: complianceAuditFunctions.getComplianceAuditById,
  getComplianceAuditAggById: complianceAuditFunctions.getComplianceAuditAggById,
  getComplianceAuditListByQuery:
    complianceAuditFunctions.getComplianceAuditListByQuery,
  getComplianceAuditStatsByQuery:
    complianceAuditFunctions.getComplianceAuditStatsByQuery,
  getComplianceAuditByQuery: complianceAuditFunctions.getComplianceAuditByQuery,
  updateComplianceAuditById: complianceAuditFunctions.updateComplianceAuditById,
  updateComplianceAuditByIdList:
    complianceAuditFunctions.updateComplianceAuditByIdList,
  updateComplianceAuditByQuery:
    complianceAuditFunctions.updateComplianceAuditByQuery,
  deleteComplianceAuditById: complianceAuditFunctions.deleteComplianceAuditById,
  deleteComplianceAuditByQuery:
    complianceAuditFunctions.deleteComplianceAuditByQuery,
};
