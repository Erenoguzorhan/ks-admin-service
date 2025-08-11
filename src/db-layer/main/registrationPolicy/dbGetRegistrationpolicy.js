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

class DbGetRegistrationpolicyCommand extends DBGetSequelizeCommand {
  constructor(input) {
    super(input, RegistrationPolicy);
    this.commandName = "dbGetRegistrationpolicy";
    this.nullResult = false;
    this.objectName = "registrationPolicy";
    this.serviceLabel = "ks-admin-service";
  }

  loadHookFunctions() {
    super.loadHookFunctions({});
  }

  async getCqrsJoins(data) {
    if (RegistrationPolicy.getCqrsJoins)
      await RegistrationPolicy.getCqrsJoins(data);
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

const dbGetRegistrationpolicy = (input) => {
  input.id = input.registrationPolicyId;
  const dbGetCommand = new DbGetRegistrationpolicyCommand(input);
  return dbGetCommand.execute();
};

module.exports = dbGetRegistrationpolicy;
