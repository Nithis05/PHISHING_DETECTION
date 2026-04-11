const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'mail.db');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error opening database:', err.message);
  } else {
    console.log('Connected to the SQLite database.');
    initDb();
  }
});

const initialEmails = [
  {
    sender: "Apple Support",
    email: "no-reply@apple.support.com",
    subject: "Action Required: Your Apple ID has been locked",
    preview: "Your Apple ID was recently used to sign in to a new browser...",
    date: "10:42 AM",
    isUnread: 1,
    isPhishing: 1,
    content: "Dear Customer,\n\nYour Apple ID was recently used to sign in to a new web browser. For your security, we have temporarily locked your account.\n\nTo unlock your account and verify your identity, please click the link below:\n\nThank you,\nApple Support",
    linkText: "Verify Your Apple ID Now",
    linkUrl: "http://support.m365-microsoft.com/i/a3c830db69c7a4471885d1d2f44c22798",
    folder: "Inbox"
  },
  {
    sender: "GitHub",
    email: "noreply@github.com",
    subject: "[GitHub] Password reset request",
    preview: "We heard that you lost your GitHub password. Sorry about that!",
    date: "09:15 AM",
    isUnread: 1,
    isPhishing: 0,
    content: "We heard that you lost your GitHub password. Sorry about that!\n\nBut don't worry! You can use the following button to reset your password:\n\nIf you don't use this link within 3 hours, it will expire.",
    linkText: "Reset your password",
    linkUrl: "https://github.com/password_reset/123456",
    folder: "Inbox"
  },
  {
    sender: "PayPal Security",
    email: "service@intl.paypal.com",
    subject: "Alert: Unusual Activity Detected on Your Account",
    preview: "We have noticed some unusual activity on your PayPal account...",
    date: "Yesterday",
    isUnread: 0,
    isPhishing: 1,
    content: "Hello,\n\nWe have noticed some unusual activity on your PayPal account. We are concerned about potential unauthorized access.\n\nPlease log in to your account securely via the link below to review your recent transactions and update your security settings.\n\nSincerely,\nPayPal Security Team",
    linkText: "Log in to review activity",
    linkUrl: "http://register-facebook.blogspot.com/",
    folder: "Inbox"
  },
  {
    sender: "Spotify",
    email: "no-reply@spotify.com",
    subject: "Your receipt from Spotify",
    preview: "Thanks for subscribing to Spotify Premium. Your receipt...",
    date: "Yesterday",
    isUnread: 0,
    isPhishing: 0,
    content: "Hi there,\n\nThanks for subscribing to Spotify Premium! Your receipt is ready.\n\nOrder Total: $9.99\n\nYou can view your receipt details by visiting your account page.\n\nEnjoy the music!",
    linkText: "View Receipt",
    linkUrl: "https://www.spotify.com/us/account/receipt/",
    folder: "Inbox"
  },
  {
    sender: "HR Department",
    email: "hr-updates@company-internal.com",
    subject: "URGENT: Updated Employee Handbook Acknowledgment",
    preview: "Please review and acknowledge the updated employee handbook...",
    date: "Apr 08",
    isUnread: 0,
    isPhishing: 1,
    content: "Team,\n\nWe have recently updated the Employee Handbook. All employees are required to review the new policies immediately.\n\nPlease log in to the employee portal using the link below to acknowledge that you have read the updated handbook.\n\nFailure to complete this within 24 hours may result in suspension of system access.\n\nBest regards,\nHR Department",
    linkText: "Acknowledge Employee Handbook",
    linkUrl: "http://support.m365-microsoft.com/Admin/Home/Index",
    folder: "Inbox"
  },
  {
    sender: "Google Calendar",
    email: "calendar-notification@google.com",
    subject: "Invitation: Weekly Sync @ Tue Apr 15 10am",
    preview: "You have been invited to the Weekly Sync event...",
    date: "Apr 07",
    isUnread: 0,
    isPhishing: 0,
    content: "You have been invited to the Weekly Sync event.\n\nDate: Tue Apr 15, 2026\nTime: 10:00 AM - 11:00 AM\n\nPlease confirm your attendance by clicking the link below.",
    linkText: "View Event & RSVP",
    linkUrl: "https://calendar.google.com/calendar/event?eid=12345",
    folder: "Inbox"
  },
  {
    sender: "Netflix",
    email: "info@mailer.netflix.com",
    subject: "Update your payment information to avoid service suspension",
    preview: "Your most recent payment was declined. Please update...",
    date: "Apr 05",
    isUnread: 0,
    isPhishing: 0,
    content: "Hi,\n\nWe are having trouble authorizing the payment for your next billing cycle. To avoid losing access to your favorite shows and movies, please update your payment method.\n\nClick the link below to securely update your billing information.\n\nThe Netflix Team",
    linkText: "Update Payment Method",
    linkUrl: "https://www.netflix.com/youraccount",
    folder: "Inbox"
  },
  {
    sender: "LinkedIn",
    email: "messages-noreply@linkedin.com",
    subject: "You have 3 new messages from recruiters",
    preview: "Recruiters are looking at your profile. View your messages...",
    date: "Apr 04",
    isUnread: 0,
    isPhishing: 0,
    content: "Hi there,\n\nYou have 3 new messages from recruiters in your area. They are actively hiring for positions that match your skills.\n\nView and respond to your messages by logging into LinkedIn.",
    linkText: "View Messages",
    linkUrl: "https://www.linkedin.com/messaging/",
    folder: "Inbox"
  },
  {
    sender: "Amazon.com",
    email: "auto-confirm@amazon.com",
    subject: "Your Amazon.com order of 'Apple AirPods Pro...'",
    preview: "Thank you for shopping with us. Your order has been placed...",
    date: "Apr 02",
    isUnread: 0,
    isPhishing: 0,
    content: "Hello,\n\nThank you for shopping with us. We'll send a confirmation once your item has shipped.\n\nOrder Details:\n1x Apple AirPods Pro (2nd Generation)\nTotal: $249.00\n\nYou can review your order details and track the status via the link below.",
    linkText: "View Order Details",
    linkUrl: "https://www.amazon.com/gp/css/order-history",
    folder: "Inbox"
  },
  {
    sender: "Microsoft OneDrive",
    email: "no-reply@onedrive-secure.com",
    subject: "Someone shared 'Q3 Financial Report.xlsx' with you",
    preview: "You have received a new secure document via OneDrive...",
    date: "Mar 30",
    isUnread: 0,
    isPhishing: 1,
    content: "Hello,\n\nA colleague has shared a secure document with you via Microsoft OneDrive: 'Q3 Financial Report.xlsx'.\n\nTo view this document, you must authenticate through our secure portal. Click the link below to access the file.",
    linkText: "View Secure Document",
    linkUrl: "https://phishunt.io/feed.txt",
    folder: "Inbox"
  }
];

function initDb() {
  db.serialize(() => {
    // Create Emails table
    db.run(`
      CREATE TABLE IF NOT EXISTS emails (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        sender TEXT,
        email TEXT,
        subject TEXT,
        preview TEXT,
        date TEXT,
        isUnread INTEGER,
        isPhishing INTEGER,
        content TEXT,
        linkText TEXT,
        linkUrl TEXT,
        folder TEXT
      )
    `);

    // Check if table is empty, if so, seed it
    db.get("SELECT COUNT(*) as count FROM emails", (err, row) => {
      if (err) {
        console.error(err.message);
      } else if (row.count === 0) {
        console.log("Seeding database...");
        const stmt = db.prepare(`
          INSERT INTO emails (sender, email, subject, preview, date, isUnread, isPhishing, content, linkText, linkUrl, folder)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `);

        initialEmails.forEach(mail => {
          stmt.run(
            mail.sender,
            mail.email,
            mail.subject,
            mail.preview,
            mail.date,
            mail.isUnread,
            mail.isPhishing,
            mail.content,
            mail.linkText,
            mail.linkUrl,
            mail.folder
          );
        });
        stmt.finalize();
        console.log("Database seeded successfully.");
      }
    });
  });
}

module.exports = db;
