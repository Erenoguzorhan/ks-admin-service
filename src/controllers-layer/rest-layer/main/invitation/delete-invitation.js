const { DeleteInvitationManager } = require("managers");

const AdminRestController = require("../../AdminServiceRestController");

class DeleteInvitationRestController extends AdminRestController {
  constructor(req, res) {
    super("deleteInvitation", "deleteinvitation", req, res);
    this.dataName = "invitation";
    this.crudType = "delete";
    this.status = 200;
    this.httpMethod = "DELETE";
  }

  createApiManager() {
    return new DeleteInvitationManager(this._req, "rest");
  }
}

const deleteInvitation = async (req, res, next) => {
  const deleteInvitationRestController = new DeleteInvitationRestController(
    req,
    res,
  );
  try {
    await deleteInvitationRestController.processRequest();
  } catch (err) {
    return next(err);
  }
};

module.exports = deleteInvitation;
