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

const {
  RegistrationPolicyQueryCacheInvalidator,
} = require("./query-cache-classes");

const { ElasticIndexer } = require("serviceCommon");

const { DBHardDeleteSequelizeCommand } = require("dbCommand");

class DbDeleteRegistrationpolicyCommand extends DBHardDeleteSequelizeCommand {
  constructor(input) {
    const instanceMode = true;
    super(input, RegistrationPolicy, instanceMode);
    this.commandName = "dbDeleteRegistrationpolicy";
    this.nullResult = false;
    this.objectName = "registrationPolicy";
    this.serviceLabel = "ks-admin-service";
    this.dbEvent = "ks-admin-service-dbevent-registrationpolicy-deleted";
  }

  loadHookFunctions() {
    super.loadHookFunctions({});
  }

  initOwnership(input) {
    super.initOwnership(input);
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
    await elasticIndexer.deleteData(this.dbData.id);
  }

  //should i add this here?

  // ask about this should i rename the whereClause to dataClause???

  async transposeResult() {
    // transpose dbData
  }
}

const dbDeleteRegistrationpolicy = async (input) => {
  input.id = input.registrationPolicyId;
  const dbDeleteCommand = new DbDeleteRegistrationpolicyCommand(input);
  return dbDeleteCommand.execute();
};

module.exports = dbDeleteRegistrationpolicy;
