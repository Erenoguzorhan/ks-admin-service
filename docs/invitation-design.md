# Service Design Specification - Object Design for invitation

**ks-admin-service** documentation

## Document Overview

This document outlines the object design for the `invitation` model in our application. It includes details about the model's attributes, relationships, and any specific validation or business logic that applies.

## invitation Data Object

### Object Overview

**Description:** Tracks invitations for new user registration: invitation code, intended email, who invited, status, expiry, and claims; supports invite-only onboard audit and eligibility enforcement.

This object represents a core data structure within the service and acts as the blueprint for database interaction, API generation, and business logic enforcement.
It is defined using the `ObjectSettings` pattern, which governs its behavior, access control, caching strategy, and integration points with other systems such as Stripe and Redis.

### Core Configuration

- **Soft Delete:** Enabled — Determines whether records are marked inactive (`isActive = false`) instead of being physically deleted.
- **Public Access:** No — If enabled, anonymous users may access this object’s data depending on route-level rules.

### Composite Indexes

- **invitationUniqueCode**: [inviteCode]
  This composite index is defined to optimize query performance for complex queries involving multiple fields.

The index also defines a conflict resolution strategy for duplicate key violations.

When a new record would violate this composite index, the following action will be taken:

**On Duplicate**: `throwError`

An error will be thrown, preventing the insertion of conflicting data.

### Properties Schema

| Property          | Type   | Required | Description                                                                                                           |
| ----------------- | ------ | -------- | --------------------------------------------------------------------------------------------------------------------- |
| `inviteCode`      | String | Yes      | Unique code for invitation (human or system-generated)                                                                |
| `email`           | String | Yes      | Intended email address for registration.                                                                              |
| `invitedByUserId` | ID     | Yes      | Admin userId (auth.user) who generated this invitation.                                                               |
| `claimedByUserId` | ID     | No       | UserId of the target user who ultimately claimed this invitation (nullable until registration). References auth.user. |
| `createdAtInvite` | Date   | Yes      | Timestamp when the invitation was generated.                                                                          |
| `expiresAt`       | Date   | No       | Timestamp when the invitation expires.                                                                                |
| `status`          | Enum   | Yes      | Invitation status: 0 = active, 1 = used, 2 = expired, 3 = cancelled.                                                  |
| `usedAt`          | Date   | No       | Timestamp when invite was claimed/used (nullable until claimed)                                                       |
| `note`            | String | No       | Internal note or comment on invitation event.                                                                         |

- Required properties are mandatory for creating objects and must be provided in the request body if no default value is set.

### Constant Properties

`inviteCode` `invitedByUserId` `createdAtInvite`

Constant properties are defined to be immutable after creation, meaning they cannot be updated or changed once set. They are typically used for properties that should remain constant throughout the object's lifecycle.
A property is set to be constant if the `Allow Update` option is set to `false`.

### Auto Update Properties

`inviteCode` `email` `invitedByUserId` `claimedByUserId` `createdAtInvite` `expiresAt` `status` `usedAt` `note`

An update crud route created with the option `Auto Params` enabled will automatically update these properties with the provided values in the request body.
If you want to update any property in your own business logic not by user input, you can set the `Allow Auto Update` option to false.
These properties will be added to the update route's body parameters and can be updated by the user if any value is provided in the request body.

### Enum Properties

Enum properties are defined with a set of allowed values, ensuring that only valid options can be assigned to them.
The enum options value will be stored as strings in the database,
but when a data object is created an addtional property with the same name plus an idx suffix will be created, which will hold the index of the selected enum option.
You can use the index property to sort by the enum value or when your enum options represent a sequence of values.

- **status**: [active, used, expired, cancelled]

### Database Indexing

`inviteCode`

Properties that are indexed in the database will be optimized for query performance, allowing for faster data retrieval.
Make a property indexed in the database if you want to use it frequently in query filters or sorting.

### Unique Properties

`inviteCode`

Unique properties are enforced to have distinct values across all instances of the data object, preventing duplicate entries.
Note that a unique property is automatically indexed in the database so you will not need to set the `Indexed in DB` option.

### Secondary Key Properties

`inviteCode`

Secondary key properties are used to create an additional indexed identifiers for the data object, allowing for alternative access patterns.
Different than normal indexed properties, secondary keys will act as primary keys and Mindbricks will provide automatic secondary key db utility functions to access the data object by the secondary key.

### Relation Properties

`invitedByUserId` `claimedByUserId`

Mindbricks supports relations between data objects, allowing you to define how objects are linked together.
You can define relations in the data object properties, which will be used to create foreign key constraints in the database.
For complex joins operations, Mindbricks supportsa BFF pattern, where you can view dynamic and static views based on Elastic Search Indexes.
Use db level relations for simple one-to-one or one-to-many relationships, and use BFF views for complex joins that require multiple data objects to be joined together.

- **invitedByUserId**: ID
  Relation to `user`.id

The target object is a sibling object, meaning that the relation is a many-to-one or one-to-one relationship from this object to the target.

On Delete: Set Null
Required: No

- **claimedByUserId**: ID
  Relation to `user`.id

The target object is a sibling object, meaning that the relation is a many-to-one or one-to-one relationship from this object to the target.

On Delete: Set Null
Required: No

### Filter Properties

`inviteCode` `email` `invitedByUserId` `claimedByUserId` `status`

Filter properties are used to define parameters that can be used in query filters, allowing for dynamic data retrieval based on user input or predefined criteria.
These properties are automatically mapped as route parameters in the listing CRUD routes that have "Auto Params" enabled.

- **inviteCode**: String has a filter named `inviteCode`

- **email**: String has a filter named `email`

- **invitedByUserId**: ID has a filter named `invitedByUserId`

- **claimedByUserId**: ID has a filter named `claimedByUserId`

- **status**: Enum has a filter named `status`
