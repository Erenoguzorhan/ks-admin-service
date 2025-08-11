const {
  getRegistrationPolicyById,
  getIdListOfRegistrationPolicyByField,
} = require("dbLayer");
const { getInvitationById, getIdListOfInvitationByField } = require("dbLayer");
const {
  getUserRateLimitById,
  getIdListOfUserRateLimitByField,
} = require("dbLayer");
const {
  getComplianceAuditById,
  getIdListOfComplianceAuditByField,
} = require("dbLayer");
const path = require("path");
const fs = require("fs");
const { ElasticIndexer } = require("serviceCommon");

const indexRegistrationPolicyData = async () => {
  const registrationPolicyIndexer = new ElasticIndexer("registrationPolicy", {
    isSilent: true,
  });
  console.log("Starting to update indexes for RegistrationPolicy");

  const idList =
    (await getIdListOfRegistrationPolicyByField("isActive", true)) ?? [];
  const chunkSize = 500;
  let total = 0;
  for (let i = 0; i < idList.length; i += chunkSize) {
    const chunk = idList.slice(i, i + chunkSize);
    const dataList = await getRegistrationPolicyById(chunk);
    if (dataList.length) {
      await registrationPolicyIndexer.indexBulkData(dataList);
      await registrationPolicyIndexer.deleteRedisCache();
    }
    total += dataList.length;
  }

  return total;
};

const indexInvitationData = async () => {
  const invitationIndexer = new ElasticIndexer("invitation", {
    isSilent: true,
  });
  console.log("Starting to update indexes for Invitation");

  const idList = (await getIdListOfInvitationByField("isActive", true)) ?? [];
  const chunkSize = 500;
  let total = 0;
  for (let i = 0; i < idList.length; i += chunkSize) {
    const chunk = idList.slice(i, i + chunkSize);
    const dataList = await getInvitationById(chunk);
    if (dataList.length) {
      await invitationIndexer.indexBulkData(dataList);
      await invitationIndexer.deleteRedisCache();
    }
    total += dataList.length;
  }

  return total;
};

const indexUserRateLimitData = async () => {
  const userRateLimitIndexer = new ElasticIndexer("userRateLimit", {
    isSilent: true,
  });
  console.log("Starting to update indexes for UserRateLimit");

  const idList =
    (await getIdListOfUserRateLimitByField("isActive", true)) ?? [];
  const chunkSize = 500;
  let total = 0;
  for (let i = 0; i < idList.length; i += chunkSize) {
    const chunk = idList.slice(i, i + chunkSize);
    const dataList = await getUserRateLimitById(chunk);
    if (dataList.length) {
      await userRateLimitIndexer.indexBulkData(dataList);
      await userRateLimitIndexer.deleteRedisCache();
    }
    total += dataList.length;
  }

  return total;
};

const indexComplianceAuditData = async () => {
  const complianceAuditIndexer = new ElasticIndexer("complianceAudit", {
    isSilent: true,
  });
  console.log("Starting to update indexes for ComplianceAudit");

  const idList =
    (await getIdListOfComplianceAuditByField("isActive", true)) ?? [];
  const chunkSize = 500;
  let total = 0;
  for (let i = 0; i < idList.length; i += chunkSize) {
    const chunk = idList.slice(i, i + chunkSize);
    const dataList = await getComplianceAuditById(chunk);
    if (dataList.length) {
      await complianceAuditIndexer.indexBulkData(dataList);
      await complianceAuditIndexer.deleteRedisCache();
    }
    total += dataList.length;
  }

  return total;
};

const syncElasticIndexData = async () => {
  const startTime = new Date();
  console.log("syncElasticIndexData started", startTime);

  try {
    const dataCount = await indexRegistrationPolicyData();
    console.log(
      "RegistrationPolicy agregated data is indexed, total registrationPolicies:",
      dataCount,
    );
  } catch (err) {
    console.log(
      "Elastic Index Error When Syncing RegistrationPolicy data",
      err.toString(),
    );
  }

  try {
    const dataCount = await indexInvitationData();
    console.log(
      "Invitation agregated data is indexed, total invitations:",
      dataCount,
    );
  } catch (err) {
    console.log(
      "Elastic Index Error When Syncing Invitation data",
      err.toString(),
    );
  }

  try {
    const dataCount = await indexUserRateLimitData();
    console.log(
      "UserRateLimit agregated data is indexed, total userRateLimits:",
      dataCount,
    );
  } catch (err) {
    console.log(
      "Elastic Index Error When Syncing UserRateLimit data",
      err.toString(),
    );
  }

  try {
    const dataCount = await indexComplianceAuditData();
    console.log(
      "ComplianceAudit agregated data is indexed, total complianceAudits:",
      dataCount,
    );
  } catch (err) {
    console.log(
      "Elastic Index Error When Syncing ComplianceAudit data",
      err.toString(),
    );
  }

  const elapsedTime = new Date() - startTime;
  console.log("initElasticIndexData ended -> elapsedTime:", elapsedTime);
};

module.exports = syncElasticIndexData;
