module.exports = {
  // main Database Crud Object Routes Manager Layer Classes
  // RegistrationPolicy Db Object
  GetRegistrationPolicyManager: require("./registrationPolicy/get-registrationpolicy"),
  CreateRegistrationPolicyManager: require("./registrationPolicy/create-registrationpolicy"),
  UpdateRegistrationPolicyManager: require("./registrationPolicy/update-registrationpolicy"),
  DeleteRegistrationPolicyManager: require("./registrationPolicy/delete-registrationpolicy"),
  // Invitation Db Object
  GetInvitationManager: require("./invitation/get-invitation"),
  CreateInvitationManager: require("./invitation/create-invitation"),
  UpdateInvitationManager: require("./invitation/update-invitation"),
  DeleteInvitationManager: require("./invitation/delete-invitation"),
  ListInvitationsManager: require("./invitation/list-invitations"),
  // UserRateLimit Db Object
  GetUserRateLimitManager: require("./userRateLimit/get-userratelimit"),
  CreateUserRateLimitManager: require("./userRateLimit/create-userratelimit"),
  UpdateUserRateLimitManager: require("./userRateLimit/update-userratelimit"),
  DeleteUserRateLimitManager: require("./userRateLimit/delete-userratelimit"),
  ListUserRateLimitsManager: require("./userRateLimit/list-userratelimits"),
  // ComplianceAudit Db Object
  GetComplianceAuditManager: require("./complianceAudit/get-complianceaudit"),
  CreateComplianceAuditManager: require("./complianceAudit/create-complianceaudit"),
  UpdateComplianceAuditManager: require("./complianceAudit/update-complianceaudit"),
  DeleteComplianceAuditManager: require("./complianceAudit/delete-complianceaudit"),
  ListComplianceAuditsManager: require("./complianceAudit/list-complianceaudits"),
};
