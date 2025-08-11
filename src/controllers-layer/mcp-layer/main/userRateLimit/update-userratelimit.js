const { UpdateUserRateLimitManager } = require("managers");
const { z } = require("zod");

const AdminMcpController = require("../../AdminServiceMcpController");

class UpdateUserRateLimitMcpController extends AdminMcpController {
  constructor(params) {
    super("updateUserRateLimit", "updateuserratelimit", params);
    this.dataName = "userRateLimit";
    this.crudType = "update";
  }

  createApiManager() {
    return new UpdateUserRateLimitManager(this.request, "mcp");
  }

  static getOutputSchema() {
    return z
      .object({
        status: z.string(),
        userRateLimit: z
          .object({
            id: z
              .string()
              .uuid()
              .describe("The unique primary key of the data object as UUID"),
            userId: z
              .string()
              .uuid()
              .describe("The user being throttled (auth.user relation)"),
            rateLimitPerMinute: z
              .number()
              .int()
              .describe(
                "API calls/minute (override, 0 means use system default)",
              ),
            rateLimitPerHour: z
              .number()
              .int()
              .describe(
                "API calls/hour (override, 0 means use system default)",
              ),
            rateLimitPerDay: z
              .number()
              .int()
              .describe("API calls/day (override, 0 means use system default)"),
            enforceCustomRateLimits: z
              .boolean()
              .describe(
                "If true, overrides system/rules and enforces these per-user limits",
              ),
            lastModifiedByUserId: z
              .string()
              .uuid()
              .optional()
              .nullable()
              .describe(
                "Admin userId (auth.user) who last updated this rate limit.",
              ),
            note: z
              .string()
              .max(255)
              .optional()
              .nullable()
              .describe("Optional note regarding custom rate limit override."),
            isActive: z
              .boolean()
              .describe(
                "The active status of the data object to manage soft delete. False when deleted.",
              ),
          })
          .describe(
            "Contains per-user administrative rate limit overrides/settings for API usage. Allows admins to view, update, enforce, or reset user quota overrides.",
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
      userRateLimitId: z
        .string()
        .uuid()
        .describe(
          "This id paremeter is used to select the required data object that will be updated",
        ),

      rateLimitPerMinute: z
        .number()
        .int()
        .optional()
        .describe("API calls/minute (override, 0 means use system default)"),

      rateLimitPerHour: z
        .number()
        .int()
        .optional()
        .describe("API calls/hour (override, 0 means use system default)"),

      rateLimitPerDay: z
        .number()
        .int()
        .optional()
        .describe("API calls/day (override, 0 means use system default)"),

      enforceCustomRateLimits: z
        .boolean()
        .optional()
        .describe(
          "If true, overrides system/rules and enforces these per-user limits",
        ),

      lastModifiedByUserId: z
        .string()
        .uuid()
        .optional()
        .describe("Admin userId (auth.user) who last updated this rate limit."),

      note: z
        .string()
        .max(255)
        .optional()
        .describe("Optional note regarding custom rate limit override."),
    };
  }
}

module.exports = (headers) => {
  return {
    name: "updateUserRateLimit",
    description: "Admin updates per-user rate limit/quota settings.",
    parameters: UpdateUserRateLimitMcpController.getInputScheme(),
    controller: async (mcpParams) => {
      mcpParams.headers = headers;
      const updateUserRateLimitMcpController =
        new UpdateUserRateLimitMcpController(mcpParams);
      try {
        const result = await updateUserRateLimitMcpController.processRequest();
        //return UpdateUserRateLimitMcpController.getOutputSchema().parse(result);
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
