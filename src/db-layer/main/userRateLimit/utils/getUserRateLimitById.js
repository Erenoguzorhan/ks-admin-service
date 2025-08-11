const { HttpServerError } = require("common");

let { UserRateLimit } = require("models");
const { hexaLogger } = require("common");
const { Op } = require("sequelize");

const getUserRateLimitById = async (userRateLimitId) => {
  try {
    const userRateLimit = Array.isArray(userRateLimitId)
      ? await UserRateLimit.findAll({
          where: {
            id: { [Op.in]: userRateLimitId },
            isActive: true,
          },
        })
      : await UserRateLimit.findOne({
          where: {
            id: userRateLimitId,
            isActive: true,
          },
        });

    if (!userRateLimit) {
      return null;
    }
    return Array.isArray(userRateLimitId)
      ? userRateLimit.map((item) => item.getData())
      : userRateLimit.getData();
  } catch (err) {
    console.log(err);
    throw new HttpServerError(
      "errMsg_dbErrorWhenRequestingUserRateLimitById",
      err,
    );
  }
};

module.exports = getUserRateLimitById;
