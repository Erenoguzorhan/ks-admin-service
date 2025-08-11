const { expect } = require("chai");
const sinon = require("sinon");
const proxyquire = require("proxyquire");

//these tests will work when DbDeleteComplianceauditCommand is exported from main code

describe("DbDeleteComplianceauditCommand", () => {
  let DbDeleteComplianceauditCommand, dbDeleteComplianceaudit;
  let sandbox,
    ComplianceAuditStub,
    getComplianceAuditByIdStub,
    ElasticIndexerStub,
    BaseCommandStub;

  beforeEach(() => {
    sandbox = sinon.createSandbox();

    ComplianceAuditStub = {};

    getComplianceAuditByIdStub = sandbox.stub();

    ElasticIndexerStub = sandbox.stub().returns({
      deleteData: sandbox.stub().resolves(),
    });

    BaseCommandStub = class {
      constructor(input, model, instanceMode) {
        this.input = input;
        this.session = input.session;
        this.requestId = input.requestId;
        this.dataClause = input.dataClause || {};
        this.dbData = { id: input.complianceAuditId || 123 };
        this.dbInstance = null;
      }

      loadHookFunctions() {}
      initOwnership() {}
      async execute() {
        await this.createQueryCacheInvalidator?.();
        await this.createDbInstance?.();
        await this.indexDataToElastic?.();
        return this.dbData;
      }
    };

    ({ DbDeleteComplianceauditCommand, dbDeleteComplianceaudit } = proxyquire(
      "../../../../src/db-layer/main/complianceAudit/dbDeleteComplianceaudit",
      {
        models: { ComplianceAudit: ComplianceAuditStub },
        "./query-cache-classes": {
          ComplianceAuditQueryCacheInvalidator: sandbox.stub(),
        },
        "./utils/getComplianceAuditById": getComplianceAuditByIdStub,
        serviceCommon: { ElasticIndexer: ElasticIndexerStub },
        dbCommand: {
          DBSoftDeleteSequelizeCommand: BaseCommandStub,
        },
        common: {
          NotFoundError: class NotFoundError extends Error {
            constructor(msg) {
              super(msg);
              this.name = "NotFoundError";
            }
          },
          HttpServerError: class extends Error {
            constructor(msg, details) {
              super(msg);
              this.details = details;
            }
          },
        },
      },
    ));
  });

  afterEach(() => sandbox.restore());

  describe("constructor", () => {
    it("should set command metadata correctly", () => {
      const cmd = new DbDeleteComplianceauditCommand({});
      expect(cmd.commandName).to.equal("dbDeleteComplianceaudit");
      expect(cmd.objectName).to.equal("complianceAudit");
      expect(cmd.serviceLabel).to.equal("ks-admin-service");
      expect(cmd.dbEvent).to.equal(
        "ks-admin-service-dbevent-complianceaudit-deleted",
      );
    });
  });

  describe("indexDataToElastic", () => {
    it("should call ElasticIndexer.deleteData with dbData.id", async () => {
      const cmd = new DbDeleteComplianceauditCommand({
        session: "sess",
        requestId: "req-1",
      });
      cmd.dbData = { id: 42 };

      await cmd.indexDataToElastic();

      sinon.assert.calledOnce(ElasticIndexerStub);
      sinon.assert.calledWith(ElasticIndexerStub().deleteData, 42);
    });
  });

  describe("dbDeleteComplianceaudit", () => {
    it("should execute deletion command successfully", async () => {
      const mockInstance = { id: 10 };
      getComplianceAuditByIdStub.resolves(mockInstance);

      const input = {
        complianceAuditId: 10,
        session: "s",
        requestId: "r",
      };

      const result = await dbDeleteComplianceaudit(input);

      expect(result).to.deep.equal({ id: 10 });
    });
  });
  ////syncJoins() tests will be added here
});
