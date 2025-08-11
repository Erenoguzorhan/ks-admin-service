const { expect } = require("chai");
const sinon = require("sinon");
const proxyquire = require("proxyquire");
const { Op } = require("sequelize");

describe("getInvitationById module", () => {
  let sandbox;
  let getInvitationById;
  let InvitationStub;

  const fakeId = "uuid-123";
  const fakeData = { id: fakeId, name: "Test Invitation" };

  beforeEach(() => {
    sandbox = sinon.createSandbox();

    InvitationStub = {
      findOne: sandbox.stub().resolves({
        getData: () => fakeData,
      }),
      findAll: sandbox
        .stub()
        .resolves([
          { getData: () => ({ id: "1", name: "Item 1" }) },
          { getData: () => ({ id: "2", name: "Item 2" }) },
        ]),
    };

    getInvitationById = proxyquire(
      "../../../../../src/db-layer/main/Invitation/utils/getInvitationById",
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

  describe("getInvitationById", () => {
    it("should return getData() for single ID", async () => {
      const result = await getInvitationById(fakeId);
      expect(result).to.deep.equal(fakeData);
      sinon.assert.calledOnce(InvitationStub.findOne);
      sinon.assert.calledWith(
        InvitationStub.findOne,
        sinon.match.has("where", sinon.match.has("id", fakeId)),
      );
    });

    it("should return mapped getData() results for array of IDs", async () => {
      const result = await getInvitationById(["1", "2"]);
      expect(result).to.deep.equal([
        { id: "1", name: "Item 1" },
        { id: "2", name: "Item 2" },
      ]);
      sinon.assert.calledOnce(InvitationStub.findAll);
      sinon.assert.calledWithMatch(InvitationStub.findAll, {
        where: { id: { [Op.in]: ["1", "2"] } },
      });
    });

    it("should return null if record not found (single ID)", async () => {
      InvitationStub.findOne.resolves(null);
      const result = await getInvitationById(fakeId);
      expect(result).to.be.null;
    });

    it("should return null if empty array returned from findAll", async () => {
      InvitationStub.findAll.resolves([]);
      const result = await getInvitationById(["a", "b"]);
      expect(result).to.deep.equal([]);
    });

    it("should wrap unexpected errors with HttpServerError (single ID)", async () => {
      InvitationStub.findOne.rejects(new Error("DB failure"));
      try {
        await getInvitationById("test");
        throw new Error("Expected HttpServerError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.message).to.equal(
          "errMsg_dbErrorWhenRequestingInvitationById",
        );
        expect(err.details.message).to.equal("DB failure");
      }
    });

    it("should wrap unexpected errors with HttpServerError (array of IDs)", async () => {
      InvitationStub.findAll.rejects(new Error("array failure"));
      try {
        await getInvitationById(["fail"]);
        throw new Error("Expected HttpServerError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.message).to.equal(
          "errMsg_dbErrorWhenRequestingInvitationById",
        );
        expect(err.details.message).to.equal("array failure");
      }
    });

    it("should return undefined if getData() returns undefined", async () => {
      InvitationStub.findOne.resolves({ getData: () => undefined });
      const result = await getInvitationById(fakeId);
      expect(result).to.be.undefined;
    });

    it("should return array of undefineds if getData() returns undefined per item", async () => {
      InvitationStub.findAll.resolves([
        { getData: () => undefined },
        { getData: () => undefined },
      ]);
      const result = await getInvitationById(["1", "2"]);
      expect(result).to.deep.equal([undefined, undefined]);
    });
  });
});
