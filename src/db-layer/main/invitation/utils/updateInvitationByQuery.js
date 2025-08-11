const { HttpServerError, BadRequestError } = require("common");

const { Invitation } = require("models");
const { Op } = require("sequelize");

const updateInvitationByQuery = async (dataClause, query) => {
  try {
    if (!query || typeof query !== "object") {
      throw new BadRequestError(
        "Invalid query provided. Query must be an object.",
      );
    }
    let rowsCount = null;
    let rows = null;

    const options = { where: { query, isActive: true }, returning: true };

    [rowsCount, rows] = await Invitation.update(dataClause, options);

    if (!rowsCount) return [];
    return rows.map((item) => item.getData());
  } catch (err) {
    throw new HttpServerError(
      "errMsg_dbErrorWhenUpdatingInvitationByQuery",
      err,
    );
  }
};

module.exports = updateInvitationByQuery;
