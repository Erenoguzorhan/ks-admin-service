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

const { DBCreateSequelizeCommand } = require("dbCommand");

const {
  ComplianceAuditQueryCacheInvalidator,
} = require("./query-cache-classes");

const { ElasticIndexer } = require("serviceCommon");
const getComplianceAuditById = require("./utils/getComplianceAuditById");

class DbCreateComplianceauditCommand extends DBCreateSequelizeCommand {
  constructor(input) {
    super(input);
    this.commandName = "dbCreateComplianceaudit";
    this.objectName = "complianceAudit";
    this.serviceLabel = "ks-admin-service";
    this.dbEvent = "ks-admin-service-dbevent-complianceaudit-created";
  }

  loadHookFunctions() {
    super.loadHookFunctions({});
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

  // should i add hooksDbLayer here?

  // ask about this should i rename the whereClause to dataClause???

  async create_childs() {}

  async transposeResult() {
    // transpose dbData
  }

  async runDbCommand() {
    await super.runDbCommand();

    let complianceAudit = null;
    let whereClause = {};
    let updated = false;
    let exists = false;
    try {
      if (!updated && this.dataClause.id && !exists) {
        complianceAudit =
          complianceAudit ||
          (await ComplianceAudit.findByPk(this.dataClause.id));
        if (complianceAudit) {
          delete this.dataClause.id;
          this.dataClause.isActive = true;
          await complianceAudit.update(this.dataClause);
          updated = true;
        }
      }
    } catch (error) {
      const eDetail = {
        whereClause: this.normalizeSequalizeOps(whereClause),
        dataClause: this.dataClause,
        errorStack: error.stack,
        checkoutResult: this.input.checkoutResult,
      };
      throw new HttpServerError(
        "Error in checking unique index when creating ComplianceAudit",
        eDetail,
      );
    }

    if (!updated && !exists) {
      complianceAudit = await ComplianceAudit.create(this.dataClause);
    }

    this.dbData = complianceAudit.getData();
    this.input.complianceAudit = this.dbData;
    await this.create_childs();
  }
}

const dbCreateComplianceaudit = async (input) => {
  const dbCreateCommand = new DbCreateComplianceauditCommand(input);
  return await dbCreateCommand.execute();
};

module.exports = dbCreateComplianceaudit;
