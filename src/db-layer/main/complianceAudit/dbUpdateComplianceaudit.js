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
  ComplianceAuditQueryCacheInvalidator,
} = require("./query-cache-classes");

const { ElasticIndexer } = require("serviceCommon");
const getComplianceAuditById = require("./utils/getComplianceAuditById");

//not
//should i ask this here? is &&false intentionally added?

class DbUpdateComplianceauditCommand extends DBUpdateSequelizeCommand {
  constructor(input) {
    const instanceMode = true;
    input.isBulk = false;
    input.updateEach = false;
    super(input, ComplianceAudit, instanceMode);
    this.isBulk = false;
    this.commandName = "dbUpdateComplianceaudit";
    this.nullResult = false;
    this.objectName = "complianceAudit";
    this.serviceLabel = "ks-admin-service";
    this.joinedCriteria = false;
    this.dbEvent = "ks-admin-service-dbevent-complianceaudit-updated";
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
    this.queryCacheInvalidator = new ComplianceAuditQueryCacheInvalidator();
  }

  async indexDataToElastic() {
    const elasticIndexer = new ElasticIndexer(
      "complianceAudit",
      this.session,
      this.requestId,
    );
    const dbData = await getComplianceAuditById(this.dbData.id);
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

const dbUpdateComplianceaudit = async (input) => {
  input.id = input.complianceAuditId;
  const dbUpdateCommand = new DbUpdateComplianceauditCommand(input);
  return await dbUpdateCommand.execute();
};

module.exports = dbUpdateComplianceaudit;
