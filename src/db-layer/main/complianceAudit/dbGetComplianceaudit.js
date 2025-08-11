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

class DbGetComplianceauditCommand extends DBGetSequelizeCommand {
  constructor(input) {
    super(input, ComplianceAudit);
    this.commandName = "dbGetComplianceaudit";
    this.nullResult = false;
    this.objectName = "complianceAudit";
    this.serviceLabel = "ks-admin-service";
  }

  loadHookFunctions() {
    super.loadHookFunctions({});
  }

  async getCqrsJoins(data) {
    if (ComplianceAudit.getCqrsJoins) await ComplianceAudit.getCqrsJoins(data);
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

const dbGetComplianceaudit = (input) => {
  input.id = input.complianceAuditId;
  const dbGetCommand = new DbGetComplianceauditCommand(input);
  return dbGetCommand.execute();
};

module.exports = dbGetComplianceaudit;
