# Service Design Specification - Object Design for registrationPolicy

**ks-admin-service** documentation

## Document Overview

This document outlines the object design for the `registrationPolicy` model in our application. It includes details about the model's attributes, relationships, and any specific validation or business logic that applies.

## registrationPolicy Data Object

### Object Overview

**Description:** System-wide registration mode policy: tracks whether new users must be invited or may self-register. Also logs who set the mode and when.

This object represents a core data structure within the service and acts as the blueprint for database interaction, API generation, and business logic enforcement.
It is defined using the `ObjectSettings` pattern, which governs its behavior, access control, caching strategy, and integration points with other systems such as Stripe and Redis.

### Core Configuration

- **Soft Delete:** Disabled — Determines whether records are marked inactive (`isActive = false`) instead of being physically deleted.
- **Public Access:** No — If enabled, anonymous users may access this object’s data depending on route-level rules.

### Properties Schema

| Property          | Type   | Required | Description                                                    |
| ----------------- | ------ | -------- | -------------------------------------------------------------- |
| `mode`            | Enum   | Yes      | Current registration mode: 0 = self-service, 1 = invite-only   |
| `setByUserId`     | ID     | Yes      | UserID (admin) who last set this policy. References auth.user. |
| `updatedAtPolicy` | Date   | Yes      | Time registration policy was changed.                          |
| `note`            | String | No       | Optional internal note about policy change.                    |

- Required properties are mandatory for creating objects and must be provided in the request body if no default value is set.

### Auto Update Properties

`mode` `setByUserId` `updatedAtPolicy` `note`

An update crud route created with the option `Auto Params` enabled will automatically update these properties with the provided values in the request body.
If you want to update any property in your own business logic not by user input, you can set the `Allow Auto Update` option to false.
These properties will be added to the update route's body parameters and can be updated by the user if any value is provided in the request body.

### Enum Properties

Enum properties are defined with a set of allowed values, ensuring that only valid options can be assigned to them.
The enum options value will be stored as strings in the database,
but when a data object is created an addtional property with the same name plus an idx suffix will be created, which will hold the index of the selected enum option.
You can use the index property to sort by the enum value or when your enum options represent a sequence of values.

- **mode**: [selfService, inviteOnly]

### Relation Properties

`setByUserId`

Mindbricks supports relations between data objects, allowing you to define how objects are linked together.
You can define relations in the data object properties, which will be used to create foreign key constraints in the database.
For complex joins operations, Mindbricks supportsa BFF pattern, where you can view dynamic and static views based on Elastic Search Indexes.
Use db level relations for simple one-to-one or one-to-many relationships, and use BFF views for complex joins that require multiple data objects to be joined together.

- **setByUserId**: ID
  Relation to `user`.id

The target object is a sibling object, meaning that the relation is a many-to-one or one-to-one relationship from this object to the target.

On Delete: Set Null
Required: No
