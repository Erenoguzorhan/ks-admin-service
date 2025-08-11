const utils = require("./utils");

module.exports = {
  dbGetRegistrationpolicy: require("./dbGetRegistrationpolicy"),
  dbCreateRegistrationpolicy: require("./dbCreateRegistrationpolicy"),
  dbUpdateRegistrationpolicy: require("./dbUpdateRegistrationpolicy"),
  dbDeleteRegistrationpolicy: require("./dbDeleteRegistrationpolicy"),
  createRegistrationPolicy: utils.createRegistrationPolicy,
  getIdListOfRegistrationPolicyByField:
    utils.getIdListOfRegistrationPolicyByField,
  getRegistrationPolicyById: utils.getRegistrationPolicyById,
  getRegistrationPolicyAggById: utils.getRegistrationPolicyAggById,
  getRegistrationPolicyListByQuery: utils.getRegistrationPolicyListByQuery,
  getRegistrationPolicyStatsByQuery: utils.getRegistrationPolicyStatsByQuery,
  getRegistrationPolicyByQuery: utils.getRegistrationPolicyByQuery,
  updateRegistrationPolicyById: utils.updateRegistrationPolicyById,
  updateRegistrationPolicyByIdList: utils.updateRegistrationPolicyByIdList,
  updateRegistrationPolicyByQuery: utils.updateRegistrationPolicyByQuery,
  deleteRegistrationPolicyById: utils.deleteRegistrationPolicyById,
  deleteRegistrationPolicyByQuery: utils.deleteRegistrationPolicyByQuery,
};
