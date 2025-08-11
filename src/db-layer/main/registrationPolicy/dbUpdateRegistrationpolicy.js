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

const {
  RegistrationPolicyQueryCacheInvalidator,
} = require("./query-cache-classes");

const { ElasticIndexer } = require("serviceCommon");
const getRegistrationPolicyById = require("./utils/getRegistrationPolicyById");

//not
//should i ask this here? is &&false intentionally added?

class DbUpdateRegistrationpolicyCommand extends DBUpdateSequelizeCommand {
  constructor(input) {
    const instanceMode = true;
    input.isBulk = false;
    input.updateEach = false;
    super(input, RegistrationPolicy, instanceMode);
    this.isBulk = false;
    this.commandName = "dbUpdateRegistrationpolicy";
    this.nullResult = false;
    this.objectName = "registrationPolicy";
    this.serviceLabel = "ks-admin-service";
    this.joinedCriteria = false;
    this.dbEvent = "ks-admin-service-dbevent-registrationpolicy-updated";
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
    this.queryCacheInvalidator = new RegistrationPolicyQueryCacheInvalidator();
  }

  async indexDataToElastic() {
    const elasticIndexer = new ElasticIndexer(
      "registrationPolicy",
      this.session,
      this.requestId,
    );
    const dbData = await getRegistrationPolicyById(this.dbData.id);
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

const dbUpdateRegistrationpolicy = async (input) => {
  input.id = input.registrationPolicyId;
  const dbUpdateCommand = new DbUpdateRegistrationpolicyCommand(input);
  return await dbUpdateCommand.execute();
};

module.exports = dbUpdateRegistrationpolicy;
