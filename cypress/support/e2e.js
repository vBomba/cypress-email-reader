// ***********************************************************
// This example support/e2e.js is processed and
// loaded automatically before your test files.
//
// This is a great place to put global configuration and
// behavior that modifies Cypress.
//
// You can change the location of this file or turn off
// automatically serving support files with the
// 'supportFile' configuration option.
//
// You can read more here:
// https://on.cypress.io/configuration
// ***********************************************************

// Import commands.js using ES2015 syntax:
import "./commands";

// Alternatively you can use CommonJS syntax:
// require('./commands')

// Global configuration
Cypress.on("uncaught:exception", (err, runnable) => {
  // returning false here prevents Cypress from
  // failing the test on uncaught exceptions
  return false;
});

// Custom command to wait for email to arrive
Cypress.Commands.add("waitForEmail", (emailConfig, timeout = 30000) => {
  const startTime = Date.now();

  const checkEmail = () => {
    return cy.task("readLastEmail", emailConfig).then((email) => {
      if (email.message === "No emails found") {
        if (Date.now() - startTime > timeout) {
          throw new Error("Timeout waiting for email");
        }
        // Wait 2 seconds before checking again
        cy.wait(2000);
        return checkEmail();
      }
      return email;
    });
  };

  return checkEmail();
});

// Custom command to verify email content
Cypress.Commands.add("verifyEmailContent", (expectedContent) => {
  return cy.task("readLastEmail", {}).then((email) => {
    expect(email.subject).to.contain(expectedContent.subject || "");
    expect(email.text).to.contain(expectedContent.text || "");
    expect(email.from).to.contain(expectedContent.from || "");
    return email;
  });
});
