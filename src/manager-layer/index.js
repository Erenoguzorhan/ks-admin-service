module.exports = {
  AdminServiceManager: require("./service-manager/AdminServiceManager"),
  // main Database Crud Object Routes Manager Layer Classes
  // RegistrationPolicy Db Object
  GetRegistrationPolicyManager: require("./main/registrationPolicy/get-registrationpolicy"),
  CreateRegistrationPolicyManager: require("./main/registrationPolicy/create-registrationpolicy"),
  UpdateRegistrationPolicyManager: require("./main/registrationPolicy/update-registrationpolicy"),
  DeleteRegistrationPolicyManager: require("./main/registrationPolicy/delete-registrationpolicy"),
  // Invitation Db Object
  GetInvitationManager: require("./main/invitation/get-invitation"),
  CreateInvitationManager: require("./main/invitation/create-invitation"),
  UpdateInvitationManager: require("./main/invitation/update-invitation"),
  DeleteInvitationManager: require("./main/invitation/delete-invitation"),
  ListInvitationsManager: require("./main/invitation/list-invitations"),
  // UserRateLimit Db Object
  GetUserRateLimitManager: require("./main/userRateLimit/get-userratelimit"),
  CreateUserRateLimitManager: require("./main/userRateLimit/create-userratelimit"),
  UpdateUserRateLimitManager: require("./main/userRateLimit/update-userratelimit"),
  DeleteUserRateLimitManager: require("./main/userRateLimit/delete-userratelimit"),
  ListUserRateLimitsManager: require("./main/userRateLimit/list-userratelimits"),
  // ComplianceAudit Db Object
  GetComplianceAuditManager: require("./main/complianceAudit/get-complianceaudit"),
  CreateComplianceAuditManager: require("./main/complianceAudit/create-complianceaudit"),
  UpdateComplianceAuditManager: require("./main/complianceAudit/update-complianceaudit"),
  DeleteComplianceAuditManager: require("./main/complianceAudit/delete-complianceaudit"),
  ListComplianceAuditsManager: require("./main/complianceAudit/list-complianceaudits"),
};
