const {
  HttpServerError,
  BadRequestError,
  NotAuthenticatedError,
  ForbiddenError,
  NotFoundError,
} = require("common");

const {
  RegistrationPolicy,
  Invitation,
  UserRateLimit,
  ComplianceAudit,
} = require("models");
const { Op } = require("sequelize");
const { sequelize } = require("common");

const { DBUpdateSequelizeCommand } = require("dbCommand");

const { InvitationQueryCacheInvalidator } = require("./query-cache-classes");

const { ElasticIndexer } = require("serviceCommon");
const getInvitationById = require("./utils/getInvitationById");

//not
//should i ask this here? is &&false intentionally added?

class DbUpdateInvitationCommand extends DBUpdateSequelizeCommand {
  constructor(input) {
    const instanceMode = true;
    input.isBulk = false;
    input.updateEach = false;
    super(input, Invitation, instanceMode);
    this.isBulk = false;
    this.commandName = "dbUpdateInvitation";
    this.nullResult = false;
    this.objectName = "invitation";
    this.serviceLabel = "ks-admin-service";
    this.joinedCriteria = false;
    this.dbEvent = "ks-admin-service-dbevent-invitation-updated";
  }

  loadHookFunctions() {
    super.loadHookFunctions({});
  }

  initOwnership(input) {
    super.initOwnership(input);
  }

  async transposeResult() {
    // transpose dbData
  }

  async createQueryCacheInvalidator() {
    this.queryCacheInvalidator = new InvitationQueryCacheInvalidator();
  }

  async indexDataToElastic() {
    const elasticIndexer = new ElasticIndexer(
      "invitation",
      this.session,
      this.requestId,
    );
    const dbData = await getInvitationById(this.dbData.id);
    await elasticIndexer.indexData(dbData);
  }

  // ask about this should i rename the whereClause to dataClause???

  async setCalculatedFieldsAfterInstance(data) {
    const input = this.input;
  }

  buildIncludes(forWhereClause) {
    if (!this.input.getJoins) forWhereClause = true;
    const includes = [];
    return includes;
  }
}

const dbUpdateInvitation = async (input) => {
  input.id = input.invitationId;
  const dbUpdateCommand = new DbUpdateInvitationCommand(input);
  return await dbUpdateCommand.execute();
};

module.exports = dbUpdateInvitation;
