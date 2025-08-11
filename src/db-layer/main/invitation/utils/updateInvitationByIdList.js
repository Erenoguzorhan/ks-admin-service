const { HttpServerError } = require("common");

const { Invitation } = require("models");
const { Op } = require("sequelize");

const updateInvitationByIdList = async (idList, dataClause) => {
  try {
    let rowsCount = null;
    let rows = null;

    const options = {
      where: { id: { [Op.in]: idList }, isActive: true },
      returning: true,
    };

    [rowsCount, rows] = await Invitation.update(dataClause, options);
    const invitationIdList = rows.map((item) => item.id);
    return invitationIdList;
  } catch (err) {
    throw new HttpServerError(
      "errMsg_dbErrorWhenUpdatingInvitationByIdList",
      err,
    );
  }
};

module.exports = updateInvitationByIdList;
