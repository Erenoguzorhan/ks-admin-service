const { expect } = require("chai");
const sinon = require("sinon");
const proxyquire = require("proxyquire");
const { Op } = require("sequelize");

describe("getIdListOfComplianceAuditByField module", () => {
  let sandbox;
  let getIdListOfComplianceAuditByField;
  let ComplianceAuditStub;

  beforeEach(() => {
    sandbox = sinon.createSandbox();

    ComplianceAuditStub = {
      findAll: sandbox.stub().resolves([{ id: "1" }, { id: "2" }]),
      auditType: "example-type",
    };

    getIdListOfComplianceAuditByField = proxyquire(
      "../../../../../src/db-layer/main/ComplianceAudit/utils/getIdListOfComplianceAuditByField",
      {
        models: { ComplianceAudit: ComplianceAuditStub },
        common: {
          HttpServerError: class HttpServerError extends Error {
            constructor(msg, details) {
              super(msg);
              this.name = "HttpServerError";
              this.details = details;
            }
          },
          BadRequestError: class BadRequestError extends Error {
            constructor(msg) {
              super(msg);
              this.name = "BadRequestError";
            }
          },
          NotFoundError: class NotFoundError extends Error {
            constructor(msg) {
              super(msg);
              this.name = "NotFoundError";
            }
          },
        },
        sequelize: { Op },
      },
    );
  });

  afterEach(() => sandbox.restore());

  describe("getIdListOfComplianceAuditByField", () => {
    it("should return list of IDs when valid field and value is given", async () => {
      ComplianceAuditStub["auditType"] = "string";
      const result = await getIdListOfComplianceAuditByField(
        "auditType",
        "test-value",
        false,
      );
      expect(result).to.deep.equal(["1", "2"]);
      sinon.assert.calledOnce(ComplianceAuditStub.findAll);
    });

    it("should return list of IDs using Op.contains if isArray is true", async () => {
      ComplianceAuditStub["auditType"] = "string";
      const result = await getIdListOfComplianceAuditByField(
        "auditType",
        "val",
        true,
      );
      const call = ComplianceAuditStub.findAll.getCall(0);
      expect(call.args[0].where["auditType"][Op.contains]).to.include("val");
    });

    it("should throw BadRequestError if field name is invalid", async () => {
      try {
        await getIdListOfComplianceAuditByField("nonexistentField", "x", false);
        throw new Error("Expected BadRequestError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.details.name).to.equal("BadRequestError");
        expect(err.details.message).to.include("Invalid field name");
      }
    });

    it("should throw BadRequestError if field value has wrong type", async () => {
      ComplianceAuditStub["auditType"] = 123; // expects number

      try {
        await getIdListOfComplianceAuditByField(
          "auditType",
          "wrong-type",
          false,
        );
        throw new Error("Expected BadRequestError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.details.name).to.equal("BadRequestError");
        expect(err.details.message).to.include("Invalid field value type");
      }
    });

    it("should throw NotFoundError if no records are found", async () => {
      ComplianceAuditStub.findAll.resolves([]);
      ComplianceAuditStub["auditType"] = "string";

      try {
        await getIdListOfComplianceAuditByField("auditType", "nomatch", false);
        throw new Error("Expected NotFoundError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.details.name).to.equal("NotFoundError");
        expect(err.details.message).to.include(
          "ComplianceAudit with the specified criteria not found",
        );
      }
    });

    it("should wrap findAll error in HttpServerError", async () => {
      ComplianceAuditStub.findAll.rejects(new Error("query failed"));
      ComplianceAuditStub["auditType"] = "string";

      try {
        await getIdListOfComplianceAuditByField("auditType", "test", false);
        throw new Error("Expected HttpServerError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.details.message).to.equal("query failed");
      }
    });
  });
});
