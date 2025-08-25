const { defineConfig } = require("cypress");

module.exports = defineConfig({
  e2e: {
    baseUrl: "http://localhost:3000",
    setupNodeEvents(on, config) {
      // implement node event listeners here
      on("task", {
        // Task to read last email using IMAP
        readLastEmail: async (emailConfig) => {
          const Imap = require("imap");
          const { simpleParser } = require("mailparser");

          return new Promise((resolve, reject) => {
            const imap = new Imap({
              user: emailConfig.user,
              password: emailConfig.password,
              host: emailConfig.host,
              port: emailConfig.port,
              tls: emailConfig.tls,
              tlsOptions: { rejectUnauthorized: false },
            });

            imap.once("ready", () => {
              imap.openBox("INBOX", false, (err, box) => {
                if (err) {
                  imap.end();
                  reject(err);
                  return;
                }

                // Search for the most recent email
                imap.search(["ALL"], (err, results) => {
                  if (err) {
                    imap.end();
                    reject(err);
                    return;
                  }

                  if (results.length === 0) {
                    imap.end();
                    resolve({ message: "No emails found" });
                    return;
                  }

                  // Get the most recent email (last in the array)
                  const lastEmailUid = results[results.length - 1];

                  const fetch = imap.fetch(lastEmailUid, { bodies: "" });

                  fetch.on("message", (msg, seqno) => {
                    msg.on("body", (stream, info) => {
                      simpleParser(stream, (err, parsed) => {
                        if (err) {
                          reject(err);
                          return;
                        }

                        const emailData = {
                          subject: parsed.subject,
                          from: parsed.from.text,
                          to: parsed.to.text,
                          text: parsed.text,
                          html: parsed.html,
                          date: parsed.date,
                          attachments: parsed.attachments,
                        };

                        imap.end();
                        resolve(emailData);
                      });
                    });
                  });

                  fetch.once("error", (err) => {
                    imap.end();
                    reject(err);
                  });
                });
              });
            });

            imap.once("error", (err) => {
              reject(err);
            });

            imap.connect();
          });
        },

        // Task to send test email
        sendTestEmail: async (emailConfig) => {
          const nodemailer = require("nodemailer");

          const transporter = nodemailer.createTransporter({
            host: emailConfig.host,
            port: emailConfig.port,
            secure: emailConfig.secure,
            auth: {
              user: emailConfig.user,
              pass: emailConfig.password,
            },
          });

          const mailOptions = {
            from: emailConfig.from,
            to: emailConfig.to,
            subject: emailConfig.subject || "Test Email from Cypress",
            text:
              emailConfig.text ||
              "This is a test email sent from Cypress tests.",
            html:
              emailConfig.html ||
              "<p>This is a test email sent from Cypress tests.</p>",
          };

          try {
            const info = await transporter.sendMail(mailOptions);
            return { success: true, messageId: info.messageId };
          } catch (error) {
            return { success: false, error: error.message };
          }
        },
      });
    },
    specPattern: "cypress/e2e/**/*.cy.{js,jsx,ts,tsx}",
    supportFile: "cypress/support/e2e.js",
    viewportWidth: 1280,
    viewportHeight: 720,
    video: true,
    screenshotOnRunFailure: true,
    defaultCommandTimeout: 10000,
    requestTimeout: 10000,
    responseTimeout: 10000,
  },
});
