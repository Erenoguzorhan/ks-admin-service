module.exports = (headers) => {
  // main Database Crud Object Mcp Api Routers
  return {
    registrationPolicyMcpRouter: require("./registrationPolicy")(headers),
    invitationMcpRouter: require("./invitation")(headers),
    userRateLimitMcpRouter: require("./userRateLimit")(headers),
    complianceAuditMcpRouter: require("./complianceAudit")(headers),
  };
};
