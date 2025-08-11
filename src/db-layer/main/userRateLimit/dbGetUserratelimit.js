const { sequelize } = require("common");
const { Op } = require("sequelize");
const {
  HttpServerError,
  BadRequestError,
  NotAuthenticatedError,
  ForbiddenError,
  NotFoundError,
} = require("common");
const { hexaLogger } = require("common");

const {
  RegistrationPolicy,
  Invitation,
  UserRateLimit,
  ComplianceAudit,
} = require("models");

const { DBGetSequelizeCommand } = require("dbCommand");

class DbGetUserratelimitCommand extends DBGetSequelizeCommand {
  constructor(input) {
    super(input, UserRateLimit);
    this.commandName = "dbGetUserratelimit";
    this.nullResult = false;
    this.objectName = "userRateLimit";
    this.serviceLabel = "ks-admin-service";
  }

  loadHookFunctions() {
    super.loadHookFunctions({});
  }

  async getCqrsJoins(data) {
    if (UserRateLimit.getCqrsJoins) await UserRateLimit.getCqrsJoins(data);
  }

  initOwnership(input) {
    super.initOwnership(input);
  }

  async checkEntityOwnership(entity) {
    return true;
  }

  async transposeResult() {
    // transpose dbData
  }

  buildIncludes(forWhereClause) {
    if (!this.input.getJoins) forWhereClause = true;
    const includes = [];
    return includes;
  }
}

const dbGetUserratelimit = (input) => {
  input.id = input.userRateLimitId;
  const dbGetCommand = new DbGetUserratelimitCommand(input);
  return dbGetCommand.execute();
};

module.exports = dbGetUserratelimit;
