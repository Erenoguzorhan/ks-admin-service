const { expect } = require("chai");
const sinon = require("sinon");
const proxyquire = require("proxyquire");
const { Op } = require("sequelize");

describe("getComplianceAuditById module", () => {
  let sandbox;
  let getComplianceAuditById;
  let ComplianceAuditStub;

  const fakeId = "uuid-123";
  const fakeData = { id: fakeId, name: "Test ComplianceAudit" };

  beforeEach(() => {
    sandbox = sinon.createSandbox();

    ComplianceAuditStub = {
      findOne: sandbox.stub().resolves({
        getData: () => fakeData,
      }),
      findAll: sandbox
        .stub()
        .resolves([
          { getData: () => ({ id: "1", name: "Item 1" }) },
          { getData: () => ({ id: "2", name: "Item 2" }) },
        ]),
    };

    getComplianceAuditById = proxyquire(
      "../../../../../src/db-layer/main/ComplianceAudit/utils/getComplianceAuditById",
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
        },
        sequelize: { Op },
      },
    );
  });

  afterEach(() => sandbox.restore());

  describe("getComplianceAuditById", () => {
    it("should return getData() for single ID", async () => {
      const result = await getComplianceAuditById(fakeId);
      expect(result).to.deep.equal(fakeData);
      sinon.assert.calledOnce(ComplianceAuditStub.findOne);
      sinon.assert.calledWith(
        ComplianceAuditStub.findOne,
        sinon.match.has("where", sinon.match.has("id", fakeId)),
      );
    });

    it("should return mapped getData() results for array of IDs", async () => {
      const result = await getComplianceAuditById(["1", "2"]);
      expect(result).to.deep.equal([
        { id: "1", name: "Item 1" },
        { id: "2", name: "Item 2" },
      ]);
      sinon.assert.calledOnce(ComplianceAuditStub.findAll);
      sinon.assert.calledWithMatch(ComplianceAuditStub.findAll, {
        where: { id: { [Op.in]: ["1", "2"] } },
      });
    });

    it("should return null if record not found (single ID)", async () => {
      ComplianceAuditStub.findOne.resolves(null);
      const result = await getComplianceAuditById(fakeId);
      expect(result).to.be.null;
    });

    it("should return null if empty array returned from findAll", async () => {
      ComplianceAuditStub.findAll.resolves([]);
      const result = await getComplianceAuditById(["a", "b"]);
      expect(result).to.deep.equal([]);
    });

    it("should wrap unexpected errors with HttpServerError (single ID)", async () => {
      ComplianceAuditStub.findOne.rejects(new Error("DB failure"));
      try {
        await getComplianceAuditById("test");
        throw new Error("Expected HttpServerError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.message).to.equal(
          "errMsg_dbErrorWhenRequestingComplianceAuditById",
        );
        expect(err.details.message).to.equal("DB failure");
      }
    });

    it("should wrap unexpected errors with HttpServerError (array of IDs)", async () => {
      ComplianceAuditStub.findAll.rejects(new Error("array failure"));
      try {
        await getComplianceAuditById(["fail"]);
        throw new Error("Expected HttpServerError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.message).to.equal(
          "errMsg_dbErrorWhenRequestingComplianceAuditById",
        );
        expect(err.details.message).to.equal("array failure");
      }
    });

    it("should return undefined if getData() returns undefined", async () => {
      ComplianceAuditStub.findOne.resolves({ getData: () => undefined });
      const result = await getComplianceAuditById(fakeId);
      expect(result).to.be.undefined;
    });

    it("should return array of undefineds if getData() returns undefined per item", async () => {
      ComplianceAuditStub.findAll.resolves([
        { getData: () => undefined },
        { getData: () => undefined },
      ]);
      const result = await getComplianceAuditById(["1", "2"]);
      expect(result).to.deep.equal([undefined, undefined]);
    });
  });
});
