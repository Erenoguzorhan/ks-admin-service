const { HttpServerError, BadRequestError } = require("common");

const { ElasticIndexer } = require("serviceCommon");

const { UserRateLimit } = require("models");
const { hexaLogger, newUUID } = require("common");

const indexDataToElastic = async (data) => {
  const elasticIndexer = new ElasticIndexer(
    "userRateLimit",
    this.session,
    this.requestId,
  );
  await elasticIndexer.indexData(data);
};

const validateData = (data) => {
  const requiredFields = [
    "userId",
    "rateLimitPerMinute",
    "rateLimitPerHour",
    "rateLimitPerDay",
    "enforceCustomRateLimits",
  ];

  requiredFields.forEach((field) => {
    if (data[field] === null || data[field] === undefined) {
      throw new BadRequestError(
        `Field "${field}" is required and cannot be null or undefined.`,
      );
    }
  });

  if (!data.id) {
    data.id = newUUID();
  }
};

const createUserRateLimit = async (data) => {
  try {
    validateData(data);

    const newuserRateLimit = await UserRateLimit.create(data);
    const _data = newuserRateLimit.getData();
    await indexDataToElastic(_data);
    return _data;
  } catch (err) {
    throw new HttpServerError("errMsg_dbErrorWhenCreatingUserRateLimit", err);
  }
};

module.exports = createUserRateLimit;
