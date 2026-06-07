import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import '../compose.css';
import { 
  Inbox as InboxIcon, 
  Send, 
  Archive, 
  Trash2, 
  AlertTriangle,
  Search,
  Menu,
  MoreVertical,
  X
} from 'lucide-react';

export default function Inbox() {
  const [emails, setEmails] = useState([]);
  const [selectedFolder, setSelectedFolder] = useState('Inbox');
  const [selectedEmail, setSelectedEmail] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Compose state
  const [isComposing, setIsComposing] = useState(false);
  const [composeTo, setComposeTo] = useState('');
  const [composeSubject, setComposeSubject] = useState('');
  const [composeBody, setComposeBody] = useState('');

  const [currentUser, setCurrentUser] = useState(null);
  const navigate = useNavigate();

  const fetchEmails = async () => {
    try {
      const res = await fetch('http://localhost:3001/api/emails');
      if (res.ok) {
        const data = await res.json();
        setEmails(data);
      }
    } catch (err) {
      console.error("Failed to fetch emails", err);
    }
  };

  useEffect(() => {
    const userStr = localStorage.getItem('user');
    if (!userStr) {
      navigate('/login');
    } else {
      try {
        setCurrentUser(JSON.parse(userStr));
      } catch (e) {
        navigate('/login');
      }
      fetchEmails();
    }
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('user');
    navigate('/login');
  };

  const getFolderCounts = () => {
    const counts = { Inbox: 0, Sent: 0, Archive: 0, Spam: 0, Trash: 0 };
    emails.forEach(email => {
      if (counts[email.folder] !== undefined) {
        counts[email.folder]++;
      }
    });
    return counts;
  };

  const counts = getFolderCounts();

  const folders = [
    { name: 'Inbox', icon: <InboxIcon size={20} />, count: counts.Inbox },
    { name: 'Sent', icon: <Send size={20} />, count: counts.Sent },
    { name: 'Archive', icon: <Archive size={20} />, count: counts.Archive },
    { name: 'Spam', icon: <AlertTriangle size={20} />, count: counts.Spam },
    { name: 'Trash', icon: <Trash2 size={20} />, count: counts.Trash },
  ];

  const filteredEmails = emails.filter(email => 
    email.folder === selectedFolder &&
    (email.subject.toLowerCase().includes(searchQuery.toLowerCase()) || 
     email.sender.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const moveFolder = async (id, folderName) => {
    try {
      await fetch(`http://localhost:3001/api/emails/${id}/folder`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ folder: folderName })
      });
      // Updating UI
      setSelectedEmail(null);
      fetchEmails();
    } catch (err) {
      console.error("Error moving email", err);
    }
  };

  const handleSendEmail = async (e) => {
    e.preventDefault();
    if (!composeTo) return;

    try {
      await fetch('http://localhost:3001/api/emails', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: composeTo,
          subject: composeSubject,
          content: composeBody
        })
      });
      setIsComposing(false);
      setComposeTo('');
      setComposeSubject('');
      setComposeBody('');
      fetchEmails();
    } catch (err) {
      console.error("Error sending email", err);
    }
  };

  return (
    <div className="inbox-layout">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-header">
          <Menu className="menu-icon" size={24} />
          <span className="logo-text">SecureMail</span>
        </div>
        
        <button className="compose-btn" onClick={() => setIsComposing(true)}>
          Compose
        </button>

        <nav className="folder-list">
          {folders.map(folder => (
            <div 
              key={folder.name}
              className={`folder-item ${selectedFolder === folder.name ? 'active' : ''}`}
              onClick={() => {
                setSelectedFolder(folder.name);
                setSelectedEmail(null);
              }}
            >
              {folder.icon}
              <span className="folder-name">{folder.name}</span>
              {folder.count > 0 && <span className="folder-count">{folder.count}</span>}
            </div>
          ))}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        <header className="main-header">
          <div className="search-bar">
            <Search size={20} className="search-icon" />
            <input 
              type="text" 
              placeholder="Search in mail..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="header-actions" style={{ display: 'flex', alignItems: 'center' }}>
            {currentUser && (
              <span className="user-display" style={{ marginRight: '16px', fontSize: '14px', color: 'var(--text-secondary)', fontWeight: '500' }}>
                {currentUser.email}
              </span>
            )}
            <button 
              className="logout-btn" 
              onClick={handleLogout}
              style={{
                background: 'rgba(239, 68, 68, 0.15)',
                color: '#ef4444',
                border: '1px solid rgba(239, 68, 68, 0.3)',
                borderRadius: '8px',
                padding: '8px 16px',
                fontSize: '14px',
                fontWeight: '600',
                cursor: 'pointer',
                transition: 'all 0.2s',
                marginRight: '16px',
                fontFamily: 'inherit'
              }}
              onMouseEnter={(e) => {
                e.target.style.background = '#ef4444';
                e.target.style.color = 'white';
              }}
              onMouseLeave={(e) => {
                e.target.style.background = 'rgba(239, 68, 68, 0.15)';
                e.target.style.color = '#ef4444';
              }}
            >
              Logout
            </button>
            <div className="avatar">
              {currentUser ? currentUser.email.charAt(0).toUpperCase() : 'U'}
            </div>
          </div>
        </header>

        <div className="content-area">
          {/* Email List */}
          <div className={`email-list ${selectedEmail ? 'hide-on-mobile' : ''}`}>
            {filteredEmails.length === 0 ? (
              <div style={{padding: '30px', textAlign: 'center', color: '#94a3b8'}}>No emails found.</div>
            ) : filteredEmails.map(email => (
              <div 
                key={email.id} 
                className={`email-item ${email.isUnread ? 'unread' : ''} ${selectedEmail?.id === email.id ? 'selected' : ''}`}
                onClick={() => setSelectedEmail(email)}
              >
                <div className="email-item-header">
                  <span className="email-sender">{email.sender}</span>
                  <span className="email-date">{email.date}</span>
                </div>
                <h4 className="email-subject">{email.subject || '(No Subject)'}</h4>
                <p className="email-preview">{email.preview}</p>
              </div>
            ))}
          </div>

          {/* Email Viewer */}
          {selectedEmail ? (
            <div className="email-viewer">
              <div className="viewer-header">
                <div className="viewer-actions">
                  {selectedFolder !== 'Archive' && (
                    <Archive size={20} className="action-icon" onClick={() => moveFolder(selectedEmail.id, 'Archive')} title="Move to Archive" />
                  )}
                  {selectedFolder !== 'Trash' && (
                    <Trash2 size={20} className="action-icon" onClick={() => moveFolder(selectedEmail.id, 'Trash')} title="Move to Trash" />
                  )}
                  {selectedFolder !== 'Spam' && (
                    <AlertTriangle size={20} className="action-icon" onClick={() => moveFolder(selectedEmail.id, 'Spam')} title="Report Spam" />
                  )}
                  <MoreVertical size={20} className="action-icon" />
                </div>
              </div>
              <div className="viewer-content">
                <h2 className="viewer-subject">{selectedEmail.subject || '(No Subject)'}</h2>
                <div className="viewer-sender-info">
                  <div className="sender-avatar">{selectedEmail.sender.charAt(0)}</div>
                  <div className="sender-details">
                    <span className="sender-name">{selectedEmail.sender}</span>
                    <span className="sender-email">&lt;{selectedEmail.email}&gt;</span>
                  </div>
                  <div className="email-date-full">{selectedEmail.date}</div>
                </div>
                
                <div className="viewer-body">
                  {selectedEmail.content ? selectedEmail.content.split('\n').map((line, i) => (
                    <p key={i}>{line}</p>
                  )) : null}
                  
                  {selectedEmail.linkUrl && (
                    <div className="email-link-container">
                      <a 
                        href={selectedEmail.linkUrl} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="email-action-link"
                      >
                        {selectedEmail.linkText || 'Click Here'}
                      </a>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="no-email-selected">
              <InboxIcon size={64} className="empty-icon" />
              <h3>Select an item to read</h3>
              <p>Nothing is selected</p>
            </div>
          )}
        </div>
      </main>

      {/* Compose Modal */}
      {isComposing && (
        <div className="compose-modal-overlay">
          <div className="compose-modal">
            <div className="compose-header">
              <h3>New Message</h3>
              <button className="close-btn" onClick={() => setIsComposing(false)}>
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSendEmail} className="compose-body">
              <div className="compose-input-group">
                <span>To:</span>
                <input 
                  type="email" 
                  autoFocus 
                  required
                  value={composeTo}
                  onChange={e => setComposeTo(e.target.value)}
                />
              </div>
              <div className="compose-input-group">
                <span>Subject:</span>
                <input 
                  type="text"
                  value={composeSubject}
                  onChange={e => setComposeSubject(e.target.value)}
                />
              </div>
              <textarea 
                className="compose-textarea" 
                placeholder="Write your email here..."
                required
                value={composeBody}
                onChange={e => setComposeBody(e.target.value)}
              ></textarea>
              <div className="compose-footer">
                <button type="submit" className="send-btn">
                  Send <Send size={16} />
                </button>
                <button type="button" className="action-icon close-btn" onClick={() => setIsComposing(false)}>
                  <Trash2 size={20} />
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
