const ComplianceAuditManager = require("./ComplianceAuditManager");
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
const { dbGetComplianceaudit } = require("dbLayer");

class GetComplianceAuditManager extends ComplianceAuditManager {
  constructor(request, controllerType) {
    super(request, {
      name: "getComplianceAudit",
      controllerType: controllerType,
      pagination: false,
      crudType: "get",
      loginRequired: true,
      hasShareToken: false,
    });

    this.dataName = "complianceAudit";
  }

  parametersToJson(jsonObj) {
    super.parametersToJson(jsonObj);
    jsonObj.complianceAuditId = this.complianceAuditId;
  }

  readRestParameters(request) {
    this.complianceAuditId = request.params?.complianceAuditId;
    this.requestData = request.body;
    this.queryData = request.query ?? {};
    const url = request.url;
    this.urlPath = url.slice(1).split("/").join(".");
  }

  readMcpParameters(request) {
    this.complianceAuditId = request.mcpParams.complianceAuditId;
    this.requestData = request.mcpParams;
  }

  async transformParameters() {}

  async setVariables() {}

  checkParameters() {
    if (this.complianceAuditId == null) {
      throw new BadRequestError("errMsg_complianceAuditIdisRequired");
    }

    // ID
    if (
      this.complianceAuditId &&
      !isValidObjectId(this.complianceAuditId) &&
      !isValidUUID(this.complianceAuditId)
    ) {
      throw new BadRequestError("errMsg_complianceAuditIdisNotAValidID");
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
    // make an awaited call to the dbGetComplianceaudit function to get the complianceaudit and return the result to the controller
    const complianceaudit = await dbGetComplianceaudit(this);

    return complianceaudit;
  }

  async getRouteQuery() {
    return { $and: [{ id: this.complianceAuditId }, { isActive: true }] };

    // handle permission filter later
  }

  async getWhereClause() {
    const { convertUserQueryToSequelizeQuery } = require("common");

    const routeQuery = await this.getRouteQuery();

    return convertUserQueryToSequelizeQuery(routeQuery);
  }
}

module.exports = GetComplianceAuditManager;
