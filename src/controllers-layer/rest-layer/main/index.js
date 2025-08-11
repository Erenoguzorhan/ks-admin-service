module.exports = {
  // main Database Crud Object Rest Api Routers
  registrationPolicyRouter: require("./registrationPolicy"),
  invitationRouter: require("./invitation"),
  userRateLimitRouter: require("./userRateLimit"),
  complianceAuditRouter: require("./complianceAudit"),
};
