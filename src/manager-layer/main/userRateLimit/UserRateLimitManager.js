const { HttpServerError, HttpError, PaymentGateError } = require("common");
const { hexaLogger } = require("common");
const { ElasticIndexer } = require("serviceCommon");

const AdminServiceManager = require("../../service-manager/AdminServiceManager");

/* Base Class For the Crud Routes Of DbObject UserRateLimit */
class UserRateLimitManager extends AdminServiceManager {
  constructor(request, options) {
    super(request, options);
    this.objectName = "userRateLimit";
    this.modelName = "UserRateLimit";
  }

  toJSON() {
    const jsonObj = super.toJSON();

    return jsonObj;
  }
}

module.exports = UserRateLimitManager;
