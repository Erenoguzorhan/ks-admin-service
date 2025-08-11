const InvitationManager = require("./InvitationManager");
const { isValidObjectId, isValidUUID, PaymentGateError } = require("common");
const { hexaLogger } = require("common");
const { ElasticIndexer } = require("serviceCommon");
const { InvitationCreatedPublisher } = require("../../route-events/publishers");

const {
  HttpServerError,
  BadRequestError,
  NotAuthenticatedError,
  ForbiddenError,
  NotFoundError,
} = require("common");
const { dbCreateInvitation } = require("dbLayer");

class CreateInvitationManager extends InvitationManager {
  constructor(request, controllerType) {
    super(request, {
      name: "createInvitation",
      controllerType: controllerType,
      pagination: false,
      crudType: "create",
      loginRequired: true,
      hasShareToken: false,
    });

    this.dataName = "invitation";
  }

  parametersToJson(jsonObj) {
    super.parametersToJson(jsonObj);
    jsonObj.inviteCode = this.inviteCode;
    jsonObj.email = this.email;
    jsonObj.invitedByUserId = this.invitedByUserId;
    jsonObj.claimedByUserId = this.claimedByUserId;
    jsonObj.createdAtInvite = this.createdAtInvite;
    jsonObj.expiresAt = this.expiresAt;
    jsonObj.status = this.status;
    jsonObj.usedAt = this.usedAt;
    jsonObj.note = this.note;
  }

  readRestParameters(request) {
    this.inviteCode = request.body?.inviteCode;
    this.email = request.body?.email;
    this.invitedByUserId = request.body?.invitedByUserId;
    this.claimedByUserId = request.body?.claimedByUserId;
    this.createdAtInvite = request.body?.createdAtInvite;
    this.expiresAt = request.body?.expiresAt;
    this.status = request.body?.status;
    this.usedAt = request.body?.usedAt;
    this.note = request.body?.note;
    this.id = request.body?.id ?? request.query?.id ?? request.id;
    this.requestData = request.body;
    this.queryData = request.query ?? {};
    const url = request.url;
    this.urlPath = url.slice(1).split("/").join(".");
  }

  readMcpParameters(request) {
    this.inviteCode = request.mcpParams.inviteCode;
    this.email = request.mcpParams.email;
    this.invitedByUserId = request.mcpParams.invitedByUserId;
    this.claimedByUserId = request.mcpParams.claimedByUserId;
    this.createdAtInvite = request.mcpParams.createdAtInvite;
    this.expiresAt = request.mcpParams.expiresAt;
    this.status = request.mcpParams.status;
    this.usedAt = request.mcpParams.usedAt;
    this.note = request.mcpParams.note;
    this.id = request.mcpParams?.id;
    this.requestData = request.mcpParams;
  }

  async transformParameters() {}

  async setVariables() {}

  checkParameters() {
    if (this.inviteCode == null) {
      throw new BadRequestError("errMsg_inviteCodeisRequired");
    }

    if (this.email == null) {
      throw new BadRequestError("errMsg_emailisRequired");
    }

    if (this.invitedByUserId == null) {
      throw new BadRequestError("errMsg_invitedByUserIdisRequired");
    }

    if (this.createdAtInvite == null) {
      throw new BadRequestError("errMsg_createdAtInviteisRequired");
    }

    if (this.status == null) {
      throw new BadRequestError("errMsg_statusisRequired");
    }

    // ID
    if (
      this.invitedByUserId &&
      !isValidObjectId(this.invitedByUserId) &&
      !isValidUUID(this.invitedByUserId)
    ) {
      throw new BadRequestError("errMsg_invitedByUserIdisNotAValidID");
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
    // make an awaited call to the dbCreateInvitation function to create the invitation and return the result to the controller
    const invitation = await dbCreateInvitation(this);

    return invitation;
  }

  async raiseEvent() {
    InvitationCreatedPublisher.Publish(this.output, this.session).catch(
      (err) => {
        console.log("Publisher Error in Rest Controller:", err);
      },
    );
  }

  async getDataClause() {
    const { newUUID } = require("common");

    const { hashString } = require("common");

    if (this.id) this.invitationId = this.id;
    if (!this.invitationId) this.invitationId = newUUID(false);

    const dataClause = {
      id: this.invitationId,
      inviteCode: this.inviteCode,
      email: this.email,
      invitedByUserId: this.invitedByUserId,
      claimedByUserId: this.claimedByUserId,
      createdAtInvite: this.createdAtInvite,
      expiresAt: this.expiresAt,
      status: this.status,
      usedAt: this.usedAt,
      note: this.note,
    };

    return dataClause;
  }
}

module.exports = CreateInvitationManager;
