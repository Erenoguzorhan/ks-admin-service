const {
  HttpServerError,
  BadRequestError,
  NotAuthenticatedError,
  ForbiddenError,
  NotFoundError,
} = require("common");

const { UserRateLimit } = require("models");
const { Op } = require("sequelize");
const { hexaLogger } = require("common");

const { UserRateLimitQueryCacheInvalidator } = require("./query-cache-classes");

const { ElasticIndexer } = require("serviceCommon");

const { DBSoftDeleteSequelizeCommand } = require("dbCommand");

class DbDeleteUserratelimitCommand extends DBSoftDeleteSequelizeCommand {
  constructor(input) {
    const instanceMode = true;
    super(input, UserRateLimit, instanceMode);
    this.commandName = "dbDeleteUserratelimit";
    this.nullResult = false;
    this.objectName = "userRateLimit";
    this.serviceLabel = "ks-admin-service";
    this.dbEvent = "ks-admin-service-dbevent-userratelimit-deleted";
  }

  loadHookFunctions() {
    super.loadHookFunctions({});
  }

  initOwnership(input) {
    super.initOwnership(input);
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
    await elasticIndexer.deleteData(this.dbData.id);
  }

  //should i add this here?

  // ask about this should i rename the whereClause to dataClause???

  async transposeResult() {
    // transpose dbData
  }
}

const dbDeleteUserratelimit = async (input) => {
  input.id = input.userRateLimitId;
  const dbDeleteCommand = new DbDeleteUserratelimitCommand(input);
  return dbDeleteCommand.execute();
};

module.exports = dbDeleteUserratelimit;
