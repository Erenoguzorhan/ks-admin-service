const { expect } = require("chai");
const sinon = require("sinon");
const proxyquire = require("proxyquire");

describe("getComplianceAuditByQuery module", () => {
  let sandbox;
  let getComplianceAuditByQuery;
  let ComplianceAuditStub;

  const fakeId = "uuid-123";
  const fakeRecord = {
    id: fakeId,
    name: "Test ComplianceAudit",
    getData: () => ({ id: fakeId, name: "Test ComplianceAudit" }),
  };

  beforeEach(() => {
    sandbox = sinon.createSandbox();

    ComplianceAuditStub = {
      findOne: sandbox.stub().resolves(fakeRecord),
    };

    getComplianceAuditByQuery = proxyquire(
      "../../../../../src/db-layer/main/ComplianceAudit/utils/getComplianceAuditByQuery",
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
        },
      },
    );
  });

  afterEach(() => sandbox.restore());

  describe("getComplianceAuditByQuery", () => {
    it("should return the result of getData if found", async () => {
      const result = await getComplianceAuditByQuery({ id: fakeId });

      expect(result).to.deep.equal({
        id: fakeId,
        name: "Test ComplianceAudit",
      });
      sinon.assert.calledOnce(ComplianceAuditStub.findOne);
      sinon.assert.calledWith(ComplianceAuditStub.findOne, {
        where: {
          id: fakeId,
          isActive: true,
        },
      });
    });

    it("should return null if no record is found", async () => {
      ComplianceAuditStub.findOne.resolves(null);

      const result = await getComplianceAuditByQuery({ id: fakeId });

      expect(result).to.be.null;
      sinon.assert.calledOnce(ComplianceAuditStub.findOne);
    });

    it("should throw BadRequestError if query is undefined", async () => {
      try {
        await getComplianceAuditByQuery(undefined);
        throw new Error("Expected BadRequestError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.details.name).to.equal("BadRequestError");
        expect(err.details.message).to.include("Invalid query");
      }
    });

    it("should throw BadRequestError if query is not an object", async () => {
      try {
        await getComplianceAuditByQuery("invalid-query");
        throw new Error("Expected BadRequestError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.details.name).to.equal("BadRequestError");
        expect(err.details.message).to.include("Invalid query");
      }
    });

    it("should wrap findOne errors in HttpServerError", async () => {
      ComplianceAuditStub.findOne.rejects(new Error("findOne failed"));

      try {
        await getComplianceAuditByQuery({ test: true });
        throw new Error("Expected HttpServerError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.message).to.equal(
          "errMsg_dbErrorWhenRequestingComplianceAuditByQuery",
        );
        expect(err.details.message).to.equal("findOne failed");
      }
    });

    it("should return undefined if getData returns undefined", async () => {
      ComplianceAuditStub.findOne.resolves({ getData: () => undefined });

      const result = await getComplianceAuditByQuery({ id: fakeId });

      expect(result).to.be.undefined;
    });
  });
});
