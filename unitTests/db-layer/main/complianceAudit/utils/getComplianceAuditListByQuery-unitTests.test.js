const { expect } = require("chai");
const sinon = require("sinon");
const proxyquire = require("proxyquire");

describe("getComplianceAuditListByQuery module", () => {
  let sandbox;
  let getComplianceAuditListByQuery;
  let ComplianceAuditStub;

  const fakeList = [
    { getData: () => ({ id: "1", name: "Item 1" }) },
    { getData: () => ({ id: "2", name: "Item 2" }) },
  ];

  beforeEach(() => {
    sandbox = sinon.createSandbox();

    ComplianceAuditStub = {
      findAll: sandbox.stub().resolves(fakeList),
    };

    getComplianceAuditListByQuery = proxyquire(
      "../../../../../src/db-layer/main/ComplianceAudit/utils/getComplianceAuditListByQuery",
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

  describe("getComplianceAuditListByQuery", () => {
    it("should return list of getData() results if query is valid", async () => {
      const result = await getComplianceAuditListByQuery({ isActive: true });

      expect(result).to.deep.equal([
        { id: "1", name: "Item 1" },
        { id: "2", name: "Item 2" },
      ]);

      sinon.assert.calledOnce(ComplianceAuditStub.findAll);
      sinon.assert.calledWithMatch(ComplianceAuditStub.findAll, {
        where: { isActive: true },
      });
    });

    it("should return [] if findAll returns null", async () => {
      ComplianceAuditStub.findAll.resolves(null);

      const result = await getComplianceAuditListByQuery({ active: false });
      expect(result).to.deep.equal([]);
    });

    it("should return [] if findAll returns empty array", async () => {
      ComplianceAuditStub.findAll.resolves([]);

      const result = await getComplianceAuditListByQuery({ clientId: "xyz" });
      expect(result).to.deep.equal([]);
    });

    it("should return list of undefineds if getData() returns undefined", async () => {
      ComplianceAuditStub.findAll.resolves([
        { getData: () => undefined },
        { getData: () => undefined },
      ]);

      const result = await getComplianceAuditListByQuery({ active: true });
      expect(result).to.deep.equal([undefined, undefined]);
    });

    it("should throw BadRequestError if query is undefined", async () => {
      try {
        await getComplianceAuditListByQuery(undefined);
        throw new Error("Expected BadRequestError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.details.name).to.equal("BadRequestError");
        expect(err.details.message).to.include("Invalid query");
      }
    });

    it("should throw BadRequestError if query is not an object", async () => {
      try {
        await getComplianceAuditListByQuery("not-an-object");
        throw new Error("Expected BadRequestError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.details.name).to.equal("BadRequestError");
        expect(err.details.message).to.include("Invalid query");
      }
    });

    it("should throw HttpServerError if findAll fails", async () => {
      ComplianceAuditStub.findAll.rejects(new Error("findAll failed"));

      try {
        await getComplianceAuditListByQuery({ some: "query" });
        throw new Error("Expected HttpServerError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.message).to.equal(
          "errMsg_dbErrorWhenRequestingComplianceAuditListByQuery",
        );
        expect(err.details.message).to.equal("findAll failed");
      }
    });
  });
});
