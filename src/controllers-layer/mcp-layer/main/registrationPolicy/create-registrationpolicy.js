const { CreateRegistrationPolicyManager } = require("managers");
const { z } = require("zod");

const AdminMcpController = require("../../AdminServiceMcpController");

class CreateRegistrationPolicyMcpController extends AdminMcpController {
  constructor(params) {
    super("createRegistrationPolicy", "createregistrationpolicy", params);
    this.dataName = "registrationPolicy";
    this.crudType = "create";
  }

  createApiManager() {
    return new CreateRegistrationPolicyManager(this.request, "mcp");
  }

  static getOutputSchema() {
    return z
      .object({
        status: z.string(),
        registrationPolicy: z
          .object({
            id: z
              .string()
              .uuid()
              .describe("The unique primary key of the data object as UUID"),
            mode: z
              .enum(["selfService", "inviteOnly"])
              .describe(
                "Current registration mode: 0 = self-service, 1 = invite-only",
              ),
            setByUserId: z
              .string()
              .uuid()
              .describe(
                "UserID (admin) who last set this policy. References auth.user.",
              ),
            updatedAtPolicy: z
              .string()
              .describe("Time registration policy was changed."),
            note: z
              .string()
              .max(255)
              .optional()
              .nullable()
              .describe("Optional internal note about policy change."),
          })
          .describe(
            "System-wide registration mode policy: tracks whether new users must be invited or may self-register. Also logs who set the mode and when.",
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
      mode: z
        .enum([])
        .describe(
          "Current registration mode: 0 = self-service, 1 = invite-only",
        ),

      setByUserId: z
        .string()
        .uuid()
        .describe(
          "UserID (admin) who last set this policy. References auth.user.",
        ),

      updatedAtPolicy: z
        .string()
        .describe("Time registration policy was changed."),

      note: z
        .string()
        .max(255)
        .optional()
        .describe("Optional internal note about policy change."),
    };
  }
}

module.exports = (headers) => {
  return {
    name: "createRegistrationPolicy",
    description: "Create registration policy (should exist only once)",
    parameters: CreateRegistrationPolicyMcpController.getInputScheme(),
    controller: async (mcpParams) => {
      mcpParams.headers = headers;
      const createRegistrationPolicyMcpController =
        new CreateRegistrationPolicyMcpController(mcpParams);
      try {
        const result =
          await createRegistrationPolicyMcpController.processRequest();
        //return CreateRegistrationPolicyMcpController.getOutputSchema().parse(result);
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
