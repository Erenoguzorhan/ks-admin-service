const InvitationManager = require("./InvitationManager");
const { isValidObjectId, isValidUUID, PaymentGateError } = require("common");
const { hexaLogger } = require("common");
const { ElasticIndexer } = require("serviceCommon");

const {
  HttpServerError,
  BadRequestError,
  NotAuthenticatedError,
  ForbiddenError,
  NotFoundError,
} = require("common");
const { dbGetInvitation } = require("dbLayer");

class GetInvitationManager extends InvitationManager {
  constructor(request, controllerType) {
    super(request, {
      name: "getInvitation",
      controllerType: controllerType,
      pagination: false,
      crudType: "get",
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
    // make an awaited call to the dbGetInvitation function to get the invitation and return the result to the controller
    const invitation = await dbGetInvitation(this);

    return invitation;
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

module.exports = GetInvitationManager;
