const { HttpServerError, BadRequestError } = require("common");

const { RegistrationPolicy } = require("models");
const { Op } = require("sequelize");

const updateRegistrationPolicyByQuery = async (dataClause, query) => {
  try {
    if (!query || typeof query !== "object") {
      throw new BadRequestError(
        "Invalid query provided. Query must be an object.",
      );
    }
    let rowsCount = null;
    let rows = null;

    const options = { where: query, returning: true };

    [rowsCount, rows] = await RegistrationPolicy.update(dataClause, options);

    if (!rowsCount) return [];
    return rows.map((item) => item.getData());
  } catch (err) {
    throw new HttpServerError(
      "errMsg_dbErrorWhenUpdatingRegistrationPolicyByQuery",
      err,
    );
  }
};

module.exports = updateRegistrationPolicyByQuery;
