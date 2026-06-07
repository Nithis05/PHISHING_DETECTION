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
    sender: "Microsoft Support",
    email: "no-reply@microsoft-security-alert.com",
    subject: "URGENT: Verify your Office 365 Account immediately",
    preview: "We detected an unauthorized login attempt to your Office 365...",
    date: "10:42 AM",
    isUnread: 1,
    isPhishing: 1,
    content: "Dear User,\n\nWe detected a suspicious login attempt to your Office 365 account from an unrecognized IP address. To prevent unauthorized access and secure your emails, please verify your identity immediately.\n\nFailure to verify your account within 24 hours will result in temporary suspension.\n\nClick the link below to verify:",
    linkText: "Verify Office 365 Account",
    linkUrl: "http://support.m365-microsoft.com/page/cab136d8e0b44fd69ca7282432a94833/a3c830db69c7a4471885d1d2f44c22798",
    folder: "Inbox"
  },
  {
    sender: "Google Drive",
    email: "noreply-shares-drive@google-docs-sharing.com",
    subject: "Colleague shared 'Salary_Bonuses_2026.pdf' with you",
    preview: "A user has shared a document with you on Google Drive...",
    date: "09:15 AM",
    isUnread: 1,
    isPhishing: 1,
    content: "Hi there,\n\nSomeone has shared a secure document with you on Google Drive: 'Salary_Bonuses_2026.pdf'.\n\nTo view this document, you must authenticate through Google's secure portal by clicking the link below.",
    linkText: "Open Document in Drive",
    linkUrl: "https://share.google",
    folder: "Inbox"
  },
  {
    sender: "Instagram Security",
    email: "security@instagram-alert.com",
    subject: "Alert: Unusual Login Attempt Detected",
    preview: "We detected a login attempt from a device you don't usually use...",
    date: "Yesterday",
    isUnread: 1,
    isPhishing: 1,
    content: "Hi,\n\nWe noticed a login attempt to your Instagram account from Chrome on Linux (IP: 198.51.100.42). If this was not you, please secure your account immediately by logging in and confirming your password.",
    linkText: "Secure Your Account Now",
    linkUrl: "https://instagram-fe.vercel.app",
    folder: "Inbox"
  },
  {
    sender: "PayPal Support",
    email: "service@paypal-security-alert.com",
    subject: "Alert: Your PayPal Account Has Been Suspended",
    preview: "We detected unusual activity on your PayPal card...",
    date: "Yesterday",
    isUnread: 1,
    isPhishing: 1,
    content: "Dear Customer,\n\nWe detected unusual transactions on your account. For your safety, your account has been temporarily restricted. To restore full access, verify your billing details using the link below.",
    linkText: "Verify PayPal Account",
    linkUrl: "https://phishunt.io/feed.txt",
    folder: "Inbox"
  },
  {
    sender: "Spotify",
    email: "no-reply@spotify.com",
    subject: "Your receipt from Spotify Premium",
    preview: "Thanks for subscribing to Spotify Premium. Your receipt...",
    date: "08:30 AM",
    isUnread: 0,
    isPhishing: 0,
    content: "Hi there,\n\nThanks for subscribing to Spotify Premium! Your receipt is ready.\n\nOrder Total: $10.99\n\nYou can view your receipt details and manage your subscription on Spotify's official site.",
    linkText: "Manage Your Subscription",
    linkUrl: "https://www.spotify.com",
    folder: "Inbox"
  },
  {
    sender: "Netflix",
    email: "info@mailer.netflix.com",
    subject: "New Arrival: What to watch this weekend!",
    preview: "We added some new movies and TV shows you might love...",
    date: "Apr 07",
    isUnread: 0,
    isPhishing: 0,
    content: "Hi,\n\nLooking for something to watch? We've added new movies and series tailored for you. Start watching today on Netflix!",
    linkText: "Explore Netflix Titles",
    linkUrl: "https://www.netflix.com",
    folder: "Inbox"
  },
  {
    sender: "Amazon.com",
    email: "auto-confirm@amazon.com",
    subject: "Your Order has been shipped!",
    preview: "Good news! Your order of 'USB-C Cable' has been shipped...",
    date: "Apr 05",
    isUnread: 0,
    isPhishing: 0,
    content: "Hello,\n\nYour package is on its way. You can track your shipment and view estimated delivery details on Amazon.",
    linkText: "Track Your Package",
    linkUrl: "https://www.amazon.com",
    folder: "Inbox"
  },
  {
    sender: "Microsoft OneDrive",
    email: "no-reply@onedrive-secure-account.com",
    subject: "Your OneDrive storage status report",
    preview: "You are currently using 45% of your free storage space...",
    date: "Apr 04",
    isUnread: 0,
    isPhishing: 0,
    content: "Hello,\n\nThis is your monthly storage report. You have 5 GB of free OneDrive cloud storage, and you are using 2.25 GB. Visit OneDrive online to clean up space or upgrade.",
    linkText: "Manage Storage on OneDrive",
    linkUrl: "https://onedrive.live.com",
    folder: "Inbox"
  },
  {
    sender: "GitHub",
    email: "noreply@github.com",
    subject: "[GitHub] Password Reset Request",
    preview: "We received a request to reset your GitHub password...",
    date: "Apr 02",
    isUnread: 0,
    isPhishing: 0,
    content: "Hi there,\n\nWe received a request to reset your password for your GitHub account. If you did not make this request, you can ignore this email.",
    linkText: "Reset Password on GitHub",
    linkUrl: "https://github.com",
    folder: "Inbox"
  },
  {
    sender: "LinkedIn",
    email: "messages-noreply@linkedin.com",
    subject: "You have 3 new messages from connections",
    preview: "Don't miss out on what your professional network is saying...",
    date: "Mar 30",
    isUnread: 0,
    isPhishing: 0,
    content: "Hi,\n\nYou have 3 unread messages waiting for you in your LinkedIn Inbox. Click below to sign in and read them.",
    linkText: "Go to LinkedIn Messaging",
    linkUrl: "https://www.linkedin.com",
    folder: "Inbox"
  }
];


function initDb() {
  db.serialize(() => {
    // Drop existing table to ensure fresh seeding with the exact requested emails
    db.run("DROP TABLE IF EXISTS emails");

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

    // Create Users table
    db.run(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT UNIQUE,
        password TEXT
      )
    `);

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

    // Seed default user if not exists
    db.run(`
      INSERT OR IGNORE INTO users (email, password)
      VALUES ('user@securemail.com', 'password123')
    `);

    console.log("Database seeded successfully.");
  });
}

module.exports = db;
