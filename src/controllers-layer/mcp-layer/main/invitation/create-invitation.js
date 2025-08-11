const { CreateInvitationManager } = require("managers");
const { z } = require("zod");

const AdminMcpController = require("../../AdminServiceMcpController");

class CreateInvitationMcpController extends AdminMcpController {
  constructor(params) {
    super("createInvitation", "createinvitation", params);
    this.dataName = "invitation";
    this.crudType = "create";
  }

  createApiManager() {
    return new CreateInvitationManager(this.request, "mcp");
  }

  static getOutputSchema() {
    return z
      .object({
        status: z.string(),
        invitation: z
          .object({
            id: z
              .string()
              .uuid()
              .describe("The unique primary key of the data object as UUID"),
            inviteCode: z
              .string()
              .max(255)
              .describe(
                "Unique code for invitation (human or system-generated)",
              ),
            email: z
              .string()
              .max(255)
              .describe("Intended email address for registration."),
            invitedByUserId: z
              .string()
              .uuid()
              .describe(
                "Admin userId (auth.user) who generated this invitation.",
              ),
            claimedByUserId: z
              .string()
              .uuid()
              .optional()
              .nullable()
              .describe(
                "UserId of the target user who ultimately claimed this invitation (nullable until registration). References auth.user.",
              ),
            createdAtInvite: z
              .string()
              .describe("Timestamp when the invitation was generated."),
            expiresAt: z
              .string()
              .optional()
              .nullable()
              .describe("Timestamp when the invitation expires."),
            status: z
              .enum(["active", "used", "expired", "cancelled"])
              .describe(
                "Invitation status: 0 = active, 1 = used, 2 = expired, 3 = cancelled.",
              ),
            usedAt: z
              .string()
              .optional()
              .nullable()
              .describe(
                "Timestamp when invite was claimed/used (nullable until claimed)",
              ),
            note: z
              .string()
              .max(255)
              .optional()
              .nullable()
              .describe("Internal note or comment on invitation event."),
            isActive: z
              .boolean()
              .describe(
                "The active status of the data object to manage soft delete. False when deleted.",
              ),
          })
          .describe(
            "Tracks invitations for new user registration: invitation code, intended email, who invited, status, expiry, and claims; supports invite-only onboard audit and eligibility enforcement.",
          ),
      })
      .describe("The response object of the crud route");
  }

  static getInputScheme() {
    return {
      accessToken: z
        .string()
        .optional()
        .describe(
          "The access token which is returned from a login request or given by user. This access token will override if there is any bearer or OAuth token in the mcp client. If not given the request will be made with the system (bearer or OAuth) token. For public routes you dont need to deifne any access token.",
        ),
      inviteCode: z
        .string()
        .max(255)
        .describe("Unique code for invitation (human or system-generated)"),

      email: z
        .string()
        .max(255)
        .describe("Intended email address for registration."),

      invitedByUserId: z
        .string()
        .uuid()
        .describe("Admin userId (auth.user) who generated this invitation."),

      claimedByUserId: z
        .string()
        .uuid()
        .optional()
        .describe(
          "UserId of the target user who ultimately claimed this invitation (nullable until registration). References auth.user.",
        ),

      createdAtInvite: z
        .string()
        .describe("Timestamp when the invitation was generated."),

      expiresAt: z
        .string()
        .optional()
        .describe("Timestamp when the invitation expires."),

      status: z
        .enum([])
        .describe(
          "Invitation status: 0 = active, 1 = used, 2 = expired, 3 = cancelled.",
        ),

      usedAt: z
        .string()
        .optional()
        .describe(
          "Timestamp when invite was claimed/used (nullable until claimed)",
        ),

      note: z
        .string()
        .max(255)
        .optional()
        .describe("Internal note or comment on invitation event."),
    };
  }
}

module.exports = (headers) => {
  return {
    name: "createInvitation",
    description: "Admin creates invitation for a prospective user.",
    parameters: CreateInvitationMcpController.getInputScheme(),
    controller: async (mcpParams) => {
      mcpParams.headers = headers;
      const createInvitationMcpController = new CreateInvitationMcpController(
        mcpParams,
      );
      try {
        const result = await createInvitationMcpController.processRequest();
        //return CreateInvitationMcpController.getOutputSchema().parse(result);
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(result),
            },
          ],
        };
      } catch (err) {
        return {
          isError: true,
          content: [
            {
              type: "text",
              text: `Error: ${err.message}`,
            },
          ],
        };
      }
    },
  };
};
