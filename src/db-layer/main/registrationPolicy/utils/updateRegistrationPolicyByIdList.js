const { HttpServerError } = require("common");

const { RegistrationPolicy } = require("models");
const { Op } = require("sequelize");

const updateRegistrationPolicyByIdList = async (idList, dataClause) => {
  try {
    let rowsCount = null;
    let rows = null;

    const options = { where: { id: { [Op.in]: idList } }, returning: true };

    [rowsCount, rows] = await RegistrationPolicy.update(dataClause, options);
    const registrationPolicyIdList = rows.map((item) => item.id);
    return registrationPolicyIdList;
  } catch (err) {
    throw new HttpServerError(
      "errMsg_dbErrorWhenUpdatingRegistrationPolicyByIdList",
      err,
    );
  }
};

module.exports = updateRegistrationPolicyByIdList;
