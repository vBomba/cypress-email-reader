describe("Email Testing Suite", () => {
  // Email configuration - update these values for your email provider
  const emailConfig = {
    user: "your-email@gmail.com",
    password: "your-app-password",
    host: "imap.gmail.com",
    port: 993,
    tls: true,
    secure: true,
  };

  const smtpConfig = {
    user: "your-email@gmail.com",
    password: "your-app-password",
    host: "smtp.gmail.com",
    port: 587,
    secure: false,
    from: "your-email@gmail.com",
    to: "test-recipient@example.com",
  };

  beforeEach(() => {
    // Skip tests if email credentials are not configured
    if (emailConfig.user === "your-email@gmail.com") {
      cy.log(
        "⚠️  Email credentials not configured. Please update emailConfig in the test file."
      );
      cy.skip();
    }
  });

  it("should read the last email from inbox", () => {
    cy.readLastEmail(emailConfig).then((email) => {
      // Verify email structure
      expect(email).to.have.property("subject");
      expect(email).to.have.property("from");
      expect(email).to.have.property("to");
      expect(email).to.have.property("text");
      expect(email).to.have.property("date");

      // Log email details
      cy.log(`📧 Last Email Subject: ${email.subject}`);
      cy.log(`📧 From: ${email.from}`);
      cy.log(`📧 Date: ${email.date}`);
      cy.log(`📧 Text Preview: ${email.text?.substring(0, 100)}...`);

      // Assertions
      expect(email.subject).to.be.a("string");
      expect(email.from).to.be.a("string");
      expect(email.date).to.be.instanceOf(Date);
    });
  });

  it("should wait for a specific email to arrive", () => {
    const expectedCriteria = {
      subject: "Test Email",
      from: "noreply@example.com",
    };

    // Wait for email with specific criteria
    cy.waitForSpecificEmail(expectedCriteria, emailConfig, 60000).then(
      (email) => {
        expect(email).to.not.be.false;
        expect(email.subject).to.contain("Test Email");
        expect(email.from).to.contain("noreply@example.com");

        cy.log(`✅ Found expected email: ${email.subject}`);
      }
    );
  });

  it("should send a test email and then read it", () => {
    const testEmailData = {
      subject: "Cypress Test Email",
      text: "This is a test email sent from Cypress tests.",
      html: "<p>This is a test email sent from Cypress tests.</p>",
    };

    // Send test email
    cy.sendTestEmail({
      ...smtpConfig,
      ...testEmailData,
    }).then((result) => {
      expect(result.success).to.be.true;
      expect(result.messageId).to.be.a("string");

      cy.log(`📤 Test email sent successfully: ${result.messageId}`);
    });

    // Wait for the email to arrive and then read it
    cy.waitForEmail(emailConfig, 30000).then((email) => {
      expect(email.subject).to.contain("Cypress Test Email");
      expect(email.text).to.contain(
        "This is a test email sent from Cypress tests"
      );

      cy.log(`📧 Test email received: ${email.subject}`);
    });
  });

  it("should verify email content matches expected criteria", () => {
    const expectedContent = {
      subject: "Welcome",
      text: "Thank you for signing up",
      from: "support@company.com",
    };

    cy.verifyEmailContent(expectedContent).then((email) => {
      cy.log(`✅ Email content verified successfully`);
      cy.log(`📧 Subject: ${email.subject}`);
      cy.log(`📧 From: ${email.from}`);
    });
  });

  it("should handle case when no emails are found", () => {
    // This test demonstrates handling empty inbox scenario
    cy.task("readLastEmail", {
      ...emailConfig,
      user: "nonexistent@example.com", // Use invalid credentials to simulate no emails
    }).then((result) => {
      // Should handle the error gracefully
      expect(result).to.have.property("message");
      cy.log(`📭 Result: ${result.message}`);
    });
  });

  it("should read email with attachments", () => {
    cy.readLastEmail(emailConfig).then((email) => {
      if (email.attachments && email.attachments.length > 0) {
        cy.log(`📎 Email has ${email.attachments.length} attachment(s)`);

        email.attachments.forEach((attachment, index) => {
          cy.log(
            `📎 Attachment ${index + 1}: ${attachment.filename} (${
              attachment.contentType
            })`
          );
          expect(attachment).to.have.property("filename");
          expect(attachment).to.have.property("contentType");
        });
      } else {
        cy.log("📧 Email has no attachments");
      }
    });
  });

  it("should search for emails with specific text content", () => {
    const searchText = "password reset";

    cy.readLastEmail(emailConfig).then((email) => {
      if (
        email.text &&
        email.text.toLowerCase().includes(searchText.toLowerCase())
      ) {
        cy.log(`🔍 Found email containing "${searchText}"`);
        expect(email.text.toLowerCase()).to.contain(searchText.toLowerCase());
      } else {
        cy.log(`🔍 No email found containing "${searchText}"`);
        // This is not a failure - just informational
      }
    });
  });

  it("should demonstrate email polling for new messages", () => {
    const pollInterval = 5000; // 5 seconds
    const maxAttempts = 6; // 30 seconds total

    let attempts = 0;

    const pollForNewEmail = () => {
      attempts++;
      cy.log(`🔄 Polling attempt ${attempts}/${maxAttempts}`);

      return cy.readLastEmail(emailConfig).then((email) => {
        if (email.message === "No emails found") {
          if (attempts >= maxAttempts) {
            throw new Error(
              "No new emails found after maximum polling attempts"
            );
          }

          cy.wait(pollInterval);
          return pollForNewEmail();
        }

        cy.log(
          `✅ New email found after ${attempts} attempts: ${email.subject}`
        );
        return email;
      });
    };

    return pollForNewEmail();
  });
});
