const {
  HttpServerError,
  BadRequestError,
  NotAuthenticatedError,
  ForbiddenError,
  NotFoundError,
} = require("common");

const { RegistrationPolicy } = require("models");
const { Op } = require("sequelize");
const { hexaLogger } = require("common");

const { DBCreateSequelizeCommand } = require("dbCommand");

const {
  RegistrationPolicyQueryCacheInvalidator,
} = require("./query-cache-classes");

const { ElasticIndexer } = require("serviceCommon");
const getRegistrationPolicyById = require("./utils/getRegistrationPolicyById");

class DbCreateRegistrationpolicyCommand extends DBCreateSequelizeCommand {
  constructor(input) {
    super(input);
    this.commandName = "dbCreateRegistrationpolicy";
    this.objectName = "registrationPolicy";
    this.serviceLabel = "ks-admin-service";
    this.dbEvent = "ks-admin-service-dbevent-registrationpolicy-created";
  }

  loadHookFunctions() {
    super.loadHookFunctions({});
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

  // should i add hooksDbLayer here?

  // ask about this should i rename the whereClause to dataClause???

  async create_childs() {}

  async transposeResult() {
    // transpose dbData
  }

  async runDbCommand() {
    await super.runDbCommand();

    let registrationPolicy = null;
    let whereClause = {};
    let updated = false;
    let exists = false;
    try {
      if (!updated && this.dataClause.id && !exists) {
        registrationPolicy =
          registrationPolicy ||
          (await RegistrationPolicy.findByPk(this.dataClause.id));
        if (registrationPolicy) {
          delete this.dataClause.id;
          this.dataClause.isActive = true;
          await registrationPolicy.update(this.dataClause);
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
        "Error in checking unique index when creating RegistrationPolicy",
        eDetail,
      );
    }

    if (!updated && !exists) {
      registrationPolicy = await RegistrationPolicy.create(this.dataClause);
    }

    this.dbData = registrationPolicy.getData();
    this.input.registrationPolicy = this.dbData;
    await this.create_childs();
  }
}

const dbCreateRegistrationpolicy = async (input) => {
  const dbCreateCommand = new DbCreateRegistrationpolicyCommand(input);
  return await dbCreateCommand.execute();
};

module.exports = dbCreateRegistrationpolicy;
