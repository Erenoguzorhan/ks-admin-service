const { expect } = require("chai");
const sinon = require("sinon");
const proxyquire = require("proxyquire");

describe("getInvitationByQuery module", () => {
  let sandbox;
  let getInvitationByQuery;
  let InvitationStub;

  const fakeId = "uuid-123";
  const fakeRecord = {
    id: fakeId,
    name: "Test Invitation",
    getData: () => ({ id: fakeId, name: "Test Invitation" }),
  };

  beforeEach(() => {
    sandbox = sinon.createSandbox();

    InvitationStub = {
      findOne: sandbox.stub().resolves(fakeRecord),
    };

    getInvitationByQuery = proxyquire(
      "../../../../../src/db-layer/main/Invitation/utils/getInvitationByQuery",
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
          BadRequestError: class BadRequestError extends Error {
            constructor(msg) {
              super(msg);
              this.name = "BadRequestError";
            }
          },
        },
      },
    );
  });

  afterEach(() => sandbox.restore());

  describe("getInvitationByQuery", () => {
    it("should return the result of getData if found", async () => {
      const result = await getInvitationByQuery({ id: fakeId });

      expect(result).to.deep.equal({ id: fakeId, name: "Test Invitation" });
      sinon.assert.calledOnce(InvitationStub.findOne);
      sinon.assert.calledWith(InvitationStub.findOne, {
        where: {
          id: fakeId,
          isActive: true,
        },
      });
    });

    it("should return null if no record is found", async () => {
      InvitationStub.findOne.resolves(null);

      const result = await getInvitationByQuery({ id: fakeId });

      expect(result).to.be.null;
      sinon.assert.calledOnce(InvitationStub.findOne);
    });

    it("should throw BadRequestError if query is undefined", async () => {
      try {
        await getInvitationByQuery(undefined);
        throw new Error("Expected BadRequestError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.details.name).to.equal("BadRequestError");
        expect(err.details.message).to.include("Invalid query");
      }
    });

    it("should throw BadRequestError if query is not an object", async () => {
      try {
        await getInvitationByQuery("invalid-query");
        throw new Error("Expected BadRequestError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.details.name).to.equal("BadRequestError");
        expect(err.details.message).to.include("Invalid query");
      }
    });

    it("should wrap findOne errors in HttpServerError", async () => {
      InvitationStub.findOne.rejects(new Error("findOne failed"));

      try {
        await getInvitationByQuery({ test: true });
        throw new Error("Expected HttpServerError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.message).to.equal(
          "errMsg_dbErrorWhenRequestingInvitationByQuery",
        );
        expect(err.details.message).to.equal("findOne failed");
      }
    });

    it("should return undefined if getData returns undefined", async () => {
      InvitationStub.findOne.resolves({ getData: () => undefined });

      const result = await getInvitationByQuery({ id: fakeId });

      expect(result).to.be.undefined;
    });
  });
});
