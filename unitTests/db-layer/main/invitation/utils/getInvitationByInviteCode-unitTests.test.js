const { expect } = require("chai");
const sinon = require("sinon");
const proxyquire = require("proxyquire");

describe("getInvitationByInviteCode module", () => {
  let sandbox;
  let getInvitationByInviteCode;
  let InvitationStub;

  const mockData = { id: "123", name: "Test Invitation" };

  beforeEach(() => {
    sandbox = sinon.createSandbox();

    InvitationStub = {
      findOne: sandbox.stub().resolves({
        getData: () => mockData,
      }),
    };

    getInvitationByInviteCode = proxyquire(
      "../../../../../src/db-layer/main/Invitation/utils/getInvitationByInviteCode",
      {
        models: { Invitation: InvitationStub },
        common: {
          HttpServerError: class HttpServerError extends Error {
            constructor(msg, details) {
              super(msg);
              this.name = "HttpServerError";
              this.details = details;
            }
          },
        },
        sequelize: { Op: require("sequelize").Op },
      },
    );
  });

  afterEach(() => sandbox.restore());

  describe("getInvitationByInviteCode", () => {
    it("should return getData() if invitation is found", async () => {
      const result = await getInvitationByInviteCode("some-key");
      expect(result).to.deep.equal(mockData);
      sinon.assert.calledOnce(InvitationStub.findOne);
      sinon.assert.calledWithMatch(InvitationStub.findOne, {
        where: { inviteCode: "some-key" },
      });
    });

    it("should return null if invitation is not found", async () => {
      InvitationStub.findOne.resolves(null);
      const result = await getInvitationByInviteCode("missing-key");
      expect(result).to.equal(null);
    });

    it("should return undefined if getData returns undefined", async () => {
      InvitationStub.findOne.resolves({ getData: () => undefined });
      const result = await getInvitationByInviteCode("key");
      expect(result).to.be.undefined;
    });

    it("should throw HttpServerError if findOne throws", async () => {
      InvitationStub.findOne.rejects(new Error("db failure"));

      try {
        await getInvitationByInviteCode("key");
        throw new Error("Expected to throw");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.message).to.equal(
          "errMsg_dbErrorWhenRequestingInvitationByInviteCode",
        );
        expect(err.details.message).to.equal("db failure");
      }
    });
  });
});
