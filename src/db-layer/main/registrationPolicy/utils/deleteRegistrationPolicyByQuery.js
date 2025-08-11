const { HttpServerError, BadRequestError } = require("common");
const { RegistrationPolicy } = require("models");
const { Op } = require("sequelize");
// shoul i add softdelete condition?
const deleteRegistrationPolicyByQuery = async (query) => {
  try {
    if (!query || typeof query !== "object") {
      throw new BadRequestError(
        "Invalid query provided. Query must be an object.",
      );
    }

    const rows = await RegistrationPolicy.findAll({ where: query });
    if (!rows || rows.length === 0) return [];

    await RegistrationPolicy.destroy({ where: query });
    return rows.map((item) => item.getData());
  } catch (err) {
    throw new HttpServerError(
      "errMsg_dbErrorWhenDeletingRegistrationPolicyByQuery",
      err,
    );
  }
};

module.exports = deleteRegistrationPolicyByQuery;
