const { expect } = require("chai");
const sinon = require("sinon");
const proxyquire = require("proxyquire");

describe("createComplianceAudit module", () => {
  let sandbox;
  let createComplianceAudit;
  let ComplianceAuditStub, ElasticIndexerStub, newUUIDStub;

  const fakeId = "uuid-123";
  const baseValidInput = {
    auditType: "auditType_val",
    actorUserId: "actorUserId_val",
    status: "status_val",
  };
  const mockCreatedComplianceAudit = {
    getData: () => ({ id: fakeId, ...baseValidInput }),
  };

  beforeEach(() => {
    sandbox = sinon.createSandbox();

    ComplianceAuditStub = {
      create: sandbox.stub().resolves(mockCreatedComplianceAudit),
    };

    ElasticIndexerStub = sandbox.stub().returns({
      indexData: sandbox.stub().resolves(),
    });

    newUUIDStub = sandbox.stub().returns(fakeId);

    createComplianceAudit = proxyquire(
      "../../../../../src/db-layer/main/ComplianceAudit/utils/createComplianceAudit",
      {
        models: { ComplianceAudit: ComplianceAuditStub },
        serviceCommon: { ElasticIndexer: ElasticIndexerStub },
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
          newUUID: newUUIDStub,
        },
      },
    );
  });

  afterEach(() => sandbox.restore());

  const getValidInput = (overrides = {}) => ({
    ...baseValidInput,
    ...overrides,
  });

  describe("createComplianceAudit", () => {
    it("should create ComplianceAudit and index to elastic if valid data", async () => {
      const input = getValidInput();
      const result = await createComplianceAudit(input);

      expect(result).to.deep.equal({ id: fakeId, ...baseValidInput });
      sinon.assert.calledOnce(ComplianceAuditStub.create);
      sinon.assert.calledOnce(ElasticIndexerStub);
    });

    it("should throw HttpServerError if ComplianceAudit.create fails", async () => {
      ComplianceAuditStub.create.rejects(new Error("DB error"));
      const input = getValidInput();

      try {
        await createComplianceAudit(input);
        throw new Error("Expected HttpServerError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.message).to.equal(
          "errMsg_dbErrorWhenCreatingComplianceAudit",
        );
        expect(err.details.message).to.equal("DB error");
      }
    });
  });

  describe("validateData", () => {
    it("should generate new UUID if id is not provided", async () => {
      const input = getValidInput();
      delete input.id;
      await createComplianceAudit(input);
      sinon.assert.calledOnce(newUUIDStub);
    });

    it("should use provided id if present", async () => {
      const input = getValidInput({ id: "existing-id" });
      await createComplianceAudit(input);
      sinon.assert.notCalled(newUUIDStub);
      sinon.assert.calledWith(
        ComplianceAuditStub.create,
        sinon.match({ id: "existing-id" }),
      );
    });

    it("should not throw if requiredFields is satisfied", async () => {
      const input = getValidInput();
      await createComplianceAudit(input);
    });

    it("should not overwrite id if already present", async () => {
      const input = getValidInput({ id: "custom-id" });
      await createComplianceAudit(input);
      sinon.assert.notCalled(newUUIDStub);
      sinon.assert.calledWith(
        ComplianceAuditStub.create,
        sinon.match({ id: "custom-id" }),
      );
    });

    it("should throw BadRequestError if required field is missing", async () => {
      const input = getValidInput();
      delete input["auditType"];
      try {
        await createComplianceAudit(input);
        throw new Error("Expected HttpServerError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.details.name).to.equal("BadRequestError");
        expect(err.details.message).to.include('Field "auditType" is required');
      }
    });
  });

  describe("indexDataToElastic", () => {
    it("should call ElasticIndexer with complianceAudit data", async () => {
      const input = getValidInput();
      await createComplianceAudit(input);
      sinon.assert.calledOnce(ElasticIndexerStub);
      sinon.assert.calledOnce(ElasticIndexerStub().indexData);
    });

    it("should throw HttpServerError if ElasticIndexer.indexData fails", async () => {
      ElasticIndexerStub().indexData.rejects(new Error("Elastic error"));
      const input = getValidInput();

      try {
        await createComplianceAudit(input);
        throw new Error("Expected HttpServerError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.message).to.equal(
          "errMsg_dbErrorWhenCreatingComplianceAudit",
        );
        expect(err.details.message).to.equal("Elastic error");
      }
    });
  });
});
