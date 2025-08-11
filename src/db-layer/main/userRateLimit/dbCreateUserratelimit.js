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

const { DBCreateSequelizeCommand } = require("dbCommand");

const { UserRateLimitQueryCacheInvalidator } = require("./query-cache-classes");

const { ElasticIndexer } = require("serviceCommon");
const getUserRateLimitById = require("./utils/getUserRateLimitById");

class DbCreateUserratelimitCommand extends DBCreateSequelizeCommand {
  constructor(input) {
    super(input);
    this.commandName = "dbCreateUserratelimit";
    this.objectName = "userRateLimit";
    this.serviceLabel = "ks-admin-service";
    this.dbEvent = "ks-admin-service-dbevent-userratelimit-created";
  }

  loadHookFunctions() {
    super.loadHookFunctions({});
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

  // should i add hooksDbLayer here?

  // ask about this should i rename the whereClause to dataClause???

  async create_childs() {}

  async transposeResult() {
    // transpose dbData
  }

  async runDbCommand() {
    await super.runDbCommand();

    let userRateLimit = null;
    let whereClause = {};
    let updated = false;
    let exists = false;
    try {
      whereClause = {
        userId: this.dataClause.userId,
      };

      userRateLimit =
        userRateLimit || (await UserRateLimit.findOne({ where: whereClause }));

      if (userRateLimit) {
        delete this.dataClause.id;
        this.dataClause.isActive = true;
        if (!updated) await userRateLimit.update(this.dataClause);
        updated = true;
      }

      if (!updated && this.dataClause.id && !exists) {
        userRateLimit =
          userRateLimit || (await UserRateLimit.findByPk(this.dataClause.id));
        if (userRateLimit) {
          delete this.dataClause.id;
          this.dataClause.isActive = true;
          await userRateLimit.update(this.dataClause);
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
        "Error in checking unique index when creating UserRateLimit",
        eDetail,
      );
    }

    if (!updated && !exists) {
      userRateLimit = await UserRateLimit.create(this.dataClause);
    }

    this.dbData = userRateLimit.getData();
    this.input.userRateLimit = this.dbData;
    await this.create_childs();
  }
}

const dbCreateUserratelimit = async (input) => {
  const dbCreateCommand = new DbCreateUserratelimitCommand(input);
  return await dbCreateCommand.execute();
};

module.exports = dbCreateUserratelimit;
