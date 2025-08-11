const { GetComplianceAuditManager } = require("managers");
const { z } = require("zod");

const AdminMcpController = require("../../AdminServiceMcpController");

class GetComplianceAuditMcpController extends AdminMcpController {
  constructor(params) {
    super("getComplianceAudit", "getcomplianceaudit", params);
    this.dataName = "complianceAudit";
    this.crudType = "get";
  }

  createApiManager() {
    return new GetComplianceAuditManager(this.request, "mcp");
  }

  static getOutputSchema() {
    return z
      .object({
        status: z.string(),
        complianceAudit: z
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
      complianceAuditId: z
        .string()
        .uuid()
        .describe(
          "This id paremeter is used to select the required data object that is queried",
        ),
    };
  }
}

module.exports = (headers) => {
  return {
    name: "getComplianceAudit",
    description: "Get compliance audit by ID",
    parameters: GetComplianceAuditMcpController.getInputScheme(),
    controller: async (mcpParams) => {
      mcpParams.headers = headers;
      const getComplianceAuditMcpController =
        new GetComplianceAuditMcpController(mcpParams);
      try {
        const result = await getComplianceAuditMcpController.processRequest();
        //return GetComplianceAuditMcpController.getOutputSchema().parse(result);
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
