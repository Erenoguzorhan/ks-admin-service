const utils = require("./utils");

module.exports = {
  dbGetInvitation: require("./dbGetInvitation"),
  dbCreateInvitation: require("./dbCreateInvitation"),
  dbUpdateInvitation: require("./dbUpdateInvitation"),
  dbDeleteInvitation: require("./dbDeleteInvitation"),
  dbListInvitations: require("./dbListInvitations"),
  createInvitation: utils.createInvitation,
  getIdListOfInvitationByField: utils.getIdListOfInvitationByField,
  getInvitationById: utils.getInvitationById,
  getInvitationAggById: utils.getInvitationAggById,
  getInvitationListByQuery: utils.getInvitationListByQuery,
  getInvitationStatsByQuery: utils.getInvitationStatsByQuery,
  getInvitationByQuery: utils.getInvitationByQuery,
  updateInvitationById: utils.updateInvitationById,
  updateInvitationByIdList: utils.updateInvitationByIdList,
  updateInvitationByQuery: utils.updateInvitationByQuery,
  deleteInvitationById: utils.deleteInvitationById,
  deleteInvitationByQuery: utils.deleteInvitationByQuery,
  getInvitationByInviteCode: utils.getInvitationByInviteCode,
};
