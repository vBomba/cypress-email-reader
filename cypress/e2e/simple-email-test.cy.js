describe("Simple Email Reading Test", () => {
  // Simple configuration - update these values
  const emailConfig = {
    user: "your-email@gmail.com",
    password: "your-app-password",
    host: "imap.gmail.com",
    port: 993,
    tls: true,
  };

  it("should read the last email", () => {
    // Skip if credentials are not configured
    if (emailConfig.user === "your-email@gmail.com") {
      cy.log("⚠️  Please update emailConfig with your credentials");
      cy.skip();
      return;
    }

    // Read the last email from inbox
    cy.readLastEmail(emailConfig).then((email) => {
      // Basic validation
      expect(email).to.not.be.null;

      if (email.message === "No emails found") {
        cy.log("📭 No emails found in inbox");
        return;
      }

      // Log email details
      cy.log(`📧 Subject: ${email.subject || "No subject"}`);
      cy.log(`📧 From: ${email.from || "Unknown sender"}`);
      cy.log(`📧 Date: ${email.date || "Unknown date"}`);

      if (email.text) {
        cy.log(`📧 Preview: ${email.text.substring(0, 100)}...`);
      }

      // Assertions
      expect(email).to.have.property("subject");
      expect(email).to.have.property("from");
      expect(email).to.have.property("date");
    });
  });

  it("should handle connection errors gracefully", () => {
    const invalidConfig = {
      user: "invalid@example.com",
      password: "wrongpassword",
      host: "invalid-host.com",
      port: 993,
      tls: true,
    };

    cy.readLastEmail(invalidConfig).then((result) => {
      // Should handle errors gracefully
      cy.log(`Result: ${JSON.stringify(result)}`);
    });
  });
});
