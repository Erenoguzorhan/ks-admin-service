const { expect } = require("chai");
const sinon = require("sinon");
const proxyquire = require("proxyquire");

//these tests will work when DbCreateUserratelimitCommand is exported from main code
describe("DbCreateUserratelimitCommand", () => {
  let DbCreateUserratelimitCommand, dbCreateUserratelimit;
  let sandbox,
    UserRateLimitStub,
    ElasticIndexerStub,
    getUserRateLimitByIdStub,
    BaseCommandStub;

  beforeEach(() => {
    sandbox = sinon.createSandbox();

    UserRateLimitStub = {
      findByPk: sandbox.stub(),
      create: sandbox.stub(),
    };

    getUserRateLimitByIdStub = sandbox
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

    ({ DbCreateUserratelimitCommand, dbCreateUserratelimit } = proxyquire(
      "../../../../src/db-layer/main/userRateLimit/dbCreateUserratelimit",
      {
        models: { UserRateLimit: UserRateLimitStub },
        serviceCommon: { ElasticIndexer: ElasticIndexerStub },
        "./utils/getUserRateLimitById": getUserRateLimitByIdStub,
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
      const cmd = new DbCreateUserratelimitCommand({});
      expect(cmd.commandName).to.equal("dbCreateUserratelimit");
      expect(cmd.objectName).to.equal("userRateLimit");
      expect(cmd.serviceLabel).to.equal("ks-admin-service");
      expect(cmd.dbEvent).to.equal(
        "ks-admin-service-dbevent-userratelimit-created",
      );
    });
  });

  describe("indexDataToElastic", () => {
    it("should call getUserRateLimitById and indexData", async () => {
      const cmd = new DbCreateUserratelimitCommand({
        session: "session-id",
        requestId: "req-123",
      });
      cmd.dbData = { id: 1 };

      await cmd.indexDataToElastic();

      sinon.assert.calledWith(getUserRateLimitByIdStub, 1);
      sinon.assert.calledOnce(ElasticIndexerStub);
      sinon.assert.calledOnce(ElasticIndexerStub().indexData);
    });
  });

  /* describe("runDbCommand", () => {
    

    it("should update existing userRateLimit if found by unique index", async () => {
      const updateStub = sandbox.stub().resolves();
      const mockuserRateLimit = { update: updateStub, getData: () => ({ id: 2 }) };

      UserRateLimitStub.findOne = sandbox.stub().resolves(mockuserRateLimit);
      UserRateLimitStub.findByPk = sandbox.stub().resolves(null);

      const input = {
        dataClause: {
          
          userId: "userId_value",
          
          name: "updated"
        },
        checkoutResult: {}
      };

      const cmd = new DbCreateUserratelimitCommand(input);
      await cmd.runDbCommand();

      expect(input.userRateLimit).to.deep.equal({ id: 2 });
      sinon.assert.calledOnce(updateStub);
    });

    it("should create new userRateLimit if no unique match is found", async () => {
      UserRateLimitStub.findOne = sandbox.stub().resolves(null);
      UserRateLimitStub.findByPk = sandbox.stub().resolves(null);
      UserRateLimitStub.create.resolves({
        getData: () => ({ id: 5, name: "new" }),
      });

      const input = {
        dataClause: {
          
          userId: "userId_value",
          
          name: "new"
        }
      };

      const cmd = new DbCreateUserratelimitCommand(input);
      await cmd.runDbCommand();

      expect(input.userRateLimit).to.deep.equal({ id: 5, name: "new" });
      sinon.assert.calledOnce(UserRateLimitStub.create);
    });

    it("should throw HttpServerError on Sequelize update failure", async () => {
      UserRateLimitStub.findByPk.rejects(new Error("Update failed"));

      const input = {
        dataClause: { id: 3 },
        checkoutResult: {},
      };

      const cmd = new DbCreateUserratelimitCommand(input);

      try {
        await cmd.runDbCommand();
        throw new Error("Should have thrown");
      } catch (err) {
        expect(err).to.be.instanceOf(Error);
        expect(err.message).to.include("Error in checking unique index");
      }
    });
  });*/ //// go back to fix

  describe("dbCreateUserratelimit", () => {
    it("should execute successfully and return dbData", async () => {
      UserRateLimitStub.create.resolves({ getData: () => ({ id: 9 }) });

      const input = { dataClause: { name: "userRateLimit" } };
      const result = await dbCreateUserratelimit(input);

      expect(result).to.deep.equal({ id: 9 });
    });
  });
});
