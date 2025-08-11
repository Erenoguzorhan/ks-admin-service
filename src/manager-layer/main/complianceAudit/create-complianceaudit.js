const ComplianceAuditManager = require("./ComplianceAuditManager");
const { isValidObjectId, isValidUUID, PaymentGateError } = require("common");
const { hexaLogger } = require("common");
const { ElasticIndexer } = require("serviceCommon");
const {
  ComplianceauditCreatedPublisher,
} = require("../../route-events/publishers");

const {
  HttpServerError,
  BadRequestError,
  NotAuthenticatedError,
  ForbiddenError,
  NotFoundError,
} = require("common");
const { dbCreateComplianceaudit } = require("dbLayer");

class CreateComplianceAuditManager extends ComplianceAuditManager {
  constructor(request, controllerType) {
    super(request, {
      name: "createComplianceAudit",
      controllerType: controllerType,
      pagination: false,
      crudType: "create",
      loginRequired: true,
      hasShareToken: false,
    });

    this.dataName = "complianceAudit";
  }

  parametersToJson(jsonObj) {
    super.parametersToJson(jsonObj);
    jsonObj.auditType = this.auditType;
    jsonObj.actorUserId = this.actorUserId;
    jsonObj.targetService = this.targetService;
    jsonObj.status = this.status;
    jsonObj.findings = this.findings;
    jsonObj.note = this.note;
  }

  readRestParameters(request) {
    this.auditType = request.body?.auditType;
    this.actorUserId = request.body?.actorUserId;
    this.targetService = request.body?.targetService;
    this.status = request.body?.status;
    this.findings = request.body?.findings;
    this.note = request.body?.note;
    this.id = request.body?.id ?? request.query?.id ?? request.id;
    this.requestData = request.body;
    this.queryData = request.query ?? {};
    const url = request.url;
    this.urlPath = url.slice(1).split("/").join(".");
  }

  readMcpParameters(request) {
    this.auditType = request.mcpParams.auditType;
    this.actorUserId = request.mcpParams.actorUserId;
    this.targetService = request.mcpParams.targetService;
    this.status = request.mcpParams.status;
    this.findings = request.mcpParams.findings;
    this.note = request.mcpParams.note;
    this.id = request.mcpParams?.id;
    this.requestData = request.mcpParams;
  }

  async transformParameters() {}

  async setVariables() {}

  checkParameters() {
    if (this.auditType == null) {
      throw new BadRequestError("errMsg_auditTypeisRequired");
    }

    if (this.actorUserId == null) {
      throw new BadRequestError("errMsg_actorUserIdisRequired");
    }

    if (this.status == null) {
      throw new BadRequestError("errMsg_statusisRequired");
    }

    // ID
    if (
      this.actorUserId &&
      !isValidObjectId(this.actorUserId) &&
      !isValidUUID(this.actorUserId)
    ) {
      throw new BadRequestError("errMsg_actorUserIdisNotAValidID");
    }
  }

  setOwnership() {
    this.isOwner = false;
    if (!this.session || !this.session.userId) return;

    this.isOwner = this.complianceAudit?._owner === this.session.userId;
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
    // make an awaited call to the dbCreateComplianceaudit function to create the complianceaudit and return the result to the controller
    const complianceaudit = await dbCreateComplianceaudit(this);

    return complianceaudit;
  }

  async raiseEvent() {
    ComplianceauditCreatedPublisher.Publish(this.output, this.session).catch(
      (err) => {
        console.log("Publisher Error in Rest Controller:", err);
      },
    );
  }

  async getDataClause() {
    const { newUUID } = require("common");

    const { hashString } = require("common");

    if (this.id) this.complianceAuditId = this.id;
    if (!this.complianceAuditId) this.complianceAuditId = newUUID(false);

    const dataClause = {
      id: this.complianceAuditId,
      auditType: this.auditType,
      actorUserId: this.actorUserId,
      targetService: this.targetService,
      status: this.status,
      findings: this.findings
        ? typeof this.findings == "string"
          ? JSON.parse(this.findings)
          : this.findings
        : null,
      note: this.note,
    };

    return dataClause;
  }
}

module.exports = CreateComplianceAuditManager;
