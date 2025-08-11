const {
  HttpServerError,
  BadRequestError,
  NotAuthenticatedError,
  ForbiddenError,
  NotFoundError,
} = require("common");

const { ComplianceAudit } = require("models");
const { Op } = require("sequelize");
const { hexaLogger } = require("common");

const {
  ComplianceAuditQueryCacheInvalidator,
} = require("./query-cache-classes");

const { ElasticIndexer } = require("serviceCommon");

const { DBSoftDeleteSequelizeCommand } = require("dbCommand");

class DbDeleteComplianceauditCommand extends DBSoftDeleteSequelizeCommand {
  constructor(input) {
    const instanceMode = true;
    super(input, ComplianceAudit, instanceMode);
    this.commandName = "dbDeleteComplianceaudit";
    this.nullResult = false;
    this.objectName = "complianceAudit";
    this.serviceLabel = "ks-admin-service";
    this.dbEvent = "ks-admin-service-dbevent-complianceaudit-deleted";
  }

  loadHookFunctions() {
    super.loadHookFunctions({});
  }

  initOwnership(input) {
    super.initOwnership(input);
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
    await elasticIndexer.deleteData(this.dbData.id);
  }

  //should i add this here?

  // ask about this should i rename the whereClause to dataClause???

  async transposeResult() {
    // transpose dbData
  }
}

const dbDeleteComplianceaudit = async (input) => {
  input.id = input.complianceAuditId;
  const dbDeleteCommand = new DbDeleteComplianceauditCommand(input);
  return dbDeleteCommand.execute();
};

module.exports = dbDeleteComplianceaudit;
