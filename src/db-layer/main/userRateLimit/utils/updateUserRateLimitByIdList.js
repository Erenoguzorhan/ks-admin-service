const { HttpServerError } = require("common");

const { UserRateLimit } = require("models");
const { Op } = require("sequelize");

const updateUserRateLimitByIdList = async (idList, dataClause) => {
  try {
    let rowsCount = null;
    let rows = null;

    const options = {
      where: { id: { [Op.in]: idList }, isActive: true },
      returning: true,
    };

    [rowsCount, rows] = await UserRateLimit.update(dataClause, options);
    const userRateLimitIdList = rows.map((item) => item.id);
    return userRateLimitIdList;
  } catch (err) {
    throw new HttpServerError(
      "errMsg_dbErrorWhenUpdatingUserRateLimitByIdList",
      err,
    );
  }
};

module.exports = updateUserRateLimitByIdList;
