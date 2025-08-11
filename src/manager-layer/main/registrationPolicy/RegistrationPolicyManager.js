const { HttpServerError, HttpError, PaymentGateError } = require("common");
const { hexaLogger } = require("common");
const { ElasticIndexer } = require("serviceCommon");

const AdminServiceManager = require("../../service-manager/AdminServiceManager");

/* Base Class For the Crud Routes Of DbObject RegistrationPolicy */
class RegistrationPolicyManager extends AdminServiceManager {
  constructor(request, options) {
    super(request, options);
    this.objectName = "registrationPolicy";
    this.modelName = "RegistrationPolicy";
  }

  toJSON() {
    const jsonObj = super.toJSON();

    return jsonObj;
  }
}

module.exports = RegistrationPolicyManager;
