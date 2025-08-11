const { QueryCache, QueryCacheInvalidator } = require("common");

const { Op } = require("sequelize");

class RegistrationPolicyQueryCache extends QueryCache {
  constructor(input, wClause) {
    super("registrationPolicy", [], Op.and, Op.eq, input, wClause);
  }
}
class RegistrationPolicyQueryCacheInvalidator extends QueryCacheInvalidator {
  constructor() {
    super("registrationPolicy", []);
  }
}

module.exports = {
  RegistrationPolicyQueryCache,
  RegistrationPolicyQueryCacheInvalidator,
};
