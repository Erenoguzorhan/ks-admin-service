const { inject } = require("mindbricks-api-face");

module.exports = (app) => {
  const authUrl = (process.env.SERVICE_URL ?? "mindbricks.com").replace(
    process.env.SERVICE_SHORT_NAME,
    "auth",
  );

  const config = {
    name: "ks - admin",
    brand: {
      name: "ks",
      image: "https://mindbricks.com/favicon.ico",
      moduleName: "admin",
      version: process.env.SERVICE_VERSION || "1.0.0",
    },
    auth: {
      url: authUrl,
      loginPath: "/login",
      logoutPath: "/logout",
      currentUserPath: "/currentuser",
      authStrategy: "external",
      initialAuth: true,
    },
    dataObjects: [
      {
        name: "RegistrationPolicy",
        description:
          "System-wide registration mode policy: tracks whether new users must be invited or may self-register. Also logs who set the mode and when.",
        reference: {
          tableName: "registrationPolicy",
          properties: [
            {
              name: "mode",
              type: "Enum",
            },

            {
              name: "setByUserId",
              type: "ID",
            },

            {
              name: "updatedAtPolicy",
              type: "Date",
            },

            {
              name: "note",
              type: "String",
            },
          ],
        },
        endpoints: [
          {
            isAuth: true,
            method: "GET",
            url: "/registrationpolicies/{registrationPolicyId}",
            title: "getRegistrationPolicy",
            query: [],

            parameters: [
              {
                key: "registrationPolicyId",
                value: "",
                description: "",
              },
            ],
            headers: [],
          },

          {
            isAuth: true,
            method: "POST",
            url: "/registrationpolicies",
            title: "createRegistrationPolicy",
            query: [],

            body: {
              type: "json",
              content: {
                mode: "Enum",
                setByUserId: "ID",
                updatedAtPolicy: "Date",
                note: "String",
              },
            },

            parameters: [],
            headers: [],
          },

          {
            isAuth: true,
            method: "PATCH",
            url: "/registrationpolicies/{registrationPolicyId}",
            title: "updateRegistrationPolicy",
            query: [],

            body: {
              type: "json",
              content: {
                mode: "Enum",
                setByUserId: "ID",
                updatedAtPolicy: "Date",
                note: "String",
              },
            },

            parameters: [
              {
                key: "registrationPolicyId",
                value: "",
                description: "",
              },
            ],
            headers: [],
          },

          {
            isAuth: true,
            method: "DELETE",
            url: "/registrationpolicies/{registrationPolicyId}",
            title: "deleteRegistrationPolicy",
            query: [],

            body: {
              type: "json",
              content: {},
            },

            parameters: [
              {
                key: "registrationPolicyId",
                value: "",
                description: "",
              },
            ],
            headers: [],
          },
        ],
      },

      {
        name: "Invitation",
        description:
          "Tracks invitations for new user registration: invitation code, intended email, who invited, status, expiry, and claims; supports invite-only onboard audit and eligibility enforcement.",
        reference: {
          tableName: "invitation",
          properties: [
            {
              name: "inviteCode",
              type: "String",
            },

            {
              name: "email",
              type: "String",
            },

            {
              name: "invitedByUserId",
              type: "ID",
            },

            {
              name: "claimedByUserId",
              type: "ID",
            },

            {
              name: "createdAtInvite",
              type: "Date",
            },

            {
              name: "expiresAt",
              type: "Date",
            },

            {
              name: "status",
              type: "Enum",
            },

            {
              name: "usedAt",
              type: "Date",
            },

            {
              name: "note",
              type: "String",
            },
          ],
        },
        endpoints: [
          {
            isAuth: true,
            method: "GET",
            url: "/invitations/{invitationId}",
            title: "getInvitation",
            query: [],

            parameters: [
              {
                key: "invitationId",
                value: "",
                description: "",
              },
            ],
            headers: [],
          },

          {
            isAuth: true,
            method: "POST",
            url: "/invitations",
            title: "createInvitation",
            query: [],

            body: {
              type: "json",
              content: {
                inviteCode: "String",
                email: "String",
                invitedByUserId: "ID",
                claimedByUserId: "ID",
                createdAtInvite: "Date",
                expiresAt: "Date",
                status: "Enum",
                usedAt: "Date",
                note: "String",
              },
            },

            parameters: [],
            headers: [],
          },

          {
            isAuth: true,
            method: "PATCH",
            url: "/invitations/{invitationId}",
            title: "updateInvitation",
            query: [],

            body: {
              type: "json",
              content: {
                email: "String",
                claimedByUserId: "ID",
                expiresAt: "Date",
                status: "Enum",
                usedAt: "Date",
                note: "String",
              },
            },

            parameters: [
              {
                key: "invitationId",
                value: "",
                description: "",
              },
            ],
            headers: [],
          },

          {
            isAuth: true,
            method: "DELETE",
            url: "/invitations/{invitationId}",
            title: "deleteInvitation",
            query: [],

            body: {
              type: "json",
              content: {},
            },

            parameters: [
              {
                key: "invitationId",
                value: "",
                description: "",
              },
            ],
            headers: [],
          },

          {
            isAuth: true,
            method: "GET",
            url: "/invitations",
            title: "listInvitations",
            query: [],

            parameters: [],
            headers: [],
          },
        ],
      },

      {
        name: "UserRateLimit",
        description:
          "Contains per-user administrative rate limit overrides/settings for API usage. Allows admins to view, update, enforce, or reset user quota overrides.",
        reference: {
          tableName: "userRateLimit",
          properties: [
            {
              name: "userId",
              type: "ID",
            },

            {
              name: "rateLimitPerMinute",
              type: "Integer",
            },

            {
              name: "rateLimitPerHour",
              type: "Integer",
            },

            {
              name: "rateLimitPerDay",
              type: "Integer",
            },

            {
              name: "enforceCustomRateLimits",
              type: "Boolean",
            },

            {
              name: "lastModifiedByUserId",
              type: "ID",
            },

            {
              name: "note",
              type: "String",
            },
          ],
        },
        endpoints: [
          {
            isAuth: true,
            method: "GET",
            url: "/userratelimits/{userRateLimitId}",
            title: "getUserRateLimit",
            query: [],

            parameters: [
              {
                key: "userRateLimitId",
                value: "",
                description: "",
              },
            ],
            headers: [],
          },

          {
            isAuth: true,
            method: "POST",
            url: "/userratelimits",
            title: "createUserRateLimit",
            query: [],

            body: {
              type: "json",
              content: {
                userId: "ID",
                rateLimitPerMinute: "Integer",
                rateLimitPerHour: "Integer",
                rateLimitPerDay: "Integer",
                enforceCustomRateLimits: "Boolean",
                lastModifiedByUserId: "ID",
                note: "String",
              },
            },

            parameters: [],
            headers: [],
          },

          {
            isAuth: true,
            method: "PATCH",
            url: "/userratelimits/{userRateLimitId}",
            title: "updateUserRateLimit",
            query: [],

            body: {
              type: "json",
              content: {
                rateLimitPerMinute: "Integer",
                rateLimitPerHour: "Integer",
                rateLimitPerDay: "Integer",
                enforceCustomRateLimits: "Boolean",
                lastModifiedByUserId: "ID",
                note: "String",
              },
            },

            parameters: [
              {
                key: "userRateLimitId",
                value: "",
                description: "",
              },
            ],
            headers: [],
          },

          {
            isAuth: true,
            method: "DELETE",
            url: "/userratelimits/{userRateLimitId}",
            title: "deleteUserRateLimit",
            query: [],

            body: {
              type: "json",
              content: {},
            },

            parameters: [
              {
                key: "userRateLimitId",
                value: "",
                description: "",
              },
            ],
            headers: [],
          },

          {
            isAuth: true,
            method: "GET",
            url: "/userratelimits",
            title: "listUserRateLimits",
            query: [],

            parameters: [],
            headers: [],
          },
        ],
      },

      {
        name: "ComplianceAudit",
        description:
          "Records system compliance audit events as triggered by admin: i18n coverage, password hashing, JWT/encryption enforcement, etc. Logs target, outcome, findings.",
        reference: {
          tableName: "complianceAudit",
          properties: [
            {
              name: "auditType",
              type: "Enum",
            },

            {
              name: "actorUserId",
              type: "ID",
            },

            {
              name: "targetService",
              type: "String",
            },

            {
              name: "status",
              type: "Enum",
            },

            {
              name: "findings",
              type: "Object",
            },

            {
              name: "note",
              type: "String",
            },
          ],
        },
        endpoints: [
          {
            isAuth: true,
            method: "GET",
            url: "/complianceaudits/{complianceAuditId}",
            title: "getComplianceAudit",
            query: [],

            parameters: [
              {
                key: "complianceAuditId",
                value: "",
                description: "",
              },
            ],
            headers: [],
          },

          {
            isAuth: true,
            method: "POST",
            url: "/complianceaudits",
            title: "createComplianceAudit",
            query: [],

            body: {
              type: "json",
              content: {
                auditType: "Enum",
                actorUserId: "ID",
                targetService: "String",
                status: "Enum",
                findings: "Object",
                note: "String",
              },
            },

            parameters: [],
            headers: [],
          },

          {
            isAuth: true,
            method: "PATCH",
            url: "/complianceaudits/{complianceAuditId}",
            title: "updateComplianceAudit",
            query: [],

            body: {
              type: "json",
              content: {
                note: "String",
              },
            },

            parameters: [
              {
                key: "complianceAuditId",
                value: "",
                description: "",
              },
            ],
            headers: [],
          },

          {
            isAuth: true,
            method: "DELETE",
            url: "/complianceaudits/{complianceAuditId}",
            title: "deleteComplianceAudit",
            query: [],

            body: {
              type: "json",
              content: {},
            },

            parameters: [
              {
                key: "complianceAuditId",
                value: "",
                description: "",
              },
            ],
            headers: [],
          },

          {
            isAuth: true,
            method: "GET",
            url: "/complianceaudits",
            title: "listComplianceAudits",
            query: [],

            parameters: [],
            headers: [],
          },
        ],
      },
    ],
  };

  inject(app, config);
};
