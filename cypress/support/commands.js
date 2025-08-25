// ***********************************************
// This example commands.js shows you how to
// create various custom commands and overwrite
// existing commands.
//
// For more comprehensive examples of custom
// commands please read more here:
// https://on.cypress.io/custom-commands
// ***********************************************

// Custom command to read the last email
Cypress.Commands.add("readLastEmail", (emailConfig) => {
  return cy.task("readLastEmail", emailConfig);
});

// Custom command to send a test email
Cypress.Commands.add("sendTestEmail", (emailConfig) => {
  return cy.task("sendTestEmail", emailConfig);
});

// Custom command to check if email exists with specific criteria
Cypress.Commands.add("checkEmailExists", (criteria, emailConfig) => {
  return cy.task("readLastEmail", emailConfig).then((email) => {
    if (email.message === "No emails found") {
      return false;
    }

    // Check if email matches criteria
    const matches = Object.keys(criteria).every((key) => {
      if (key === "subject") {
        return email.subject && email.subject.includes(criteria[key]);
      }
      if (key === "from") {
        return email.from && email.from.includes(criteria[key]);
      }
      if (key === "text") {
        return email.text && email.text.includes(criteria[key]);
      }
      if (key === "to") {
        return email.to && email.to.includes(criteria[key]);
      }
      return true;
    });

    return matches ? email : false;
  });
});

// Custom command to wait for specific email
Cypress.Commands.add(
  "waitForSpecificEmail",
  (criteria, emailConfig, timeout = 30000) => {
    const startTime = Date.now();

    const checkSpecificEmail = () => {
      return cy.checkEmailExists(criteria, emailConfig).then((result) => {
        if (result === false) {
          if (Date.now() - startTime > timeout) {
            throw new Error(
              `Timeout waiting for email with criteria: ${JSON.stringify(
                criteria
              )}`
            );
          }
          // Wait 2 seconds before checking again
          cy.wait(2000);
          return checkSpecificEmail();
        }
        return result;
      });
    };

    return checkSpecificEmail();
  }
);

// Custom command to delete all emails (useful for test cleanup)
Cypress.Commands.add("clearEmails", (emailConfig) => {
  // This would need to be implemented in the task
  // For now, we'll just log that this command was called
  cy.log("clearEmails command called - implement in task if needed");
  return cy.wrap(true);
});
