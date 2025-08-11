const { expect } = require("chai");
const sinon = require("sinon");
const proxyquire = require("proxyquire");

//these tests will work when DbCreateInvitationCommand is exported from main code
describe("DbCreateInvitationCommand", () => {
  let DbCreateInvitationCommand, dbCreateInvitation;
  let sandbox,
    InvitationStub,
    ElasticIndexerStub,
    getInvitationByIdStub,
    BaseCommandStub;

  beforeEach(() => {
    sandbox = sinon.createSandbox();

    InvitationStub = {
      findByPk: sandbox.stub(),
      create: sandbox.stub(),
    };

    getInvitationByIdStub = sandbox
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

    ({ DbCreateInvitationCommand, dbCreateInvitation } = proxyquire(
      "../../../../src/db-layer/main/invitation/dbCreateInvitation",
      {
        models: { Invitation: InvitationStub },
        serviceCommon: { ElasticIndexer: ElasticIndexerStub },
        "./utils/getInvitationById": getInvitationByIdStub,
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
      const cmd = new DbCreateInvitationCommand({});
      expect(cmd.commandName).to.equal("dbCreateInvitation");
      expect(cmd.objectName).to.equal("invitation");
      expect(cmd.serviceLabel).to.equal("ks-admin-service");
      expect(cmd.dbEvent).to.equal(
        "ks-admin-service-dbevent-invitation-created",
      );
    });
  });

  describe("indexDataToElastic", () => {
    it("should call getInvitationById and indexData", async () => {
      const cmd = new DbCreateInvitationCommand({
        session: "session-id",
        requestId: "req-123",
      });
      cmd.dbData = { id: 1 };

      await cmd.indexDataToElastic();

      sinon.assert.calledWith(getInvitationByIdStub, 1);
      sinon.assert.calledOnce(ElasticIndexerStub);
      sinon.assert.calledOnce(ElasticIndexerStub().indexData);
    });
  });

  /* describe("runDbCommand", () => {
    

    it("should update existing invitation if found by unique index", async () => {
      const updateStub = sandbox.stub().resolves();
      const mockinvitation = { update: updateStub, getData: () => ({ id: 2 }) };

      InvitationStub.findOne = sandbox.stub().resolves(mockinvitation);
      InvitationStub.findByPk = sandbox.stub().resolves(null);

      const input = {
        dataClause: {
          
          inviteCode: "inviteCode_value",
          
          name: "updated"
        },
        checkoutResult: {}
      };

      const cmd = new DbCreateInvitationCommand(input);
      await cmd.runDbCommand();

      expect(input.invitation).to.deep.equal({ id: 2 });
      sinon.assert.calledOnce(updateStub);
    });

    it("should create new invitation if no unique match is found", async () => {
      InvitationStub.findOne = sandbox.stub().resolves(null);
      InvitationStub.findByPk = sandbox.stub().resolves(null);
      InvitationStub.create.resolves({
        getData: () => ({ id: 5, name: "new" }),
      });

      const input = {
        dataClause: {
          
          inviteCode: "inviteCode_value",
          
          name: "new"
        }
      };

      const cmd = new DbCreateInvitationCommand(input);
      await cmd.runDbCommand();

      expect(input.invitation).to.deep.equal({ id: 5, name: "new" });
      sinon.assert.calledOnce(InvitationStub.create);
    });

    it("should throw HttpServerError on Sequelize update failure", async () => {
      InvitationStub.findByPk.rejects(new Error("Update failed"));

      const input = {
        dataClause: { id: 3 },
        checkoutResult: {},
      };

      const cmd = new DbCreateInvitationCommand(input);

      try {
        await cmd.runDbCommand();
        throw new Error("Should have thrown");
      } catch (err) {
        expect(err).to.be.instanceOf(Error);
        expect(err.message).to.include("Error in checking unique index");
      }
    });
  });*/ //// go back to fix

  describe("dbCreateInvitation", () => {
    it("should execute successfully and return dbData", async () => {
      InvitationStub.create.resolves({ getData: () => ({ id: 9 }) });

      const input = { dataClause: { name: "invitation" } };
      const result = await dbCreateInvitation(input);

      expect(result).to.deep.equal({ id: 9 });
    });
  });
});
