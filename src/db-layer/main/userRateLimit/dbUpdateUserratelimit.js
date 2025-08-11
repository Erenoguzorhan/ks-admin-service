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

const { UserRateLimitQueryCacheInvalidator } = require("./query-cache-classes");

const { ElasticIndexer } = require("serviceCommon");
const getUserRateLimitById = require("./utils/getUserRateLimitById");

//not
//should i ask this here? is &&false intentionally added?

class DbUpdateUserratelimitCommand extends DBUpdateSequelizeCommand {
  constructor(input) {
    const instanceMode = true;
    input.isBulk = false;
    input.updateEach = false;
    super(input, UserRateLimit, instanceMode);
    this.isBulk = false;
    this.commandName = "dbUpdateUserratelimit";
    this.nullResult = false;
    this.objectName = "userRateLimit";
    this.serviceLabel = "ks-admin-service";
    this.joinedCriteria = false;
    this.dbEvent = "ks-admin-service-dbevent-userratelimit-updated";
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
    this.queryCacheInvalidator = new UserRateLimitQueryCacheInvalidator();
  }

  async indexDataToElastic() {
    const elasticIndexer = new ElasticIndexer(
      "userRateLimit",
      this.session,
      this.requestId,
    );
    const dbData = await getUserRateLimitById(this.dbData.id);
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

const dbUpdateUserratelimit = async (input) => {
  input.id = input.userRateLimitId;
  const dbUpdateCommand = new DbUpdateUserratelimitCommand(input);
  return await dbUpdateCommand.execute();
};

module.exports = dbUpdateUserratelimit;
