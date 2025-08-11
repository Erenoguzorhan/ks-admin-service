const RegistrationPolicyManager = require("./RegistrationPolicyManager");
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
const { dbGetRegistrationpolicy } = require("dbLayer");

class GetRegistrationPolicyManager extends RegistrationPolicyManager {
  constructor(request, controllerType) {
    super(request, {
      name: "getRegistrationPolicy",
      controllerType: controllerType,
      pagination: false,
      crudType: "get",
      loginRequired: true,
      hasShareToken: false,
    });

    this.dataName = "registrationPolicy";
  }

  parametersToJson(jsonObj) {
    super.parametersToJson(jsonObj);
    jsonObj.registrationPolicyId = this.registrationPolicyId;
  }

  readRestParameters(request) {
    this.registrationPolicyId = request.params?.registrationPolicyId;
    this.requestData = request.body;
    this.queryData = request.query ?? {};
    const url = request.url;
    this.urlPath = url.slice(1).split("/").join(".");
  }

  readMcpParameters(request) {
    this.registrationPolicyId = request.mcpParams.registrationPolicyId;
    this.requestData = request.mcpParams;
  }

  async transformParameters() {}

  async setVariables() {}

  checkParameters() {
    if (this.registrationPolicyId == null) {
      throw new BadRequestError("errMsg_registrationPolicyIdisRequired");
    }

    // ID
    if (
      this.registrationPolicyId &&
      !isValidObjectId(this.registrationPolicyId) &&
      !isValidUUID(this.registrationPolicyId)
    ) {
      throw new BadRequestError("errMsg_registrationPolicyIdisNotAValidID");
    }
  }

  setOwnership() {
    this.isOwner = false;
    if (!this.session || !this.session.userId) return;

    this.isOwner = this.registrationPolicy?._owner === this.session.userId;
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
    // make an awaited call to the dbGetRegistrationpolicy function to get the registrationpolicy and return the result to the controller
    const registrationpolicy = await dbGetRegistrationpolicy(this);

    return registrationpolicy;
  }

  async getRouteQuery() {
    return { id: this.registrationPolicyId };

    // handle permission filter later
  }

  async getWhereClause() {
    const { convertUserQueryToSequelizeQuery } = require("common");

    const routeQuery = await this.getRouteQuery();

    return convertUserQueryToSequelizeQuery(routeQuery);
  }
}

module.exports = GetRegistrationPolicyManager;
