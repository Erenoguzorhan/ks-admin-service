const { ElasticIndexer } = require("serviceCommon");
const { hexaLogger } = require("common");

const registrationPolicyMapping = {
  id: { type: "keyword" },
  _owner: { type: "keyword" },
  mode: { type: "keyword", index: false },
  mode_: { type: "keyword" },
  setByUserId: { type: "keyword", index: false },
  updatedAtPolicy: { type: "date", index: false },
  note: { type: "keyword", index: false },
  recordVersion: { type: "integer" },
  createdAt: { type: "date" },
  updatedAt: { type: "date" },
};
const invitationMapping = {
  id: { type: "keyword" },
  _owner: { type: "keyword" },
  inviteCode: { type: "keyword", index: false },
  email: { type: "keyword", index: false },
  invitedByUserId: { type: "keyword", index: false },
  claimedByUserId: { type: "keyword", index: false },
  createdAtInvite: { type: "date", index: false },
  expiresAt: { type: "date", index: false },
  status: { type: "keyword", index: false },
  status_: { type: "keyword" },
  usedAt: { type: "date", index: false },
  note: { type: "keyword", index: false },
  isActive: { type: "boolean" },
  recordVersion: { type: "integer" },
  createdAt: { type: "date" },
  updatedAt: { type: "date" },
};
const userRateLimitMapping = {
  id: { type: "keyword" },
  _owner: { type: "keyword" },
  userId: { type: "keyword", index: false },
  rateLimitPerMinute: { type: "integer", index: false },
  rateLimitPerHour: { type: "integer", index: false },
  rateLimitPerDay: { type: "integer", index: false },
  enforceCustomRateLimits: { type: "boolean", null_value: false },
  lastModifiedByUserId: { type: "keyword", index: false },
  note: { type: "keyword", index: false },
  isActive: { type: "boolean" },
  recordVersion: { type: "integer" },
  createdAt: { type: "date" },
  updatedAt: { type: "date" },
};
const complianceAuditMapping = {
  id: { type: "keyword" },
  _owner: { type: "keyword" },
  auditType: { type: "keyword", index: false },
  auditType_: { type: "keyword" },
  actorUserId: { type: "keyword", index: false },
  targetService: { type: "keyword", index: false },
  status: { type: "keyword", index: false },
  status_: { type: "keyword" },
  findings: { type: "object", enabled: false },
  note: { type: "keyword", index: false },
  isActive: { type: "boolean" },
  recordVersion: { type: "integer" },
  createdAt: { type: "date" },
  updatedAt: { type: "date" },
};

const updateElasticIndexMappings = async () => {
  try {
    ElasticIndexer.addMapping("registrationPolicy", registrationPolicyMapping);
    await new ElasticIndexer("registrationPolicy").updateMapping(
      registrationPolicyMapping,
    );
    ElasticIndexer.addMapping("invitation", invitationMapping);
    await new ElasticIndexer("invitation").updateMapping(invitationMapping);
    ElasticIndexer.addMapping("userRateLimit", userRateLimitMapping);
    await new ElasticIndexer("userRateLimit").updateMapping(
      userRateLimitMapping,
    );
    ElasticIndexer.addMapping("complianceAudit", complianceAuditMapping);
    await new ElasticIndexer("complianceAudit").updateMapping(
      complianceAuditMapping,
    );
  } catch (err) {
    hexaLogger.insertError(
      "UpdateElasticIndexMappingsError",
      { function: "updateElasticIndexMappings" },
      "elastic-index.js->updateElasticIndexMappings",
      err,
    );
  }
};

module.exports = updateElasticIndexMappings;
