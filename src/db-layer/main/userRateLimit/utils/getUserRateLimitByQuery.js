const { HttpServerError, BadRequestError } = require("common");

const { UserRateLimit } = require("models");
const { Op } = require("sequelize");
const { hexaLogger } = require("common");

const getUserRateLimitByQuery = async (query) => {
  try {
    if (!query || typeof query !== "object") {
      throw new BadRequestError(
        "Invalid query provided. Query must be an object.",
      );
    }

    const userRateLimit = await UserRateLimit.findOne({
      where: { ...query, isActive: true },
    });

    if (!userRateLimit) return null;
    return userRateLimit.getData();
  } catch (err) {
    throw new HttpServerError(
      "errMsg_dbErrorWhenRequestingUserRateLimitByQuery",
      err,
    );
  }
};

module.exports = getUserRateLimitByQuery;
