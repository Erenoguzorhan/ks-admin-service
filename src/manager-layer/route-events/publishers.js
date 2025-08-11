const { ServicePublisher } = require("serviceCommon");

// RegistrationPolicy Event Publisher Classes

// Publisher class for createRegistrationPolicy route
const { RegistrationpolicyCreatedTopic } = require("./topics");
class RegistrationpolicyCreatedPublisher extends ServicePublisher {
  constructor(registrationpolicy, session, requestId) {
    super(
      RegistrationpolicyCreatedTopic,
      registrationpolicy,
      session,
      requestId,
    );
  }

  static async Publish(registrationpolicy, session, requestId) {
    const _publisher = new RegistrationpolicyCreatedPublisher(
      registrationpolicy,
      session,
      requestId,
    );
    await _publisher.publish();
  }
}

// Publisher class for updateRegistrationPolicy route
const { RegistrationpolicyUpdatedTopic } = require("./topics");
class RegistrationpolicyUpdatedPublisher extends ServicePublisher {
  constructor(registrationpolicy, session, requestId) {
    super(
      RegistrationpolicyUpdatedTopic,
      registrationpolicy,
      session,
      requestId,
    );
  }

  static async Publish(registrationpolicy, session, requestId) {
    const _publisher = new RegistrationpolicyUpdatedPublisher(
      registrationpolicy,
      session,
      requestId,
    );
    await _publisher.publish();
  }
}

// Publisher class for deleteRegistrationPolicy route
const { RegistrationpolicyDeletedTopic } = require("./topics");
class RegistrationpolicyDeletedPublisher extends ServicePublisher {
  constructor(registrationpolicy, session, requestId) {
    super(
      RegistrationpolicyDeletedTopic,
      registrationpolicy,
      session,
      requestId,
    );
  }

  static async Publish(registrationpolicy, session, requestId) {
    const _publisher = new RegistrationpolicyDeletedPublisher(
      registrationpolicy,
      session,
      requestId,
    );
    await _publisher.publish();
  }
}

// Invitation Event Publisher Classes

// Publisher class for createInvitation route
const { InvitationCreatedTopic } = require("./topics");
class InvitationCreatedPublisher extends ServicePublisher {
  constructor(invitation, session, requestId) {
    super(InvitationCreatedTopic, invitation, session, requestId);
  }

  static async Publish(invitation, session, requestId) {
    const _publisher = new InvitationCreatedPublisher(
      invitation,
      session,
      requestId,
    );
    await _publisher.publish();
  }
}

// Publisher class for updateInvitation route
const { InvitationUpdatedTopic } = require("./topics");
class InvitationUpdatedPublisher extends ServicePublisher {
  constructor(invitation, session, requestId) {
    super(InvitationUpdatedTopic, invitation, session, requestId);
  }

  static async Publish(invitation, session, requestId) {
    const _publisher = new InvitationUpdatedPublisher(
      invitation,
      session,
      requestId,
    );
    await _publisher.publish();
  }
}

// Publisher class for deleteInvitation route
const { InvitationDeletedTopic } = require("./topics");
class InvitationDeletedPublisher extends ServicePublisher {
  constructor(invitation, session, requestId) {
    super(InvitationDeletedTopic, invitation, session, requestId);
  }

  static async Publish(invitation, session, requestId) {
    const _publisher = new InvitationDeletedPublisher(
      invitation,
      session,
      requestId,
    );
    await _publisher.publish();
  }
}

// UserRateLimit Event Publisher Classes

// Publisher class for createUserRateLimit route
const { UserratelimitCreatedTopic } = require("./topics");
class UserratelimitCreatedPublisher extends ServicePublisher {
  constructor(userratelimit, session, requestId) {
    super(UserratelimitCreatedTopic, userratelimit, session, requestId);
  }

  static async Publish(userratelimit, session, requestId) {
    const _publisher = new UserratelimitCreatedPublisher(
      userratelimit,
      session,
      requestId,
    );
    await _publisher.publish();
  }
}

// Publisher class for updateUserRateLimit route
const { UserratelimitUpdatedTopic } = require("./topics");
class UserratelimitUpdatedPublisher extends ServicePublisher {
  constructor(userratelimit, session, requestId) {
    super(UserratelimitUpdatedTopic, userratelimit, session, requestId);
  }

  static async Publish(userratelimit, session, requestId) {
    const _publisher = new UserratelimitUpdatedPublisher(
      userratelimit,
      session,
      requestId,
    );
    await _publisher.publish();
  }
}

// Publisher class for deleteUserRateLimit route
const { UserratelimitDeletedTopic } = require("./topics");
class UserratelimitDeletedPublisher extends ServicePublisher {
  constructor(userratelimit, session, requestId) {
    super(UserratelimitDeletedTopic, userratelimit, session, requestId);
  }

  static async Publish(userratelimit, session, requestId) {
    const _publisher = new UserratelimitDeletedPublisher(
      userratelimit,
      session,
      requestId,
    );
    await _publisher.publish();
  }
}

// ComplianceAudit Event Publisher Classes

// Publisher class for createComplianceAudit route
const { ComplianceauditCreatedTopic } = require("./topics");
class ComplianceauditCreatedPublisher extends ServicePublisher {
  constructor(complianceaudit, session, requestId) {
    super(ComplianceauditCreatedTopic, complianceaudit, session, requestId);
  }

  static async Publish(complianceaudit, session, requestId) {
    const _publisher = new ComplianceauditCreatedPublisher(
      complianceaudit,
      session,
      requestId,
    );
    await _publisher.publish();
  }
}

// Publisher class for updateComplianceAudit route
const { ComplianceauditUpdatedTopic } = require("./topics");
class ComplianceauditUpdatedPublisher extends ServicePublisher {
  constructor(complianceaudit, session, requestId) {
    super(ComplianceauditUpdatedTopic, complianceaudit, session, requestId);
  }

  static async Publish(complianceaudit, session, requestId) {
    const _publisher = new ComplianceauditUpdatedPublisher(
      complianceaudit,
      session,
      requestId,
    );
    await _publisher.publish();
  }
}

// Publisher class for deleteComplianceAudit route
const { ComplianceauditDeletedTopic } = require("./topics");
class ComplianceauditDeletedPublisher extends ServicePublisher {
  constructor(complianceaudit, session, requestId) {
    super(ComplianceauditDeletedTopic, complianceaudit, session, requestId);
  }

  static async Publish(complianceaudit, session, requestId) {
    const _publisher = new ComplianceauditDeletedPublisher(
      complianceaudit,
      session,
      requestId,
    );
    await _publisher.publish();
  }
}

module.exports = {
  RegistrationpolicyCreatedPublisher,
  RegistrationpolicyUpdatedPublisher,
  RegistrationpolicyDeletedPublisher,
  InvitationCreatedPublisher,
  InvitationUpdatedPublisher,
  InvitationDeletedPublisher,
  UserratelimitCreatedPublisher,
  UserratelimitUpdatedPublisher,
  UserratelimitDeletedPublisher,
  ComplianceauditCreatedPublisher,
  ComplianceauditUpdatedPublisher,
  ComplianceauditDeletedPublisher,
};
