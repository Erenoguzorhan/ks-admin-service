const { expect } = require("chai");
const sinon = require("sinon");
const proxyquire = require("proxyquire");

//these tests will work when DbCreateRegistrationpolicyCommand is exported from main code
describe("DbCreateRegistrationpolicyCommand", () => {
  let DbCreateRegistrationpolicyCommand, dbCreateRegistrationpolicy;
  let sandbox,
    RegistrationPolicyStub,
    ElasticIndexerStub,
    getRegistrationPolicyByIdStub,
    BaseCommandStub;

  beforeEach(() => {
    sandbox = sinon.createSandbox();

    RegistrationPolicyStub = {
      findByPk: sandbox.stub(),
      create: sandbox.stub(),
    };

    getRegistrationPolicyByIdStub = sandbox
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

    ({ DbCreateRegistrationpolicyCommand, dbCreateRegistrationpolicy } =
      proxyquire(
        "../../../../src/db-layer/main/registrationPolicy/dbCreateRegistrationpolicy",
        {
          models: { RegistrationPolicy: RegistrationPolicyStub },
          serviceCommon: { ElasticIndexer: ElasticIndexerStub },
          "./utils/getRegistrationPolicyById": getRegistrationPolicyByIdStub,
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
      const cmd = new DbCreateRegistrationpolicyCommand({});
      expect(cmd.commandName).to.equal("dbCreateRegistrationpolicy");
      expect(cmd.objectName).to.equal("registrationPolicy");
      expect(cmd.serviceLabel).to.equal("ks-admin-service");
      expect(cmd.dbEvent).to.equal(
        "ks-admin-service-dbevent-registrationpolicy-created",
      );
    });
  });

  describe("indexDataToElastic", () => {
    it("should call getRegistrationPolicyById and indexData", async () => {
      const cmd = new DbCreateRegistrationpolicyCommand({
        session: "session-id",
        requestId: "req-123",
      });
      cmd.dbData = { id: 1 };

      await cmd.indexDataToElastic();

      sinon.assert.calledWith(getRegistrationPolicyByIdStub, 1);
      sinon.assert.calledOnce(ElasticIndexerStub);
      sinon.assert.calledOnce(ElasticIndexerStub().indexData);
    });
  });

  /* describe("runDbCommand", () => {
    

    it("should update existing registrationPolicy if found by unique index", async () => {
      const updateStub = sandbox.stub().resolves();
      const mockregistrationPolicy = { update: updateStub, getData: () => ({ id: 2 }) };

      RegistrationPolicyStub.findOne = sandbox.stub().resolves(mockregistrationPolicy);
      RegistrationPolicyStub.findByPk = sandbox.stub().resolves(null);

      const input = {
        dataClause: {
          
          id: "id_value",
          
          name: "updated"
        },
        checkoutResult: {}
      };

      const cmd = new DbCreateRegistrationpolicyCommand(input);
      await cmd.runDbCommand();

      expect(input.registrationPolicy).to.deep.equal({ id: 2 });
      sinon.assert.calledOnce(updateStub);
    });

    it("should create new registrationPolicy if no unique match is found", async () => {
      RegistrationPolicyStub.findOne = sandbox.stub().resolves(null);
      RegistrationPolicyStub.findByPk = sandbox.stub().resolves(null);
      RegistrationPolicyStub.create.resolves({
        getData: () => ({ id: 5, name: "new" }),
      });

      const input = {
        dataClause: {
          
          name: "name_value",
          
          name: "new"
        }
      };

      const cmd = new DbCreateRegistrationpolicyCommand(input);
      await cmd.runDbCommand();

      expect(input.registrationPolicy).to.deep.equal({ id: 5, name: "new" });
      sinon.assert.calledOnce(RegistrationPolicyStub.create);
    });

    it("should throw HttpServerError on Sequelize update failure", async () => {
      RegistrationPolicyStub.findByPk.rejects(new Error("Update failed"));

      const input = {
        dataClause: { id: 3 },
        checkoutResult: {},
      };

      const cmd = new DbCreateRegistrationpolicyCommand(input);

      try {
        await cmd.runDbCommand();
        throw new Error("Should have thrown");
      } catch (err) {
        expect(err).to.be.instanceOf(Error);
        expect(err.message).to.include("Error in checking unique index");
      }
    });
  });*/ //// go back to fix

  describe("dbCreateRegistrationpolicy", () => {
    it("should execute successfully and return dbData", async () => {
      RegistrationPolicyStub.create.resolves({ getData: () => ({ id: 9 }) });

      const input = { dataClause: { name: "registrationPolicy" } };
      const result = await dbCreateRegistrationpolicy(input);

      expect(result).to.deep.equal({ id: 9 });
    });
  });
});
