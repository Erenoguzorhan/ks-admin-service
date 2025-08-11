const RegistrationPolicyManager = require("./RegistrationPolicyManager");
const { isValidObjectId, isValidUUID, PaymentGateError } = require("common");
const { hexaLogger } = require("common");
const { ElasticIndexer } = require("serviceCommon");
const {
  RegistrationpolicyUpdatedPublisher,
} = require("../../route-events/publishers");

const {
  HttpServerError,
  BadRequestError,
  NotAuthenticatedError,
  ForbiddenError,
  NotFoundError,
} = require("common");
const { dbUpdateRegistrationpolicy } = require("dbLayer");

class UpdateRegistrationPolicyManager extends RegistrationPolicyManager {
  constructor(request, controllerType) {
    super(request, {
      name: "updateRegistrationPolicy",
      controllerType: controllerType,
      pagination: false,
      crudType: "update",
      loginRequired: true,
      hasShareToken: false,
    });

    this.dataName = "registrationPolicy";
  }

  parametersToJson(jsonObj) {
    super.parametersToJson(jsonObj);
    jsonObj.registrationPolicyId = this.registrationPolicyId;
    jsonObj.mode = this.mode;
    jsonObj.setByUserId = this.setByUserId;
    jsonObj.updatedAtPolicy = this.updatedAtPolicy;
    jsonObj.note = this.note;
  }

  readRestParameters(request) {
    this.registrationPolicyId = request.params?.registrationPolicyId;
    this.mode = request.body?.mode;
    this.setByUserId = request.body?.setByUserId;
    this.updatedAtPolicy = request.body?.updatedAtPolicy;
    this.note = request.body?.note;
    this.requestData = request.body;
    this.queryData = request.query ?? {};
    const url = request.url;
    this.urlPath = url.slice(1).split("/").join(".");
  }

  readMcpParameters(request) {
    this.registrationPolicyId = request.mcpParams.registrationPolicyId;
    this.mode = request.mcpParams.mode;
    this.setByUserId = request.mcpParams.setByUserId;
    this.updatedAtPolicy = request.mcpParams.updatedAtPolicy;
    this.note = request.mcpParams.note;
    this.requestData = request.mcpParams;
  }

  async transformParameters() {}

  async setVariables() {}

  async fetchInstance() {
    const { getRegistrationPolicyById } = require("dbLayer");
    this.registrationPolicy = await getRegistrationPolicyById(
      this.registrationPolicyId,
    );
    if (!this.registrationPolicy) {
      throw new NotFoundError("errMsg_RecordNotFound");
    }
  }

  checkParameters() {
    if (this.registrationPolicyId == null) {
      throw new BadRequestError("errMsg_registrationPolicyIdisRequired");
    }

    if (this.mode == null) {
      throw new BadRequestError("errMsg_modeisRequired");
    }

    if (this.setByUserId == null) {
      throw new BadRequestError("errMsg_setByUserIdisRequired");
    }

    // ID
    if (
      this.registrationPolicyId &&
      !isValidObjectId(this.registrationPolicyId) &&
      !isValidUUID(this.registrationPolicyId)
    ) {
      throw new BadRequestError("errMsg_registrationPolicyIdisNotAValidID");
    }

    // ID
    if (
      this.setByUserId &&
      !isValidObjectId(this.setByUserId) &&
      !isValidUUID(this.setByUserId)
    ) {
      throw new BadRequestError("errMsg_setByUserIdisNotAValidID");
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
    // make an awaited call to the dbUpdateRegistrationpolicy function to update the registrationpolicy and return the result to the controller
    const registrationpolicy = await dbUpdateRegistrationpolicy(this);

    return registrationpolicy;
  }

  async raiseEvent() {
    RegistrationpolicyUpdatedPublisher.Publish(this.output, this.session).catch(
      (err) => {
        console.log("Publisher Error in Rest Controller:", err);
      },
    );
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

  async getDataClause() {
    const { hashString } = require("common");

    const dataClause = {
      mode: this.mode,
      setByUserId: this.setByUserId,
      updatedAtPolicy: this.updatedAtPolicy,
      note: this.note,
    };

    return dataClause;
  }
}

module.exports = UpdateRegistrationPolicyManager;
