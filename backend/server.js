const express = require('express');
const cors = require('cors');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Get all emails
app.get('/api/emails', (req, res) => {
  db.all("SELECT * FROM emails ORDER BY id DESC", [], (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    // Convert integer booleans back to true booleans, though JS treats truthy correctly
    const emails = rows.map(r => ({
      ...r,
      isUnread: Boolean(r.isUnread),
      isPhishing: Boolean(r.isPhishing)
    }));
    res.json(emails);
  });
});

// Update email folder (e.g. move to Spam, Trash, or Archive)
app.put('/api/emails/:id/folder', (req, res) => {
  const { folder } = req.body;
  const { id } = req.params;

  db.run(
    "UPDATE emails SET folder = ? WHERE id = ?",
    [folder, id],
    function(err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      res.json({ message: "Success", changes: this.changes });
    }
  );
});

// Mark email as read/unread
app.put('/api/emails/:id/read', (req, res) => {
  const { isUnread } = req.body;
  const { id } = req.params;

  db.run(
    "UPDATE emails SET isUnread = ? WHERE id = ?",
    [isUnread ? 1 : 0, id],
    function(err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      res.json({ message: "Success", changes: this.changes });
    }
  );
});

// Delete email permanently (or we can just send it to Trash via /folder)
app.delete('/api/emails/:id', (req, res) => {
  const { id } = req.params;
  db.run("DELETE FROM emails WHERE id = ?", id, function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({ message: "Success", changes: this.changes });
  });
});

// Send new email (Compose)
app.post('/api/emails', (req, res) => {
  const { to, subject, content } = req.body;
  
  // Create a record in Sent folder
  const stmt = db.prepare(`
    INSERT INTO emails (sender, email, subject, preview, date, isUnread, isPhishing, content, linkText, linkUrl, folder)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const preview = content.length > 50 ? content.substring(0, 50) + "..." : content;
  const date = new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});

  stmt.run(
    "Me",
    to,
    subject || "(No Subject)",
    preview,
    date,
    0, // not unread to me since I sent it
    0, // not phishing
    content,
    null,
    null,
    "Sent",
    function(err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      res.json({ id: this.lastID, message: "Email Sent Successfully" });
    }
  );
  stmt.finalize();
});

app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
});
