# Cypress Email Testing Project

This Cypress project provides comprehensive email testing capabilities, including reading the last email, sending test emails, and waiting for specific emails to arrive.

## Features

- ✅ **Read Last Email**: Retrieve and parse the most recent email from any IMAP server
- ✅ **Send Test Emails**: Send emails via SMTP for testing purposes
- ✅ **Wait for Specific Emails**: Poll for emails matching specific criteria
- ✅ **Email Content Verification**: Verify email subject, body, sender, and attachments
- ✅ **Multiple Email Provider Support**: Pre-configured for Gmail, Outlook, Yahoo, iCloud, and ProtonMail
- ✅ **Custom Commands**: Easy-to-use Cypress commands for email operations
- ✅ **Error Handling**: Graceful handling of connection issues and empty inboxes

## Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- Access to an email account with IMAP/SMTP enabled

## Installation

1. **Navigate to the project directory:**

   ```bash
   cd projects/cypress
   ```

2. **Install dependencies:**

   ```bash
   npm install
   ```

3. **Install Cypress globally (optional):**
   ```bash
   npm install -g cypress
   ```

## Configuration

### 1. Update Email Credentials

Edit `cypress/e2e/email-tests.cy.js` and update the email configuration:

```javascript
const emailConfig = {
  user: "your-email@gmail.com",
  password: "your-app-password", // Use app password for Gmail
  host: "imap.gmail.com",
  port: 993,
  tls: true,
  secure: true,
};
```

### 2. Gmail Setup (Recommended for Testing)

1. Enable 2-Factor Authentication on your Google account
2. Generate an App Password:
   - Go to Google Account settings
   - Security → 2-Step Verification → App passwords
   - Generate a password for "Mail"
3. Use the generated password in your config

### 3. Other Email Providers

See `cypress/fixtures/email-configs.json` for configurations of other providers.

## Usage

### Basic Commands

```javascript
// Read the last email
cy.readLastEmail(emailConfig);

// Send a test email
cy.sendTestEmail(smtpConfig);

// Wait for an email to arrive
cy.waitForEmail(emailConfig, 30000);

// Check if email exists with specific criteria
cy.checkEmailExists({ subject: "Welcome" }, emailConfig);

// Wait for specific email
cy.waitForSpecificEmail({ subject: "Test" }, emailConfig, 60000);
```

### Running Tests

1. **Open Cypress Test Runner:**

   ```bash
   npm run cypress:open
   ```

2. **Run tests in headless mode:**

   ```bash
   npm run cypress:run
   ```

3. **Run specific test file:**
   ```bash
   npx cypress run --spec "cypress/e2e/email-tests.cy.js"
   ```

## Test Examples

### Reading the Last Email

```javascript
it("should read the last email from inbox", () => {
  cy.readLastEmail(emailConfig).then((email) => {
    expect(email).to.have.property("subject");
    expect(email).to.have.property("from");
    expect(email).to.have.property("text");

    cy.log(`📧 Last Email: ${email.subject}`);
  });
});
```

### Waiting for Specific Email

```javascript
it("should wait for welcome email", () => {
  cy.waitForSpecificEmail(
    {
      subject: "Welcome",
      from: "noreply@company.com",
    },
    emailConfig,
    60000
  ).then((email) => {
    expect(email.subject).to.contain("Welcome");
  });
});
```

### Sending and Reading Test Email

```javascript
it("should send and read test email", () => {
  // Send test email
  cy.sendTestEmail({
    ...smtpConfig,
    subject: "Cypress Test",
    text: "Test email content",
  });

  // Wait for it to arrive and read it
  cy.waitForEmail(emailConfig).then((email) => {
    expect(email.subject).to.contain("Cypress Test");
  });
});
```

## Custom Commands

The project includes several custom Cypress commands:

- `cy.readLastEmail(config)` - Read the most recent email
- `cy.sendTestEmail(config)` - Send a test email
- `cy.waitForEmail(config, timeout)` - Wait for any email to arrive
- `cy.waitForSpecificEmail(criteria, config, timeout)` - Wait for specific email
- `cy.checkEmailExists(criteria, config)` - Check if email exists
- `cy.verifyEmailContent(expectedContent)` - Verify email content

## Troubleshooting

### Common Issues

1. **Authentication Failed**

   - Verify your email and password
   - For Gmail, use an App Password, not your regular password
   - Check if 2FA is enabled

2. **Connection Timeout**

   - Verify host and port settings
   - Check firewall settings
   - Ensure IMAP/SMTP is enabled on your email account

3. **No Emails Found**
   - Check if your inbox has emails
   - Verify you're connecting to the right folder (default: INBOX)
   - Some providers require specific folder names

### Debug Mode

Enable debug logging by adding to `cypress.config.js`:

```javascript
e2e: {
  setupNodeEvents(on, config) {
    on('task', {
      readLastEmail: async (emailConfig) => {
        console.log('Email config:', emailConfig);
        // ... rest of the task
      }
    });
  }
}
```

## Security Notes

- ⚠️ **Never commit real email credentials to version control**
- ⚠️ **Use environment variables for sensitive data**
- ⚠️ **Consider using test email services for CI/CD**

### Environment Variables

Create a `.env` file (not committed to git):

```bash
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
EMAIL_HOST=imap.gmail.com
```

Then use in your config:

```javascript
const emailConfig = {
  user: process.env.EMAIL_USER,
  password: process.env.EMAIL_PASSWORD,
  host: process.env.EMAIL_HOST,
  // ... other config
};
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Submit a pull request

## License

MIT License - see LICENSE file for details.

## Support

For issues and questions:

1. Check the troubleshooting section
2. Review Cypress documentation
3. Open an issue in the repository

---

**Happy Email Testing! 📧✨**
