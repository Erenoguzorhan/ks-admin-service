const { HttpServerError, BadRequestError } = require("common");

const { UserRateLimit } = require("models");
const { Op } = require("sequelize");
const { hexaLogger } = require("common");

const getUserRateLimitListByQuery = async (query) => {
  try {
    if (!query || typeof query !== "object") {
      throw new BadRequestError(
        "Invalid query provided. Query must be an object.",
      );
    }

    const userRateLimit = await UserRateLimit.findAll({
      where: { ...query, isActive: true },
    });

    //should i add not found error or only return empty array?
    if (!userRateLimit || userRateLimit.length === 0) return [];

    //      if (!userRateLimit || userRateLimit.length === 0) {
    //      throw new NotFoundError(
    //      `UserRateLimit with the specified criteria not found`
    //  );
    //}

    return userRateLimit.map((item) => item.getData());
  } catch (err) {
    throw new HttpServerError(
      "errMsg_dbErrorWhenRequestingUserRateLimitListByQuery",
      err,
    );
  }
};

module.exports = getUserRateLimitListByQuery;
