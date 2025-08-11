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

class DbGetInvitationCommand extends DBGetSequelizeCommand {
  constructor(input) {
    super(input, Invitation);
    this.commandName = "dbGetInvitation";
    this.nullResult = false;
    this.objectName = "invitation";
    this.serviceLabel = "ks-admin-service";
  }

  loadHookFunctions() {
    super.loadHookFunctions({});
  }

  async getCqrsJoins(data) {
    if (Invitation.getCqrsJoins) await Invitation.getCqrsJoins(data);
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

const dbGetInvitation = (input) => {
  input.id = input.invitationId;
  const dbGetCommand = new DbGetInvitationCommand(input);
  return dbGetCommand.execute();
};

module.exports = dbGetInvitation;
