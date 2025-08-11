const { UpdateInvitationManager } = require("managers");

const AdminRestController = require("../../AdminServiceRestController");

class UpdateInvitationRestController extends AdminRestController {
  constructor(req, res) {
    super("updateInvitation", "updateinvitation", req, res);
    this.dataName = "invitation";
    this.crudType = "update";
    this.status = 200;
    this.httpMethod = "PATCH";
  }

  createApiManager() {
    return new UpdateInvitationManager(this._req, "rest");
  }
}

const updateInvitation = async (req, res, next) => {
  const updateInvitationRestController = new UpdateInvitationRestController(
    req,
    res,
  );
  try {
    await updateInvitationRestController.processRequest();
  } catch (err) {
    return next(err);
  }
};

module.exports = updateInvitation;
