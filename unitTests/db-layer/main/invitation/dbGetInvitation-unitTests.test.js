const { expect } = require("chai");
const sinon = require("sinon");
const proxyquire = require("proxyquire");

//these tests will work when DbGetInvitationCommand is exported from main code

describe("DbGetInvitationCommand", () => {
  let DbGetInvitationCommand, dbGetInvitation;
  let sandbox, InvitationStub, BaseCommandStub;

  beforeEach(() => {
    sandbox = sinon.createSandbox();

    InvitationStub = {
      getCqrsJoins: sandbox.stub().resolves(),
    };

    BaseCommandStub = class {
      constructor(input, model) {
        this.input = input;
        this.model = model;
        this.session = input.session;
        this.requestId = input.requestId;
        this.dataClause = input.dataClause || {};
        this.dbData = { id: input.invitationId || 101 };
      }

      async execute() {
        return this.dbData;
      }

      loadHookFunctions() {}
      initOwnership() {}
      createEntityCacher() {}
    };

    ({ DbGetInvitationCommand, dbGetInvitation } = proxyquire(
      "../../../../src/db-layer/main/invitation/dbGetInvitation",
      {
        models: { Invitation: InvitationStub },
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
      const cmd = new DbGetInvitationCommand({});
      expect(cmd.commandName).to.equal("dbGetInvitation");
      expect(cmd.objectName).to.equal("invitation");
      expect(cmd.serviceLabel).to.equal("ks-admin-service");
      expect(cmd.nullResult).to.be.false;
    });
  });

  describe("getCqrsJoins", () => {
    it("should call Invitation.getCqrsJoins if exists", async () => {
      const cmd = new DbGetInvitationCommand({});
      await cmd.getCqrsJoins({ test: true });
      sinon.assert.calledOnce(InvitationStub.getCqrsJoins);
    });

    it("should skip getCqrsJoins if method is missing", async () => {
      delete InvitationStub.getCqrsJoins;
      const cmd = new DbGetInvitationCommand({});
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
      const cmd = new DbGetInvitationCommand({});
      const result = cmd.buildIncludes(true);
      expect(result).to.deep.equal([]);
    });

    it("should return [] includes even if getJoins is absent", () => {
      const cmd = new DbGetInvitationCommand({}); // input.getJoins is undefined
      const result = cmd.buildIncludes(false);
      expect(result).to.deep.equal([]);
    });
  });

  describe("dbGetInvitation", () => {
    it("should execute dbGetInvitation and return invitation data", async () => {
      const result = await dbGetInvitation({
        invitationId: 777,
        session: "sess",
        requestId: "req",
      });

      expect(result).to.deep.equal({ id: 777 });
    });
  });
});
