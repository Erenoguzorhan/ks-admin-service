const { expect } = require("chai");
const sinon = require("sinon");
const proxyquire = require("proxyquire");

//these tests will work when DbGetRegistrationpolicyCommand is exported from main code

describe("DbGetRegistrationpolicyCommand", () => {
  let DbGetRegistrationpolicyCommand, dbGetRegistrationpolicy;
  let sandbox, RegistrationPolicyStub, BaseCommandStub;

  beforeEach(() => {
    sandbox = sinon.createSandbox();

    RegistrationPolicyStub = {
      getCqrsJoins: sandbox.stub().resolves(),
    };

    BaseCommandStub = class {
      constructor(input, model) {
        this.input = input;
        this.model = model;
        this.session = input.session;
        this.requestId = input.requestId;
        this.dataClause = input.dataClause || {};
        this.dbData = { id: input.registrationPolicyId || 101 };
      }

      async execute() {
        return this.dbData;
      }

      loadHookFunctions() {}
      initOwnership() {}
      createEntityCacher() {}
    };

    ({ DbGetRegistrationpolicyCommand, dbGetRegistrationpolicy } = proxyquire(
      "../../../../src/db-layer/main/registrationPolicy/dbGetRegistrationpolicy",
      {
        models: { RegistrationPolicy: RegistrationPolicyStub },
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
      const cmd = new DbGetRegistrationpolicyCommand({});
      expect(cmd.commandName).to.equal("dbGetRegistrationpolicy");
      expect(cmd.objectName).to.equal("registrationPolicy");
      expect(cmd.serviceLabel).to.equal("ks-admin-service");
      expect(cmd.nullResult).to.be.false;
    });
  });

  describe("getCqrsJoins", () => {
    it("should call RegistrationPolicy.getCqrsJoins if exists", async () => {
      const cmd = new DbGetRegistrationpolicyCommand({});
      await cmd.getCqrsJoins({ test: true });
      sinon.assert.calledOnce(RegistrationPolicyStub.getCqrsJoins);
    });

    it("should skip getCqrsJoins if method is missing", async () => {
      delete RegistrationPolicyStub.getCqrsJoins;
      const cmd = new DbGetRegistrationpolicyCommand({});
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
      const cmd = new DbGetRegistrationpolicyCommand({});
      const result = cmd.buildIncludes(true);
      expect(result).to.deep.equal([]);
    });

    it("should return [] includes even if getJoins is absent", () => {
      const cmd = new DbGetRegistrationpolicyCommand({}); // input.getJoins is undefined
      const result = cmd.buildIncludes(false);
      expect(result).to.deep.equal([]);
    });
  });

  describe("dbGetRegistrationpolicy", () => {
    it("should execute dbGetRegistrationpolicy and return registrationPolicy data", async () => {
      const result = await dbGetRegistrationpolicy({
        registrationPolicyId: 777,
        session: "sess",
        requestId: "req",
      });

      expect(result).to.deep.equal({ id: 777 });
    });
  });
});
