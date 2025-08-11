const { ListComplianceAuditsManager } = require("managers");
const { z } = require("zod");

const AdminMcpController = require("../../AdminServiceMcpController");

class ListComplianceAuditsMcpController extends AdminMcpController {
  constructor(params) {
    super("listComplianceAudits", "listcomplianceaudits", params);
    this.dataName = "complianceAudits";
    this.crudType = "getList";
  }

  createApiManager() {
    return new ListComplianceAuditsManager(this.request, "mcp");
  }

  static getOutputSchema() {
    return z
      .object({
        status: z.string(),
        complianceAudits: z
          .object({
            id: z
              .string()
              .uuid()
              .describe("The unique primary key of the data object as UUID"),
            auditType: z
              .enum(["i18n", "password", "jwt", "other"])
              .describe(
                "Type of compliance area audited: 0 = i18n, 1 = password, 2 = jwt, 3 = other",
              ),
            actorUserId: z
              .string()
              .uuid()
              .describe(
                "Admin userId (auth.user) who triggered the audit event.",
              ),
            targetService: z
              .string()
              .max(255)
              .optional()
              .nullable()
              .describe(
                "Service/system area audited (if applicable): e.g. 'localization', 'auth', or subsystem.",
              ),
            status: z
              .enum(["pass", "fail", "warning", "not_applicable"])
              .describe(
                "Audit outcome: 0 = pass, 1 = fail, 2 = warning, 3 = not_applicable",
              ),
            findings: z
              .object()
              .optional()
              .nullable()
              .describe(
                "Detailed findings/results of the audit: missing keys, summary, system notes.",
              ),
            note: z
              .string()
              .max(255)
              .optional()
              .nullable()
              .describe("Optional note about the audit run."),
            isActive: z
              .boolean()
              .describe(
                "The active status of the data object to manage soft delete. False when deleted.",
              ),
          })
          .describe(
            "Records system compliance audit events as triggered by admin: i18n coverage, password hashing, JWT/encryption enforcement, etc. Logs target, outcome, findings.",
          )
          .array(),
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
    };
  }
}

module.exports = (headers) => {
  return {
    name: "listComplianceAudits",
    description:
      "Admin lists compliance audit runs with filter on type, status, actor, etc.",
    parameters: ListComplianceAuditsMcpController.getInputScheme(),
    controller: async (mcpParams) => {
      mcpParams.headers = headers;
      const listComplianceAuditsMcpController =
        new ListComplianceAuditsMcpController(mcpParams);
      try {
        const result = await listComplianceAuditsMcpController.processRequest();
        //return ListComplianceAuditsMcpController.getOutputSchema().parse(result);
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
