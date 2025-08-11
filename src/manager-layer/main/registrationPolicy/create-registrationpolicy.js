const RegistrationPolicyManager = require("./RegistrationPolicyManager");
const { isValidObjectId, isValidUUID, PaymentGateError } = require("common");
const { hexaLogger } = require("common");
const { ElasticIndexer } = require("serviceCommon");
const {
  RegistrationpolicyCreatedPublisher,
} = require("../../route-events/publishers");

const {
  HttpServerError,
  BadRequestError,
  NotAuthenticatedError,
  ForbiddenError,
  NotFoundError,
} = require("common");
const { dbCreateRegistrationpolicy } = require("dbLayer");

class CreateRegistrationPolicyManager extends RegistrationPolicyManager {
  constructor(request, controllerType) {
    super(request, {
      name: "createRegistrationPolicy",
      controllerType: controllerType,
      pagination: false,
      crudType: "create",
      loginRequired: true,
      hasShareToken: false,
    });

    this.dataName = "registrationPolicy";
  }

  parametersToJson(jsonObj) {
    super.parametersToJson(jsonObj);
    jsonObj.mode = this.mode;
    jsonObj.setByUserId = this.setByUserId;
    jsonObj.updatedAtPolicy = this.updatedAtPolicy;
    jsonObj.note = this.note;
  }

  readRestParameters(request) {
    this.mode = request.body?.mode;
    this.setByUserId = request.body?.setByUserId;
    this.updatedAtPolicy = request.body?.updatedAtPolicy;
    this.note = request.body?.note;
    this.id = request.body?.id ?? request.query?.id ?? request.id;
    this.requestData = request.body;
    this.queryData = request.query ?? {};
    const url = request.url;
    this.urlPath = url.slice(1).split("/").join(".");
  }

  readMcpParameters(request) {
    this.mode = request.mcpParams.mode;
    this.setByUserId = request.mcpParams.setByUserId;
    this.updatedAtPolicy = request.mcpParams.updatedAtPolicy;
    this.note = request.mcpParams.note;
    this.id = request.mcpParams?.id;
    this.requestData = request.mcpParams;
  }

  async transformParameters() {}

  async setVariables() {}

  checkParameters() {
    if (this.mode == null) {
      throw new BadRequestError("errMsg_modeisRequired");
    }

    if (this.setByUserId == null) {
      throw new BadRequestError("errMsg_setByUserIdisRequired");
    }

    if (this.updatedAtPolicy == null) {
      throw new BadRequestError("errMsg_updatedAtPolicyisRequired");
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
    // make an awaited call to the dbCreateRegistrationpolicy function to create the registrationpolicy and return the result to the controller
    const registrationpolicy = await dbCreateRegistrationpolicy(this);

    return registrationpolicy;
  }

  async raiseEvent() {
    RegistrationpolicyCreatedPublisher.Publish(this.output, this.session).catch(
      (err) => {
        console.log("Publisher Error in Rest Controller:", err);
      },
    );
  }

  async getDataClause() {
    const { newUUID } = require("common");

    const { hashString } = require("common");

    if (this.id) this.registrationPolicyId = this.id;
    if (!this.registrationPolicyId) this.registrationPolicyId = newUUID(false);

    const dataClause = {
      id: this.registrationPolicyId,
      mode: this.mode,
      setByUserId: this.setByUserId,
      updatedAtPolicy: this.updatedAtPolicy,
      note: this.note,
    };

    return dataClause;
  }
}

module.exports = CreateRegistrationPolicyManager;
