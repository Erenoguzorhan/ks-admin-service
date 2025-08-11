const { DBGetListSequelizeCommand } = require("dbCommand");
const { sequelize, hexaLogger } = require("common");
const { Op } = require("sequelize");
const {
  RegistrationPolicy,
  Invitation,
  UserRateLimit,
  ComplianceAudit,
} = require("models");

class DbListUserratelimitsCommand extends DBGetListSequelizeCommand {
  constructor(input) {
    super(input);
    this.commandName = "dbListUserratelimits";
    this.emptyResult = true;
    this.objectName = "userRateLimits";
    this.serviceLabel = "ks-admin-service";
    this.input.pagination = null;
  }

  loadHookFunctions() {
    super.loadHookFunctions({});
  }

  initOwnership(input) {
    super.initOwnership(input);
  }

  // should i add this here?

  // ask about this should i rename the whereClause to dataClause???

  async transposeResult() {
    for (const userRateLimit of this.dbData.items) {
      // tarnspose dbData item
    }
  }

  buildIncludes(forWhereClause) {
    if (!this.input.getJoins) forWhereClause = true;
    const includes = [];
    return includes;
  }

  async getCqrsJoins(item) {
    if (UserRateLimit.getCqrsJoins) {
      await UserRateLimit.getCqrsJoins(item);
    }
  }

  async executeQuery() {
    const input = this.input;
    let options = { where: this.whereClause };
    if (input.sortBy) options.order = input.sortBy ?? [["id", "ASC"]];

    options.include = this.buildIncludes();
    if (options.include && options.include.length == 0) options.include = null;

    if (!input.getJoins) {
      options.include = null;
    }

    let userRateLimits = null;

    const selectList = this.getSelectList();
    if (selectList && selectList.length) {
      options.attributes = selectList;
    }

    userRateLimits = await UserRateLimit.findAll(options);

    return userRateLimits;
  }
}

const dbListUserratelimits = (input) => {
  const dbGetListCommand = new DbListUserratelimitsCommand(input);
  return dbGetListCommand.execute();
};

module.exports = dbListUserratelimits;
