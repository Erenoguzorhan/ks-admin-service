# Service Design Specification - Object Design for userRateLimit

**ks-admin-service** documentation

## Document Overview

This document outlines the object design for the `userRateLimit` model in our application. It includes details about the model's attributes, relationships, and any specific validation or business logic that applies.

## userRateLimit Data Object

### Object Overview

**Description:** Contains per-user administrative rate limit overrides/settings for API usage. Allows admins to view, update, enforce, or reset user quota overrides.

This object represents a core data structure within the service and acts as the blueprint for database interaction, API generation, and business logic enforcement.
It is defined using the `ObjectSettings` pattern, which governs its behavior, access control, caching strategy, and integration points with other systems such as Stripe and Redis.

### Core Configuration

- **Soft Delete:** Enabled — Determines whether records are marked inactive (`isActive = false`) instead of being physically deleted.
- **Public Access:** No — If enabled, anonymous users may access this object’s data depending on route-level rules.

### Composite Indexes

- **userRateLimitUnique**: [userId]
  This composite index is defined to optimize query performance for complex queries involving multiple fields.

The index also defines a conflict resolution strategy for duplicate key violations.

When a new record would violate this composite index, the following action will be taken:

**On Duplicate**: `doUpdate`

The existing record will be updated with the new data.No error will be thrown.

### Properties Schema

| Property                  | Type    | Required | Description                                                        |
| ------------------------- | ------- | -------- | ------------------------------------------------------------------ |
| `userId`                  | ID      | Yes      | The user being throttled (auth.user relation)                      |
| `rateLimitPerMinute`      | Integer | Yes      | API calls/minute (override, 0 means use system default)            |
| `rateLimitPerHour`        | Integer | Yes      | API calls/hour (override, 0 means use system default)              |
| `rateLimitPerDay`         | Integer | Yes      | API calls/day (override, 0 means use system default)               |
| `enforceCustomRateLimits` | Boolean | Yes      | If true, overrides system/rules and enforces these per-user limits |
| `lastModifiedByUserId`    | ID      | No       | Admin userId (auth.user) who last updated this rate limit.         |
| `note`                    | String  | No       | Optional note regarding custom rate limit override.                |

- Required properties are mandatory for creating objects and must be provided in the request body if no default value is set.

### Constant Properties

`userId`

Constant properties are defined to be immutable after creation, meaning they cannot be updated or changed once set. They are typically used for properties that should remain constant throughout the object's lifecycle.
A property is set to be constant if the `Allow Update` option is set to `false`.

### Auto Update Properties

`userId` `rateLimitPerMinute` `rateLimitPerHour` `rateLimitPerDay` `enforceCustomRateLimits` `lastModifiedByUserId` `note`

An update crud route created with the option `Auto Params` enabled will automatically update these properties with the provided values in the request body.
If you want to update any property in your own business logic not by user input, you can set the `Allow Auto Update` option to false.
These properties will be added to the update route's body parameters and can be updated by the user if any value is provided in the request body.

### Database Indexing

`userId`

Properties that are indexed in the database will be optimized for query performance, allowing for faster data retrieval.
Make a property indexed in the database if you want to use it frequently in query filters or sorting.

### Unique Properties

`userId`

Unique properties are enforced to have distinct values across all instances of the data object, preventing duplicate entries.
Note that a unique property is automatically indexed in the database so you will not need to set the `Indexed in DB` option.

### Secondary Key Properties

`userId`

Secondary key properties are used to create an additional indexed identifiers for the data object, allowing for alternative access patterns.
Different than normal indexed properties, secondary keys will act as primary keys and Mindbricks will provide automatic secondary key db utility functions to access the data object by the secondary key.

### Relation Properties

`userId` `lastModifiedByUserId`

Mindbricks supports relations between data objects, allowing you to define how objects are linked together.
You can define relations in the data object properties, which will be used to create foreign key constraints in the database.
For complex joins operations, Mindbricks supportsa BFF pattern, where you can view dynamic and static views based on Elastic Search Indexes.
Use db level relations for simple one-to-one or one-to-many relationships, and use BFF views for complex joins that require multiple data objects to be joined together.

- **userId**: ID
  Relation to `user`.id

The target object is a sibling object, meaning that the relation is a many-to-one or one-to-one relationship from this object to the target.

On Delete: Set Null
Required: Yes

- **lastModifiedByUserId**: ID
  Relation to `user`.id

The target object is a sibling object, meaning that the relation is a many-to-one or one-to-one relationship from this object to the target.

On Delete: Set Null
Required: No

### Filter Properties

`userId` `rateLimitPerMinute` `rateLimitPerHour` `rateLimitPerDay` `enforceCustomRateLimits`

Filter properties are used to define parameters that can be used in query filters, allowing for dynamic data retrieval based on user input or predefined criteria.
These properties are automatically mapped as route parameters in the listing CRUD routes that have "Auto Params" enabled.

- **userId**: ID has a filter named `userId`

- **rateLimitPerMinute**: Integer has a filter named `rateLimitPerMinute`

- **rateLimitPerHour**: Integer has a filter named `rateLimitPerHour`

- **rateLimitPerDay**: Integer has a filter named `rateLimitPerDay`

- **enforceCustomRateLimits**: Boolean has a filter named `enforceCustomRateLimits`
