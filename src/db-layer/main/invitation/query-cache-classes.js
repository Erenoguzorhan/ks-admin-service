const { QueryCache, QueryCacheInvalidator } = require("common");

const { Op } = require("sequelize");

class InvitationQueryCache extends QueryCache {
  constructor(input, wClause) {
    super("invitation", [], Op.and, Op.eq, input, wClause);
  }
}
class InvitationQueryCacheInvalidator extends QueryCacheInvalidator {
  constructor() {
    super("invitation", []);
  }
}

module.exports = {
  InvitationQueryCache,
  InvitationQueryCacheInvalidator,
};
