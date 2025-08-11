const { expect } = require("chai");
const sinon = require("sinon");
const proxyquire = require("proxyquire");
const { Op } = require("sequelize");

describe("updateUserRateLimitByIdList module", () => {
  let sandbox;
  let updateUserRateLimitByIdList;
  let UserRateLimitStub;

  const fakeIdList = ["id1", "id2"];
  const fakeUpdatedRows = [
    { id: "id1", name: "Updated 1" },
    { id: "id2", name: "Updated 2" },
  ];

  beforeEach(() => {
    sandbox = sinon.createSandbox();

    UserRateLimitStub = {
      update: sandbox.stub().resolves([2, fakeUpdatedRows]),
    };

    updateUserRateLimitByIdList = proxyquire(
      "../../../../../src/db-layer/main/UserRateLimit/utils/updateUserRateLimitByIdList",
      {
        models: { UserRateLimit: UserRateLimitStub },
        common: {
          HttpServerError: class HttpServerError extends Error {
            constructor(message, details) {
              super(message);
              this.name = "HttpServerError";
              this.details = details;
            }
          },
          hexaLogger: { insertError: sandbox.stub() },
        },
        sequelize: { Op },
      },
    );
  });

  afterEach(() => sandbox.restore());

  describe("updateUserRateLimitByIdList", () => {
    it("should return list of updated IDs if update is successful", async () => {
      const result = await updateUserRateLimitByIdList(fakeIdList, {
        name: "Updated",
      });

      expect(result).to.deep.equal(["id1", "id2"]);
      sinon.assert.calledOnce(UserRateLimitStub.update);
      const args = UserRateLimitStub.update.getCall(0).args;
      expect(args[0]).to.deep.equal({ name: "Updated" });
      expect(args[1]).to.deep.equal({
        where: { id: { [Op.in]: fakeIdList }, isActive: true },
        returning: true,
      });
    });

    it("should return empty list if update returns no rows", async () => {
      UserRateLimitStub.update.resolves([0, []]);

      const result = await updateUserRateLimitByIdList(["id99"], {
        status: "inactive",
      });

      expect(result).to.deep.equal([]);
    });

    it("should return list with one id if only one record updated", async () => {
      UserRateLimitStub.update.resolves([1, [{ id: "id1" }]]);

      const result = await updateUserRateLimitByIdList(["id1"], {
        active: false,
      });

      expect(result).to.deep.equal(["id1"]);
    });

    it("should throw HttpServerError if model update fails", async () => {
      UserRateLimitStub.update.rejects(new Error("update failed"));

      try {
        await updateUserRateLimitByIdList(["id1"], { name: "err" });
        throw new Error("Expected error");
      } catch (err) {
        expect(err.name).to.equal("HttpServerError");
        expect(err.message).to.equal(
          "errMsg_dbErrorWhenUpdatingUserRateLimitByIdList",
        );
        expect(err.details.message).to.equal("update failed");
      }
    });

    it("should call update with empty dataClause", async () => {
      await updateUserRateLimitByIdList(["id1"], {});
      sinon.assert.calledOnce(UserRateLimitStub.update);
    });
  });
});
