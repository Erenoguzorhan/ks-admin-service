const { expect } = require("chai");
const sinon = require("sinon");
const proxyquire = require("proxyquire");

//these tests will work when DbGetComplianceauditCommand is exported from main code

describe("DbGetComplianceauditCommand", () => {
  let DbGetComplianceauditCommand, dbGetComplianceaudit;
  let sandbox, ComplianceAuditStub, BaseCommandStub;

  beforeEach(() => {
    sandbox = sinon.createSandbox();

    ComplianceAuditStub = {
      getCqrsJoins: sandbox.stub().resolves(),
    };

    BaseCommandStub = class {
      constructor(input, model) {
        this.input = input;
        this.model = model;
        this.session = input.session;
        this.requestId = input.requestId;
        this.dataClause = input.dataClause || {};
        this.dbData = { id: input.complianceAuditId || 101 };
      }

      async execute() {
        return this.dbData;
      }

      loadHookFunctions() {}
      initOwnership() {}
      createEntityCacher() {}
    };

    ({ DbGetComplianceauditCommand, dbGetComplianceaudit } = proxyquire(
      "../../../../src/db-layer/main/complianceAudit/dbGetComplianceaudit",
      {
        models: { ComplianceAudit: ComplianceAuditStub },
        dbCommand: {
          DBGetSequelizeCommand: BaseCommandStub,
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
    it("should set command metadata correctly", () => {
      const cmd = new DbGetComplianceauditCommand({});
      expect(cmd.commandName).to.equal("dbGetComplianceaudit");
      expect(cmd.objectName).to.equal("complianceAudit");
      expect(cmd.serviceLabel).to.equal("ks-admin-service");
      expect(cmd.nullResult).to.be.false;
    });
  });

  describe("getCqrsJoins", () => {
    it("should call ComplianceAudit.getCqrsJoins if exists", async () => {
      const cmd = new DbGetComplianceauditCommand({});
      await cmd.getCqrsJoins({ test: true });
      sinon.assert.calledOnce(ComplianceAuditStub.getCqrsJoins);
    });

    it("should skip getCqrsJoins if method is missing", async () => {
      delete ComplianceAuditStub.getCqrsJoins;
      const cmd = new DbGetComplianceauditCommand({});
      let errorThrown = false;
      try {
        await cmd.getCqrsJoins({});
      } catch (err) {
        errorThrown = true;
      }

      expect(errorThrown).to.be.false;
    });
  });

  describe("buildIncludes", () => {
    it("should return [] includes", () => {
      const cmd = new DbGetComplianceauditCommand({});
      const result = cmd.buildIncludes(true);
      expect(result).to.deep.equal([]);
    });

    it("should return [] includes even if getJoins is absent", () => {
      const cmd = new DbGetComplianceauditCommand({}); // input.getJoins is undefined
      const result = cmd.buildIncludes(false);
      expect(result).to.deep.equal([]);
    });
  });

  describe("dbGetComplianceaudit", () => {
    it("should execute dbGetComplianceaudit and return complianceAudit data", async () => {
      const result = await dbGetComplianceaudit({
        complianceAuditId: 777,
        session: "sess",
        requestId: "req",
      });

      expect(result).to.deep.equal({ id: 777 });
    });
  });
});
