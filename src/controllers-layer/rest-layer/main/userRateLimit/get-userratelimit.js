const { GetUserRateLimitManager } = require("managers");

const AdminRestController = require("../../AdminServiceRestController");

class GetUserRateLimitRestController extends AdminRestController {
  constructor(req, res) {
    super("getUserRateLimit", "getuserratelimit", req, res);
    this.dataName = "userRateLimit";
    this.crudType = "get";
    this.status = 200;
    this.httpMethod = "GET";
  }

  createApiManager() {
    return new GetUserRateLimitManager(this._req, "rest");
  }
}

const getUserRateLimit = async (req, res, next) => {
  const getUserRateLimitRestController = new GetUserRateLimitRestController(
    req,
    res,
  );
  try {
    await getUserRateLimitRestController.processRequest();
  } catch (err) {
    return next(err);
  }
};

module.exports = getUserRateLimit;
