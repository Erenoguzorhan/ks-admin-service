const UserRateLimitManager = require("./UserRateLimitManager");
const { isValidObjectId, isValidUUID, PaymentGateError } = require("common");
const { hexaLogger } = require("common");
const { ElasticIndexer } = require("serviceCommon");
const {
  UserratelimitDeletedPublisher,
} = require("../../route-events/publishers");

const {
  HttpServerError,
  BadRequestError,
  NotAuthenticatedError,
  ForbiddenError,
  NotFoundError,
} = require("common");
const { dbDeleteUserratelimit } = require("dbLayer");

class DeleteUserRateLimitManager extends UserRateLimitManager {
  constructor(request, controllerType) {
    super(request, {
      name: "deleteUserRateLimit",
      controllerType: controllerType,
      pagination: false,
      crudType: "delete",
      loginRequired: true,
      hasShareToken: false,
    });

    this.dataName = "userRateLimit";
  }

  parametersToJson(jsonObj) {
    super.parametersToJson(jsonObj);
    jsonObj.userRateLimitId = this.userRateLimitId;
  }

  readRestParameters(request) {
    this.userRateLimitId = request.params?.userRateLimitId;
    this.requestData = request.body;
    this.queryData = request.query ?? {};
    const url = request.url;
    this.urlPath = url.slice(1).split("/").join(".");
  }

  readMcpParameters(request) {
    this.userRateLimitId = request.mcpParams.userRateLimitId;
    this.requestData = request.mcpParams;
  }

  async transformParameters() {}

  async setVariables() {}

  async fetchInstance() {
    const { getUserRateLimitById } = require("dbLayer");
    this.userRateLimit = await getUserRateLimitById(this.userRateLimitId);
    if (!this.userRateLimit) {
      throw new NotFoundError("errMsg_RecordNotFound");
    }
  }

  checkParameters() {
    if (this.userRateLimitId == null) {
      throw new BadRequestError("errMsg_userRateLimitIdisRequired");
    }

    // ID
    if (
      this.userRateLimitId &&
      !isValidObjectId(this.userRateLimitId) &&
      !isValidUUID(this.userRateLimitId)
    ) {
      throw new BadRequestError("errMsg_userRateLimitIdisNotAValidID");
    }
  }

  setOwnership() {
    this.isOwner = false;
    if (!this.session || !this.session.userId) return;

    this.isOwner = this.userRateLimit?._owner === this.session.userId;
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
    // make an awaited call to the dbDeleteUserratelimit function to delete the userratelimit and return the result to the controller
    const userratelimit = await dbDeleteUserratelimit(this);

    return userratelimit;
  }

  async raiseEvent() {
    UserratelimitDeletedPublisher.Publish(this.output, this.session).catch(
      (err) => {
        console.log("Publisher Error in Rest Controller:", err);
      },
    );
  }

  async getRouteQuery() {
    return { $and: [{ id: this.userRateLimitId }, { isActive: true }] };

    // handle permission filter later
  }

  async getWhereClause() {
    const { convertUserQueryToSequelizeQuery } = require("common");

    const routeQuery = await this.getRouteQuery();

    return convertUserQueryToSequelizeQuery(routeQuery);
  }
}

module.exports = DeleteUserRateLimitManager;
