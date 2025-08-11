const { GetInvitationManager } = require("managers");

const AdminRestController = require("../../AdminServiceRestController");

class GetInvitationRestController extends AdminRestController {
  constructor(req, res) {
    super("getInvitation", "getinvitation", req, res);
    this.dataName = "invitation";
    this.crudType = "get";
    this.status = 200;
    this.httpMethod = "GET";
  }

  createApiManager() {
    return new GetInvitationManager(this._req, "rest");
  }
}

const getInvitation = async (req, res, next) => {
  const getInvitationRestController = new GetInvitationRestController(req, res);
  try {
    await getInvitationRestController.processRequest();
  } catch (err) {
    return next(err);
  }
};

module.exports = getInvitation;
