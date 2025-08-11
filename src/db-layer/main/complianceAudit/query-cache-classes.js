const { QueryCache, QueryCacheInvalidator } = require("common");

const { Op } = require("sequelize");

class ComplianceAuditQueryCache extends QueryCache {
  constructor(input, wClause) {
    super("complianceAudit", [], Op.and, Op.eq, input, wClause);
  }
}
class ComplianceAuditQueryCacheInvalidator extends QueryCacheInvalidator {
  constructor() {
    super("complianceAudit", []);
  }
}

module.exports = {
  ComplianceAuditQueryCache,
  ComplianceAuditQueryCacheInvalidator,
};
