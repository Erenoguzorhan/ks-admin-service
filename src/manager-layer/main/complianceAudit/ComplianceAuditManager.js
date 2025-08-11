const { HttpServerError, HttpError, PaymentGateError } = require("common");
const { hexaLogger } = require("common");
const { ElasticIndexer } = require("serviceCommon");

const AdminServiceManager = require("../../service-manager/AdminServiceManager");

/* Base Class For the Crud Routes Of DbObject ComplianceAudit */
class ComplianceAuditManager extends AdminServiceManager {
  constructor(request, options) {
    super(request, options);
    this.objectName = "complianceAudit";
    this.modelName = "ComplianceAudit";
  }

  toJSON() {
    const jsonObj = super.toJSON();

    return jsonObj;
  }
}

module.exports = ComplianceAuditManager;
