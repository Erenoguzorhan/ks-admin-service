const { QueryCache, QueryCacheInvalidator } = require("common");

const { Op } = require("sequelize");

class UserRateLimitQueryCache extends QueryCache {
  constructor(input, wClause) {
    super("userRateLimit", [], Op.and, Op.eq, input, wClause);
  }
}
class UserRateLimitQueryCacheInvalidator extends QueryCacheInvalidator {
  constructor() {
    super("userRateLimit", []);
  }
}

module.exports = {
  UserRateLimitQueryCache,
  UserRateLimitQueryCacheInvalidator,
};
