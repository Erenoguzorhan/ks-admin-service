const { expect } = require("chai");
const sinon = require("sinon");
const proxyquire = require("proxyquire");

//these tests will work when DbCreateComplianceauditCommand is exported from main code
describe("DbCreateComplianceauditCommand", () => {
  let DbCreateComplianceauditCommand, dbCreateComplianceaudit;
  let sandbox,
    ComplianceAuditStub,
    ElasticIndexerStub,
    getComplianceAuditByIdStub,
    BaseCommandStub;

  beforeEach(() => {
    sandbox = sinon.createSandbox();

    ComplianceAuditStub = {
      findByPk: sandbox.stub(),
      create: sandbox.stub(),
    };

    getComplianceAuditByIdStub = sandbox
      .stub()
      .resolves({ id: 1, name: "Mock Client" });

    ElasticIndexerStub = sandbox.stub().returns({
      indexData: sandbox.stub().resolves(),
    });

    BaseCommandStub = class {
      constructor(input) {
        this.input = input;
        this.dataClause = input.dataClause || {};
        this.session = input.session;
        this.requestId = input.requestId;
        this.dbData = { id: 9 };
      }

      async runDbCommand() {}
      async execute() {
        return this.dbData;
      }
      loadHookFunctions() {}
      createEntityCacher() {}
      normalizeSequalizeOps(w) {
        return w;
      }
      createQueryCacheInvalidator() {}
    };

    ({ DbCreateComplianceauditCommand, dbCreateComplianceaudit } = proxyquire(
      "../../../../src/db-layer/main/complianceAudit/dbCreateComplianceaudit",
      {
        models: { ComplianceAudit: ComplianceAuditStub },
        serviceCommon: { ElasticIndexer: ElasticIndexerStub },
        "./utils/getComplianceAuditById": getComplianceAuditByIdStub,
        dbCommand: { DBCreateSequelizeCommand: BaseCommandStub },
        "./query-cache-classes": {
          ClientQueryCacheInvalidator: sandbox.stub(),
        },
        common: {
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
    it("should assign initial properties", () => {
      const cmd = new DbCreateComplianceauditCommand({});
      expect(cmd.commandName).to.equal("dbCreateComplianceaudit");
      expect(cmd.objectName).to.equal("complianceAudit");
      expect(cmd.serviceLabel).to.equal("ks-admin-service");
      expect(cmd.dbEvent).to.equal(
        "ks-admin-service-dbevent-complianceaudit-created",
      );
    });
  });

  describe("indexDataToElastic", () => {
    it("should call getComplianceAuditById and indexData", async () => {
      const cmd = new DbCreateComplianceauditCommand({
        session: "session-id",
        requestId: "req-123",
      });
      cmd.dbData = { id: 1 };

      await cmd.indexDataToElastic();

      sinon.assert.calledWith(getComplianceAuditByIdStub, 1);
      sinon.assert.calledOnce(ElasticIndexerStub);
      sinon.assert.calledOnce(ElasticIndexerStub().indexData);
    });
  });

  /* describe("runDbCommand", () => {
    

    it("should update existing complianceAudit if found by unique index", async () => {
      const updateStub = sandbox.stub().resolves();
      const mockcomplianceAudit = { update: updateStub, getData: () => ({ id: 2 }) };

      ComplianceAuditStub.findOne = sandbox.stub().resolves(mockcomplianceAudit);
      ComplianceAuditStub.findByPk = sandbox.stub().resolves(null);

      const input = {
        dataClause: {
          
          id: "id_value",
          
          name: "updated"
        },
        checkoutResult: {}
      };

      const cmd = new DbCreateComplianceauditCommand(input);
      await cmd.runDbCommand();

      expect(input.complianceAudit).to.deep.equal({ id: 2 });
      sinon.assert.calledOnce(updateStub);
    });

    it("should create new complianceAudit if no unique match is found", async () => {
      ComplianceAuditStub.findOne = sandbox.stub().resolves(null);
      ComplianceAuditStub.findByPk = sandbox.stub().resolves(null);
      ComplianceAuditStub.create.resolves({
        getData: () => ({ id: 5, name: "new" }),
      });

      const input = {
        dataClause: {
          
          name: "name_value",
          
          name: "new"
        }
      };

      const cmd = new DbCreateComplianceauditCommand(input);
      await cmd.runDbCommand();

      expect(input.complianceAudit).to.deep.equal({ id: 5, name: "new" });
      sinon.assert.calledOnce(ComplianceAuditStub.create);
    });

    it("should throw HttpServerError on Sequelize update failure", async () => {
      ComplianceAuditStub.findByPk.rejects(new Error("Update failed"));

      const input = {
        dataClause: { id: 3 },
        checkoutResult: {},
      };

      const cmd = new DbCreateComplianceauditCommand(input);

      try {
        await cmd.runDbCommand();
        throw new Error("Should have thrown");
      } catch (err) {
        expect(err).to.be.instanceOf(Error);
        expect(err.message).to.include("Error in checking unique index");
      }
    });
  });*/ //// go back to fix

  describe("dbCreateComplianceaudit", () => {
    it("should execute successfully and return dbData", async () => {
      ComplianceAuditStub.create.resolves({ getData: () => ({ id: 9 }) });

      const input = { dataClause: { name: "complianceAudit" } };
      const result = await dbCreateComplianceaudit(input);

      expect(result).to.deep.equal({ id: 9 });
    });
  });
});
