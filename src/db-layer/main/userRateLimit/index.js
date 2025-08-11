const utils = require("./utils");

module.exports = {
  dbGetUserratelimit: require("./dbGetUserratelimit"),
  dbCreateUserratelimit: require("./dbCreateUserratelimit"),
  dbUpdateUserratelimit: require("./dbUpdateUserratelimit"),
  dbDeleteUserratelimit: require("./dbDeleteUserratelimit"),
  dbListUserratelimits: require("./dbListUserratelimits"),
  createUserRateLimit: utils.createUserRateLimit,
  getIdListOfUserRateLimitByField: utils.getIdListOfUserRateLimitByField,
  getUserRateLimitById: utils.getUserRateLimitById,
  getUserRateLimitAggById: utils.getUserRateLimitAggById,
  getUserRateLimitListByQuery: utils.getUserRateLimitListByQuery,
  getUserRateLimitStatsByQuery: utils.getUserRateLimitStatsByQuery,
  getUserRateLimitByQuery: utils.getUserRateLimitByQuery,
  updateUserRateLimitById: utils.updateUserRateLimitById,
  updateUserRateLimitByIdList: utils.updateUserRateLimitByIdList,
  updateUserRateLimitByQuery: utils.updateUserRateLimitByQuery,
  deleteUserRateLimitById: utils.deleteUserRateLimitById,
  deleteUserRateLimitByQuery: utils.deleteUserRateLimitByQuery,
  getUserRateLimitByUserId: utils.getUserRateLimitByUserId,
};
