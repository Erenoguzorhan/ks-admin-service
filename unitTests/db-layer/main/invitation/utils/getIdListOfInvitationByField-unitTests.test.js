const { expect } = require("chai");
const sinon = require("sinon");
const proxyquire = require("proxyquire");
const { Op } = require("sequelize");

describe("getIdListOfInvitationByField module", () => {
  let sandbox;
  let getIdListOfInvitationByField;
  let InvitationStub;

  beforeEach(() => {
    sandbox = sinon.createSandbox();

    InvitationStub = {
      findAll: sandbox.stub().resolves([{ id: "1" }, { id: "2" }]),
      inviteCode: "example-type",
    };

    getIdListOfInvitationByField = proxyquire(
      "../../../../../src/db-layer/main/Invitation/utils/getIdListOfInvitationByField",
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
          NotFoundError: class NotFoundError extends Error {
            constructor(msg) {
              super(msg);
              this.name = "NotFoundError";
            }
          },
        },
        sequelize: { Op },
      },
    );
  });

  afterEach(() => sandbox.restore());

  describe("getIdListOfInvitationByField", () => {
    it("should return list of IDs when valid field and value is given", async () => {
      InvitationStub["inviteCode"] = "string";
      const result = await getIdListOfInvitationByField(
        "inviteCode",
        "test-value",
        false,
      );
      expect(result).to.deep.equal(["1", "2"]);
      sinon.assert.calledOnce(InvitationStub.findAll);
    });

    it("should return list of IDs using Op.contains if isArray is true", async () => {
      InvitationStub["inviteCode"] = "string";
      const result = await getIdListOfInvitationByField(
        "inviteCode",
        "val",
        true,
      );
      const call = InvitationStub.findAll.getCall(0);
      expect(call.args[0].where["inviteCode"][Op.contains]).to.include("val");
    });

    it("should throw BadRequestError if field name is invalid", async () => {
      try {
        await getIdListOfInvitationByField("nonexistentField", "x", false);
        throw new Error("Expected BadRequestError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.details.name).to.equal("BadRequestError");
        expect(err.details.message).to.include("Invalid field name");
      }
    });

    it("should throw BadRequestError if field value has wrong type", async () => {
      InvitationStub["inviteCode"] = 123; // expects number

      try {
        await getIdListOfInvitationByField("inviteCode", "wrong-type", false);
        throw new Error("Expected BadRequestError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.details.name).to.equal("BadRequestError");
        expect(err.details.message).to.include("Invalid field value type");
      }
    });

    it("should throw NotFoundError if no records are found", async () => {
      InvitationStub.findAll.resolves([]);
      InvitationStub["inviteCode"] = "string";

      try {
        await getIdListOfInvitationByField("inviteCode", "nomatch", false);
        throw new Error("Expected NotFoundError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.details.name).to.equal("NotFoundError");
        expect(err.details.message).to.include(
          "Invitation with the specified criteria not found",
        );
      }
    });

    it("should wrap findAll error in HttpServerError", async () => {
      InvitationStub.findAll.rejects(new Error("query failed"));
      InvitationStub["inviteCode"] = "string";

      try {
        await getIdListOfInvitationByField("inviteCode", "test", false);
        throw new Error("Expected HttpServerError");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.details.message).to.equal("query failed");
      }
    });
  });
});
