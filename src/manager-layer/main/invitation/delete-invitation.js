const InvitationManager = require("./InvitationManager");
const { isValidObjectId, isValidUUID, PaymentGateError } = require("common");
const { hexaLogger } = require("common");
const { ElasticIndexer } = require("serviceCommon");
const { InvitationDeletedPublisher } = require("../../route-events/publishers");

const {
  HttpServerError,
  BadRequestError,
  NotAuthenticatedError,
  ForbiddenError,
  NotFoundError,
} = require("common");
const { dbDeleteInvitation } = require("dbLayer");

class DeleteInvitationManager extends InvitationManager {
  constructor(request, controllerType) {
    super(request, {
      name: "deleteInvitation",
      controllerType: controllerType,
      pagination: false,
      crudType: "delete",
      loginRequired: true,
      hasShareToken: false,
    });

    this.dataName = "invitation";
  }

  parametersToJson(jsonObj) {
    super.parametersToJson(jsonObj);
    jsonObj.invitationId = this.invitationId;
  }

  readRestParameters(request) {
    this.invitationId = request.params?.invitationId;
    this.requestData = request.body;
    this.queryData = request.query ?? {};
    const url = request.url;
    this.urlPath = url.slice(1).split("/").join(".");
  }

  readMcpParameters(request) {
    this.invitationId = request.mcpParams.invitationId;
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
    // make an awaited call to the dbDeleteInvitation function to delete the invitation and return the result to the controller
    const invitation = await dbDeleteInvitation(this);

    return invitation;
  }

  async raiseEvent() {
    InvitationDeletedPublisher.Publish(this.output, this.session).catch(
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
}

module.exports = DeleteInvitationManager;
