const UserRateLimitManager = require("./UserRateLimitManager");
const { isValidObjectId, isValidUUID, PaymentGateError } = require("common");
const { hexaLogger } = require("common");
const { ElasticIndexer } = require("serviceCommon");
const {
  UserratelimitCreatedPublisher,
} = require("../../route-events/publishers");

const {
  HttpServerError,
  BadRequestError,
  NotAuthenticatedError,
  ForbiddenError,
  NotFoundError,
} = require("common");
const { dbCreateUserratelimit } = require("dbLayer");

class CreateUserRateLimitManager extends UserRateLimitManager {
  constructor(request, controllerType) {
    super(request, {
      name: "createUserRateLimit",
      controllerType: controllerType,
      pagination: false,
      crudType: "create",
      loginRequired: true,
      hasShareToken: false,
    });

    this.dataName = "userRateLimit";
  }

  parametersToJson(jsonObj) {
    super.parametersToJson(jsonObj);
    jsonObj.userId = this.userId;
    jsonObj.rateLimitPerMinute = this.rateLimitPerMinute;
    jsonObj.rateLimitPerHour = this.rateLimitPerHour;
    jsonObj.rateLimitPerDay = this.rateLimitPerDay;
    jsonObj.enforceCustomRateLimits = this.enforceCustomRateLimits;
    jsonObj.lastModifiedByUserId = this.lastModifiedByUserId;
    jsonObj.note = this.note;
  }

  readRestParameters(request) {
    this.userId = request.body?.userId;
    this.rateLimitPerMinute = request.body?.rateLimitPerMinute;
    this.rateLimitPerHour = request.body?.rateLimitPerHour;
    this.rateLimitPerDay = request.body?.rateLimitPerDay;
    this.enforceCustomRateLimits = request.body?.enforceCustomRateLimits;
    this.lastModifiedByUserId = request.body?.lastModifiedByUserId;
    this.note = request.body?.note;
    this.id = request.body?.id ?? request.query?.id ?? request.id;
    this.requestData = request.body;
    this.queryData = request.query ?? {};
    const url = request.url;
    this.urlPath = url.slice(1).split("/").join(".");
  }

  readMcpParameters(request) {
    this.userId = request.mcpParams.userId;
    this.rateLimitPerMinute = request.mcpParams.rateLimitPerMinute;
    this.rateLimitPerHour = request.mcpParams.rateLimitPerHour;
    this.rateLimitPerDay = request.mcpParams.rateLimitPerDay;
    this.enforceCustomRateLimits = request.mcpParams.enforceCustomRateLimits;
    this.lastModifiedByUserId = request.mcpParams.lastModifiedByUserId;
    this.note = request.mcpParams.note;
    this.id = request.mcpParams?.id;
    this.requestData = request.mcpParams;
  }

  async transformParameters() {}

  async setVariables() {}

  checkParameters() {
    if (this.userId == null) {
      throw new BadRequestError("errMsg_userIdisRequired");
    }

    if (this.rateLimitPerMinute == null) {
      throw new BadRequestError("errMsg_rateLimitPerMinuteisRequired");
    }

    if (this.rateLimitPerHour == null) {
      throw new BadRequestError("errMsg_rateLimitPerHourisRequired");
    }

    if (this.rateLimitPerDay == null) {
      throw new BadRequestError("errMsg_rateLimitPerDayisRequired");
    }

    if (this.enforceCustomRateLimits == null) {
      throw new BadRequestError("errMsg_enforceCustomRateLimitsisRequired");
    }

    // ID
    if (
      this.userId &&
      !isValidObjectId(this.userId) &&
      !isValidUUID(this.userId)
    ) {
      throw new BadRequestError("errMsg_userIdisNotAValidID");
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
    // make an awaited call to the dbCreateUserratelimit function to create the userratelimit and return the result to the controller
    const userratelimit = await dbCreateUserratelimit(this);

    return userratelimit;
  }

  async raiseEvent() {
    UserratelimitCreatedPublisher.Publish(this.output, this.session).catch(
      (err) => {
        console.log("Publisher Error in Rest Controller:", err);
      },
    );
  }

  async getDataClause() {
    const { newUUID } = require("common");

    const { hashString } = require("common");

    if (this.id) this.userRateLimitId = this.id;
    if (!this.userRateLimitId) this.userRateLimitId = newUUID(false);

    const dataClause = {
      id: this.userRateLimitId,
      userId: this.userId,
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

module.exports = CreateUserRateLimitManager;
