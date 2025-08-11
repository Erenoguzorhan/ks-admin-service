const { HttpServerError, NotFoundError } = require("common");
const { hexaLogger } = require("common");

const {
  RegistrationPolicy,
  Invitation,
  UserRateLimit,
  ComplianceAudit,
} = require("models");
const { Op } = require("sequelize");

const getUserRateLimitAggById = async (userRateLimitId) => {
  try {
    const forWhereClause = false;
    const includes = [];

    const userRateLimit = Array.isArray(userRateLimitId)
      ? await UserRateLimit.findAll({
          where: {
            id: { [Op.in]: userRateLimitId },
            isActive: true,
          },
          include: includes,
        })
      : await UserRateLimit.findOne({
          where: {
            id: userRateLimitId,
            isActive: true,
          },
          include: includes,
        });

    if (!userRateLimit) {
      return null;
    }

    const userRateLimitData =
      Array.isArray(userRateLimitId) && userRateLimitId.length > 0
        ? userRateLimit.map((item) => item.getData())
        : userRateLimit.getData();
    await UserRateLimit.getCqrsJoins(userRateLimitData);
    return userRateLimitData;
  } catch (err) {
    throw new HttpServerError(
      "errMsg_dbErrorWhenRequestingUserRateLimitAggById",
      err,
    );
  }
};

module.exports = getUserRateLimitAggById;
