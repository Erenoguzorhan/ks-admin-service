const { expect } = require("chai");
const sinon = require("sinon");
const proxyquire = require("proxyquire");

//these tests will work when DbGetUserratelimitCommand is exported from main code

describe("DbGetUserratelimitCommand", () => {
  let DbGetUserratelimitCommand, dbGetUserratelimit;
  let sandbox, UserRateLimitStub, BaseCommandStub;

  beforeEach(() => {
    sandbox = sinon.createSandbox();

    UserRateLimitStub = {
      getCqrsJoins: sandbox.stub().resolves(),
    };

    BaseCommandStub = class {
      constructor(input, model) {
        this.input = input;
        this.model = model;
        this.session = input.session;
        this.requestId = input.requestId;
        this.dataClause = input.dataClause || {};
        this.dbData = { id: input.userRateLimitId || 101 };
      }

      async execute() {
        return this.dbData;
      }

      loadHookFunctions() {}
      initOwnership() {}
      createEntityCacher() {}
    };

    ({ DbGetUserratelimitCommand, dbGetUserratelimit } = proxyquire(
      "../../../../src/db-layer/main/userRateLimit/dbGetUserratelimit",
      {
        models: { UserRateLimit: UserRateLimitStub },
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
      const cmd = new DbGetUserratelimitCommand({});
      expect(cmd.commandName).to.equal("dbGetUserratelimit");
      expect(cmd.objectName).to.equal("userRateLimit");
      expect(cmd.serviceLabel).to.equal("ks-admin-service");
      expect(cmd.nullResult).to.be.false;
    });
  });

  describe("getCqrsJoins", () => {
    it("should call UserRateLimit.getCqrsJoins if exists", async () => {
      const cmd = new DbGetUserratelimitCommand({});
      await cmd.getCqrsJoins({ test: true });
      sinon.assert.calledOnce(UserRateLimitStub.getCqrsJoins);
    });

    it("should skip getCqrsJoins if method is missing", async () => {
      delete UserRateLimitStub.getCqrsJoins;
      const cmd = new DbGetUserratelimitCommand({});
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
      const cmd = new DbGetUserratelimitCommand({});
      const result = cmd.buildIncludes(true);
      expect(result).to.deep.equal([]);
    });

    it("should return [] includes even if getJoins is absent", () => {
      const cmd = new DbGetUserratelimitCommand({}); // input.getJoins is undefined
      const result = cmd.buildIncludes(false);
      expect(result).to.deep.equal([]);
    });
  });

  describe("dbGetUserratelimit", () => {
    it("should execute dbGetUserratelimit and return userRateLimit data", async () => {
      const result = await dbGetUserratelimit({
        userRateLimitId: 777,
        session: "sess",
        requestId: "req",
      });

      expect(result).to.deep.equal({ id: 777 });
    });
  });
});
