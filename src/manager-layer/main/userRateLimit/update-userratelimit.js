const UserRateLimitManager = require("./UserRateLimitManager");
const { isValidObjectId, isValidUUID, PaymentGateError } = require("common");
const { hexaLogger } = require("common");
const { ElasticIndexer } = require("serviceCommon");
const {
  UserratelimitUpdatedPublisher,
} = require("../../route-events/publishers");

const {
  HttpServerError,
  BadRequestError,
  NotAuthenticatedError,
  ForbiddenError,
  NotFoundError,
} = require("common");
const { dbUpdateUserratelimit } = require("dbLayer");

class UpdateUserRateLimitManager extends UserRateLimitManager {
  constructor(request, controllerType) {
    super(request, {
      name: "updateUserRateLimit",
      controllerType: controllerType,
      pagination: false,
      crudType: "update",
      loginRequired: true,
      hasShareToken: false,
    });

    this.dataName = "userRateLimit";
  }

  parametersToJson(jsonObj) {
    super.parametersToJson(jsonObj);
    jsonObj.userRateLimitId = this.userRateLimitId;
    jsonObj.rateLimitPerMinute = this.rateLimitPerMinute;
    jsonObj.rateLimitPerHour = this.rateLimitPerHour;
    jsonObj.rateLimitPerDay = this.rateLimitPerDay;
    jsonObj.enforceCustomRateLimits = this.enforceCustomRateLimits;
    jsonObj.lastModifiedByUserId = this.lastModifiedByUserId;
    jsonObj.note = this.note;
  }

  readRestParameters(request) {
    this.userRateLimitId = request.params?.userRateLimitId;
    this.rateLimitPerMinute = request.body?.rateLimitPerMinute;
    this.rateLimitPerHour = request.body?.rateLimitPerHour;
    this.rateLimitPerDay = request.body?.rateLimitPerDay;
    this.enforceCustomRateLimits = request.body?.enforceCustomRateLimits;
    this.lastModifiedByUserId = request.body?.lastModifiedByUserId;
    this.note = request.body?.note;
    this.requestData = request.body;
    this.queryData = request.query ?? {};
    const url = request.url;
    this.urlPath = url.slice(1).split("/").join(".");
  }

  readMcpParameters(request) {
    this.userRateLimitId = request.mcpParams.userRateLimitId;
    this.rateLimitPerMinute = request.mcpParams.rateLimitPerMinute;
    this.rateLimitPerHour = request.mcpParams.rateLimitPerHour;
    this.rateLimitPerDay = request.mcpParams.rateLimitPerDay;
    this.enforceCustomRateLimits = request.mcpParams.enforceCustomRateLimits;
    this.lastModifiedByUserId = request.mcpParams.lastModifiedByUserId;
    this.note = request.mcpParams.note;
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

    // ID
    if (
      this.lastModifiedByUserId &&
      !isValidObjectId(this.lastModifiedByUserId) &&
      !isValidUUID(this.lastModifiedByUserId)
    ) {
      throw new BadRequestError("errMsg_lastModifiedByUserIdisNotAValidID");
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
    // make an awaited call to the dbUpdateUserratelimit function to update the userratelimit and return the result to the controller
    const userratelimit = await dbUpdateUserratelimit(this);

    return userratelimit;
  }

  async raiseEvent() {
    UserratelimitUpdatedPublisher.Publish(this.output, this.session).catch(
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

  async getDataClause() {
    const { hashString } = require("common");

    const dataClause = {
      rateLimitPerMinute: this.rateLimitPerMinute,
      rateLimitPerHour: this.rateLimitPerHour,
      rateLimitPerDay: this.rateLimitPerDay,
      enforceCustomRateLimits: this.enforceCustomRateLimits,
      lastModifiedByUserId: this.lastModifiedByUserId,
      note: this.note,
    };

    return dataClause;
  }
}

module.exports = UpdateUserRateLimitManager;
