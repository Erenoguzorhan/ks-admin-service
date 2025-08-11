const { expect } = require("chai");
const sinon = require("sinon");
const proxyquire = require("proxyquire");

//these tests will work when DbDeleteInvitationCommand is exported from main code

describe("DbDeleteInvitationCommand", () => {
  let DbDeleteInvitationCommand, dbDeleteInvitation;
  let sandbox,
    InvitationStub,
    getInvitationByIdStub,
    ElasticIndexerStub,
    BaseCommandStub;

  beforeEach(() => {
    sandbox = sinon.createSandbox();

    InvitationStub = {};

    getInvitationByIdStub = sandbox.stub();

    ElasticIndexerStub = sandbox.stub().returns({
      deleteData: sandbox.stub().resolves(),
    });

    BaseCommandStub = class {
      constructor(input, model, instanceMode) {
        this.input = input;
        this.session = input.session;
        this.requestId = input.requestId;
        this.dataClause = input.dataClause || {};
        this.dbData = { id: input.invitationId || 123 };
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

    ({ DbDeleteInvitationCommand, dbDeleteInvitation } = proxyquire(
      "../../../../src/db-layer/main/invitation/dbDeleteInvitation",
      {
        models: { Invitation: InvitationStub },
        "./query-cache-classes": {
          InvitationQueryCacheInvalidator: sandbox.stub(),
        },
        "./utils/getInvitationById": getInvitationByIdStub,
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
      const cmd = new DbDeleteInvitationCommand({});
      expect(cmd.commandName).to.equal("dbDeleteInvitation");
      expect(cmd.objectName).to.equal("invitation");
      expect(cmd.serviceLabel).to.equal("ks-admin-service");
      expect(cmd.dbEvent).to.equal(
        "ks-admin-service-dbevent-invitation-deleted",
      );
    });
  });

  describe("indexDataToElastic", () => {
    it("should call ElasticIndexer.deleteData with dbData.id", async () => {
      const cmd = new DbDeleteInvitationCommand({
        session: "sess",
        requestId: "req-1",
      });
      cmd.dbData = { id: 42 };

      await cmd.indexDataToElastic();

      sinon.assert.calledOnce(ElasticIndexerStub);
      sinon.assert.calledWith(ElasticIndexerStub().deleteData, 42);
    });
  });

  describe("dbDeleteInvitation", () => {
    it("should execute deletion command successfully", async () => {
      const mockInstance = { id: 10 };
      getInvitationByIdStub.resolves(mockInstance);

      const input = {
        invitationId: 10,
        session: "s",
        requestId: "r",
      };

      const result = await dbDeleteInvitation(input);

      expect(result).to.deep.equal({ id: 10 });
    });
  });
  ////syncJoins() tests will be added here
});
