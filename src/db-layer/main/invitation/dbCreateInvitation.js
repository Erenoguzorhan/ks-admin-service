const {
  HttpServerError,
  BadRequestError,
  NotAuthenticatedError,
  ForbiddenError,
  NotFoundError,
} = require("common");

const { Invitation } = require("models");
const { Op } = require("sequelize");
const { hexaLogger } = require("common");

const { DBCreateSequelizeCommand } = require("dbCommand");

const { InvitationQueryCacheInvalidator } = require("./query-cache-classes");

const { ElasticIndexer } = require("serviceCommon");
const getInvitationById = require("./utils/getInvitationById");

class DbCreateInvitationCommand extends DBCreateSequelizeCommand {
  constructor(input) {
    super(input);
    this.commandName = "dbCreateInvitation";
    this.objectName = "invitation";
    this.serviceLabel = "ks-admin-service";
    this.dbEvent = "ks-admin-service-dbevent-invitation-created";
  }

  loadHookFunctions() {
    super.loadHookFunctions({});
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

  // should i add hooksDbLayer here?

  // ask about this should i rename the whereClause to dataClause???

  async create_childs() {}

  async transposeResult() {
    // transpose dbData
  }

  async runDbCommand() {
    await super.runDbCommand();

    let invitation = null;
    let whereClause = {};
    let updated = false;
    let exists = false;
    try {
      whereClause = {
        inviteCode: this.dataClause.inviteCode,
      };

      invitation =
        invitation || (await Invitation.findOne({ where: whereClause }));

      if (invitation) {
        throw new BadRequestError(
          "errMsg_DuplicateIndexErrorWithFields:" + "inviteCode",
        );
      }

      if (!updated && this.dataClause.id && !exists) {
        invitation =
          invitation || (await Invitation.findByPk(this.dataClause.id));
        if (invitation) {
          delete this.dataClause.id;
          this.dataClause.isActive = true;
          await invitation.update(this.dataClause);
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
        "Error in checking unique index when creating Invitation",
        eDetail,
      );
    }

    if (!updated && !exists) {
      invitation = await Invitation.create(this.dataClause);
    }

    this.dbData = invitation.getData();
    this.input.invitation = this.dbData;
    await this.create_childs();
  }
}

const dbCreateInvitation = async (input) => {
  const dbCreateCommand = new DbCreateInvitationCommand(input);
  return await dbCreateCommand.execute();
};

module.exports = dbCreateInvitation;
