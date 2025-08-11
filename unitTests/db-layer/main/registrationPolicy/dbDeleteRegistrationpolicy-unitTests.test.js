const { expect } = require("chai");
const sinon = require("sinon");
const proxyquire = require("proxyquire");

//these tests will work when DbDeleteRegistrationpolicyCommand is exported from main code

describe("DbDeleteRegistrationpolicyCommand", () => {
  let DbDeleteRegistrationpolicyCommand, dbDeleteRegistrationpolicy;
  let sandbox,
    RegistrationPolicyStub,
    getRegistrationPolicyByIdStub,
    ElasticIndexerStub,
    BaseCommandStub;

  beforeEach(() => {
    sandbox = sinon.createSandbox();

    RegistrationPolicyStub = {};

    getRegistrationPolicyByIdStub = sandbox.stub();

    ElasticIndexerStub = sandbox.stub().returns({
      deleteData: sandbox.stub().resolves(),
    });

    BaseCommandStub = class {
      constructor(input, model, instanceMode) {
        this.input = input;
        this.session = input.session;
        this.requestId = input.requestId;
        this.dataClause = input.dataClause || {};
        this.dbData = { id: input.registrationPolicyId || 123 };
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

    ({ DbDeleteRegistrationpolicyCommand, dbDeleteRegistrationpolicy } =
      proxyquire(
        "../../../../src/db-layer/main/registrationPolicy/dbDeleteRegistrationpolicy",
        {
          models: { RegistrationPolicy: RegistrationPolicyStub },
          "./query-cache-classes": {
            RegistrationPolicyQueryCacheInvalidator: sandbox.stub(),
          },
          "./utils/getRegistrationPolicyById": getRegistrationPolicyByIdStub,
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
      const cmd = new DbDeleteRegistrationpolicyCommand({});
      expect(cmd.commandName).to.equal("dbDeleteRegistrationpolicy");
      expect(cmd.objectName).to.equal("registrationPolicy");
      expect(cmd.serviceLabel).to.equal("ks-admin-service");
      expect(cmd.dbEvent).to.equal(
        "ks-admin-service-dbevent-registrationpolicy-deleted",
      );
    });
  });

  describe("indexDataToElastic", () => {
    it("should call ElasticIndexer.deleteData with dbData.id", async () => {
      const cmd = new DbDeleteRegistrationpolicyCommand({
        session: "sess",
        requestId: "req-1",
      });
      cmd.dbData = { id: 42 };

      await cmd.indexDataToElastic();

      sinon.assert.calledOnce(ElasticIndexerStub);
      sinon.assert.calledWith(ElasticIndexerStub().deleteData, 42);
    });
  });

  describe("dbDeleteRegistrationpolicy", () => {
    it("should execute deletion command successfully", async () => {
      const mockInstance = { id: 10 };
      getRegistrationPolicyByIdStub.resolves(mockInstance);

      const input = {
        registrationPolicyId: 10,
        session: "s",
        requestId: "r",
      };

      const result = await dbDeleteRegistrationpolicy(input);

      expect(result).to.deep.equal({ id: 10 });
    });
  });
  ////syncJoins() tests will be added here
});
