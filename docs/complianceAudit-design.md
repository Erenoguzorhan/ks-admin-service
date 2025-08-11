# Service Design Specification - Object Design for complianceAudit

**ks-admin-service** documentation

## Document Overview

This document outlines the object design for the `complianceAudit` model in our application. It includes details about the model's attributes, relationships, and any specific validation or business logic that applies.

## complianceAudit Data Object

### Object Overview

**Description:** Records system compliance audit events as triggered by admin: i18n coverage, password hashing, JWT/encryption enforcement, etc. Logs target, outcome, findings.

This object represents a core data structure within the service and acts as the blueprint for database interaction, API generation, and business logic enforcement.
It is defined using the `ObjectSettings` pattern, which governs its behavior, access control, caching strategy, and integration points with other systems such as Stripe and Redis.

### Core Configuration

- **Soft Delete:** Enabled — Determines whether records are marked inactive (`isActive = false`) instead of being physically deleted.
- **Public Access:** No — If enabled, anonymous users may access this object’s data depending on route-level rules.

### Properties Schema

| Property        | Type   | Required | Description                                                                                             |
| --------------- | ------ | -------- | ------------------------------------------------------------------------------------------------------- |
| `auditType`     | Enum   | Yes      | Type of compliance area audited: 0 = i18n, 1 = password, 2 = jwt, 3 = other                             |
| `actorUserId`   | ID     | Yes      | Admin userId (auth.user) who triggered the audit event.                                                 |
| `targetService` | String | No       | Service/system area audited (if applicable): e.g. &#39;localization&#39;, &#39;auth&#39;, or subsystem. |
| `status`        | Enum   | Yes      | Audit outcome: 0 = pass, 1 = fail, 2 = warning, 3 = not_applicable                                      |
| `findings`      | Object | No       | Detailed findings/results of the audit: missing keys, summary, system notes.                            |
| `note`          | String | No       | Optional note about the audit run.                                                                      |

- Required properties are mandatory for creating objects and must be provided in the request body if no default value is set.

### Constant Properties

`auditType` `actorUserId` `targetService` `status` `findings`

Constant properties are defined to be immutable after creation, meaning they cannot be updated or changed once set. They are typically used for properties that should remain constant throughout the object's lifecycle.
A property is set to be constant if the `Allow Update` option is set to `false`.

### Auto Update Properties

`auditType` `actorUserId` `targetService` `status` `findings` `note`

An update crud route created with the option `Auto Params` enabled will automatically update these properties with the provided values in the request body.
If you want to update any property in your own business logic not by user input, you can set the `Allow Auto Update` option to false.
These properties will be added to the update route's body parameters and can be updated by the user if any value is provided in the request body.

### Enum Properties

Enum properties are defined with a set of allowed values, ensuring that only valid options can be assigned to them.
The enum options value will be stored as strings in the database,
but when a data object is created an addtional property with the same name plus an idx suffix will be created, which will hold the index of the selected enum option.
You can use the index property to sort by the enum value or when your enum options represent a sequence of values.

- **auditType**: [i18n, password, jwt, other]

- **status**: [pass, fail, warning, not_applicable]

### Relation Properties

`actorUserId`

Mindbricks supports relations between data objects, allowing you to define how objects are linked together.
You can define relations in the data object properties, which will be used to create foreign key constraints in the database.
For complex joins operations, Mindbricks supportsa BFF pattern, where you can view dynamic and static views based on Elastic Search Indexes.
Use db level relations for simple one-to-one or one-to-many relationships, and use BFF views for complex joins that require multiple data objects to be joined together.

- **actorUserId**: ID
  Relation to `user`.id

The target object is a sibling object, meaning that the relation is a many-to-one or one-to-one relationship from this object to the target.

On Delete: Set Null
Required: No

### Filter Properties

`auditType` `actorUserId` `targetService` `status`

Filter properties are used to define parameters that can be used in query filters, allowing for dynamic data retrieval based on user input or predefined criteria.
These properties are automatically mapped as route parameters in the listing CRUD routes that have "Auto Params" enabled.

- **auditType**: Enum has a filter named `auditType`

- **actorUserId**: ID has a filter named `actorUserId`

- **targetService**: String has a filter named `targetService`

- **status**: Enum has a filter named `status`
