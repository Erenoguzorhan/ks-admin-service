const InvitationManager = require("./InvitationManager");
const { isValidObjectId, isValidUUID, PaymentGateError } = require("common");
const { hexaLogger } = require("common");
const { ElasticIndexer } = require("serviceCommon");
const { InvitationUpdatedPublisher } = require("../../route-events/publishers");

const {
  HttpServerError,
  BadRequestError,
  NotAuthenticatedError,
  ForbiddenError,
  NotFoundError,
} = require("common");
const { dbUpdateInvitation } = require("dbLayer");

class UpdateInvitationManager extends InvitationManager {
  constructor(request, controllerType) {
    super(request, {
      name: "updateInvitation",
      controllerType: controllerType,
      pagination: false,
      crudType: "update",
      loginRequired: true,
      hasShareToken: false,
    });

    this.dataName = "invitation";
  }

  parametersToJson(jsonObj) {
    super.parametersToJson(jsonObj);
    jsonObj.invitationId = this.invitationId;
    jsonObj.email = this.email;
    jsonObj.claimedByUserId = this.claimedByUserId;
    jsonObj.expiresAt = this.expiresAt;
    jsonObj.status = this.status;
    jsonObj.usedAt = this.usedAt;
    jsonObj.note = this.note;
  }

  readRestParameters(request) {
    this.invitationId = request.params?.invitationId;
    this.email = request.body?.email;
    this.claimedByUserId = request.body?.claimedByUserId;
    this.expiresAt = request.body?.expiresAt;
    this.status = request.body?.status;
    this.usedAt = request.body?.usedAt;
    this.note = request.body?.note;
    this.requestData = request.body;
    this.queryData = request.query ?? {};
    const url = request.url;
    this.urlPath = url.slice(1).split("/").join(".");
  }

  readMcpParameters(request) {
    this.invitationId = request.mcpParams.invitationId;
    this.email = request.mcpParams.email;
    this.claimedByUserId = request.mcpParams.claimedByUserId;
    this.expiresAt = request.mcpParams.expiresAt;
    this.status = request.mcpParams.status;
    this.usedAt = request.mcpParams.usedAt;
    this.note = request.mcpParams.note;
    this.requestData = request.mcpParams;
  }

  async transformParameters() {}

  async setVariables() {}

  async fetchInstance() {
    const { getInvitationById } = require("dbLayer");
    this.invitation = await getInvitationById(this.invitationId);
    if (!this.invitation) {
      throw new NotFoundError("errMsg_RecordNotFound");
    }
  }

  checkParameters() {
    if (this.invitationId == null) {
      throw new BadRequestError("errMsg_invitationIdisRequired");
    }

    // ID
    if (
      this.invitationId &&
      !isValidObjectId(this.invitationId) &&
      !isValidUUID(this.invitationId)
    ) {
      throw new BadRequestError("errMsg_invitationIdisNotAValidID");
    }

    // ID
    if (
      this.claimedByUserId &&
      !isValidObjectId(this.claimedByUserId) &&
      !isValidUUID(this.claimedByUserId)
    ) {
      throw new BadRequestError("errMsg_claimedByUserIdisNotAValidID");
    }
  }

  setOwnership() {
    this.isOwner = false;
    if (!this.session || !this.session.userId) return;

    this.isOwner = this.invitation?._owner === this.session.userId;
  }

  checkAbsolute() {
    // Check if user has an absolute role to ignore all authorization validations and return
    if (this.userHasRole(this.ROLES.admin)) {
      this.absoluteAuth = true;
      return true;
    }
    return false;
  }

  async doBusiness() {
    // Call DbFunction
    // make an awaited call to the dbUpdateInvitation function to update the invitation and return the result to the controller
    const invitation = await dbUpdateInvitation(this);

    return invitation;
  }

  async raiseEvent() {
    InvitationUpdatedPublisher.Publish(this.output, this.session).catch(
      (err) => {
        console.log("Publisher Error in Rest Controller:", err);
      },
    );
  }

  async getRouteQuery() {
    return { $and: [{ id: this.invitationId }, { isActive: true }] };

    // handle permission filter later
  }

  async getWhereClause() {
    const { convertUserQueryToSequelizeQuery } = require("common");

    const routeQuery = await this.getRouteQuery();

    return convertUserQueryToSequelizeQuery(routeQuery);
  }

  async getDataClause() {
    const { hashString } = require("common");

    const dataClause = {
      email: this.email,
      claimedByUserId: this.claimedByUserId,
      expiresAt: this.expiresAt,
      status: this.status,
      usedAt: this.usedAt,
      note: this.note,
    };

    return dataClause;
  }
}

module.exports = UpdateInvitationManager;
