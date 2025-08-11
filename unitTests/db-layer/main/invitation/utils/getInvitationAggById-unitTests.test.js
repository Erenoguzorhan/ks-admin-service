const { expect } = require("chai");
const sinon = require("sinon");
const proxyquire = require("proxyquire");
const { Op } = require("sequelize");

describe("getInvitationAggById module", () => {
  let sandbox;
  let getInvitationAggById;
  let InvitationStub;

  const fakeId = "uuid-123";
  const fakeData = { id: fakeId, name: "Test Invitation" };

  beforeEach(() => {
    sandbox = sinon.createSandbox();

    InvitationStub = {
      findOne: sandbox.stub().resolves({ getData: () => fakeData }),
      findAll: sandbox
        .stub()
        .resolves([
          { getData: () => ({ id: "1", name: "Item 1" }) },
          { getData: () => ({ id: "2", name: "Item 2" }) },
        ]),
      getCqrsJoins: sandbox.stub().resolves(),
    };

    getInvitationAggById = proxyquire(
      "../../../../../src/db-layer/main/Invitation/utils/getInvitationAggById",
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
        sequelize: { Op },
      },
    );
  });

  afterEach(() => sandbox.restore());

  describe("getInvitationAggById", () => {
    it("should return getData() with includes for single ID", async () => {
      const result = await getInvitationAggById(fakeId);
      expect(result).to.deep.equal(fakeData);
      sinon.assert.calledOnce(InvitationStub.findOne);
      sinon.assert.calledOnce(InvitationStub.getCqrsJoins);
    });

    it("should return mapped getData() for array of IDs", async () => {
      const result = await getInvitationAggById(["1", "2"]);
      expect(result).to.deep.equal([
        { id: "1", name: "Item 1" },
        { id: "2", name: "Item 2" },
      ]);
      sinon.assert.calledOnce(InvitationStub.findAll);
      sinon.assert.calledOnce(InvitationStub.getCqrsJoins);
    });

    it("should return null if not found for single ID", async () => {
      InvitationStub.findOne.resolves(null);
      const result = await getInvitationAggById(fakeId);
      expect(result).to.equal(null);
    });

    it("should return empty array if input is array but no results", async () => {
      InvitationStub.findAll.resolves([]);
      const result = await getInvitationAggById(["nope"]);
      expect(result).to.deep.equal([]);
    });

    it("should return undefined if getData returns undefined in array items", async () => {
      InvitationStub.findAll.resolves([
        { getData: () => undefined },
        { getData: () => undefined },
      ]);
      const result = await getInvitationAggById(["1", "2"]);
      expect(result).to.deep.equal([undefined, undefined]);
    });

    it("should return undefined if getData returns undefined in single ID", async () => {
      InvitationStub.findOne.resolves({ getData: () => undefined });
      const result = await getInvitationAggById(fakeId);
      expect(result).to.be.undefined;
    });

    it("should throw HttpServerError on unexpected error (findOne)", async () => {
      InvitationStub.findOne.rejects(new Error("fail"));
      try {
        await getInvitationAggById(fakeId);
        throw new Error("Expected HttpServerError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.message).to.equal(
          "errMsg_dbErrorWhenRequestingInvitationAggById",
        );
        expect(err.details.message).to.equal("fail");
      }
    });

    it("should throw HttpServerError on unexpected error (findAll)", async () => {
      InvitationStub.findAll.rejects(new Error("all fail"));
      try {
        await getInvitationAggById(["1"]);
        throw new Error("Expected HttpServerError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.message).to.equal(
          "errMsg_dbErrorWhenRequestingInvitationAggById",
        );
        expect(err.details.message).to.equal("all fail");
      }
    });

    it("should throw HttpServerError if getCqrsJoins fails", async () => {
      InvitationStub.getCqrsJoins.rejects(new Error("joins fail"));
      try {
        await getInvitationAggById(fakeId);
        throw new Error("Expected HttpServerError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.message).to.equal(
          "errMsg_dbErrorWhenRequestingInvitationAggById",
        );
        expect(err.details.message).to.equal("joins fail");
      }
    });
  });
});
