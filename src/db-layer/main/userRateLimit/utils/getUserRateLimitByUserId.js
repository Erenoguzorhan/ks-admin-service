const {
  HttpServerError,
  BadRequestError,
  NotAuthenticatedError,
  ForbiddenError,
  NotFoundError,
} = require("common");
const { hexaLogger } = require("common");
const { UserRateLimit } = require("models");
const { Op } = require("sequelize");

const getUserRateLimitByUserId = async (userId) => {
  try {
    const userRateLimit = await UserRateLimit.findOne({
      where: {
        userId: userId,
        isActive: true,
      },
    });

    if (!userRateLimit) {
      return null;
    }
    return userRateLimit.getData();
  } catch (err) {
    throw new HttpServerError(
      "errMsg_dbErrorWhenRequestingUserRateLimitByUserId",
      err,
    );
  }
};

module.exports = getUserRateLimitByUserId;
