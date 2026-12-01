/* ==========================================================================
   PIET Central Library — Chat Widget Module
   Simple librarian chat with canned auto-replies from LibraryData.chatReplies.
   ========================================================================== */

const Chat = (() => {

  let isOpen = false;

  /* ------------------------------------------------------------------
     Initialize the chat widget — inject it into the DOM
     ------------------------------------------------------------------ */
  function init() {
    /* Create the chat widget container */
    const widget = document.createElement('div');
    widget.className = 'chat-widget';
    widget.setAttribute('aria-label', 'Librarian Chat');
    widget.innerHTML = `
      <div class="chat-window" id="chat-window" role="region" aria-label="Chat with Librarian">
        <div class="chat-header">
          <h4>💬 Ask a Librarian</h4>
          <button class="modal-close" id="chat-close-btn" aria-label="Close chat">✕</button>
        </div>
        <div class="chat-messages" id="chat-messages" aria-live="polite">
          <div class="chat-msg bot">
            Hello! 👋 I'm the PIET Library assistant. Ask me about hours, borrowing, book requests, fines, Wi-Fi, printing, or databases!
          </div>
        </div>
        <div class="chat-input-row">
          <input type="text" id="chat-input" placeholder="Type a message..."
                 aria-label="Chat message input" autocomplete="off">
          <button id="chat-send-btn" aria-label="Send message">Send</button>
        </div>
      </div>
      <button class="chat-toggle" id="chat-toggle-btn" aria-label="Open librarian chat">
        💬
      </button>
    `;
    document.body.appendChild(widget);

    /* Bind events */
    document.getElementById('chat-toggle-btn').addEventListener('click', toggleChat);
    document.getElementById('chat-close-btn').addEventListener('click', toggleChat);
    document.getElementById('chat-send-btn').addEventListener('click', sendMessage);
    document.getElementById('chat-input').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') sendMessage();
    });
  }

  /* ------------------------------------------------------------------
     Toggle the chat window open/closed
     ------------------------------------------------------------------ */
  function toggleChat() {
    isOpen = !isOpen;
    const chatWindow = document.getElementById('chat-window');
    const toggleBtn = document.getElementById('chat-toggle-btn');

    if (chatWindow) chatWindow.classList.toggle('open', isOpen);
    if (toggleBtn) toggleBtn.textContent = isOpen ? '✕' : '💬';

    if (isOpen) {
      document.getElementById('chat-input')?.focus();
    }
  }

  /* ------------------------------------------------------------------
     Send a user message and get a canned reply
     ------------------------------------------------------------------ */
  function sendMessage() {
    const input = document.getElementById('chat-input');
    const text = input?.value.trim();
    if (!text) return;

    /* Add user message */
    addMessage(text, 'user');
    input.value = '';

    /* Find a canned reply based on keywords */
    const reply = getReply(text);

    /* Simulate typing delay */
    setTimeout(() => {
      addMessage(reply, 'bot');
    }, 500 + Math.random() * 500);
  }

  /* ------------------------------------------------------------------
     Add a message bubble to the chat window
     ------------------------------------------------------------------ */
  function addMessage(text, sender) {
    const container = document.getElementById('chat-messages');
    if (!container) return;

    const msg = document.createElement('div');
    msg.className = `chat-msg ${sender}`;
    msg.textContent = text;
    container.appendChild(msg);

    /* Scroll to bottom */
    container.scrollTop = container.scrollHeight;
  }

  /* ------------------------------------------------------------------
     Match user message to a canned reply using keyword detection
     ------------------------------------------------------------------ */
  function getReply(userText) {
    const lower = userText.toLowerCase();
    const replies = LibraryData.chatReplies;

    /* Check each keyword */
    const keywords = Object.keys(replies).filter(k => k !== 'default');
    for (const keyword of keywords) {
      if (lower.includes(keyword)) {
        return replies[keyword];
      }
    }

    /* Additional keyword mappings */
    if (lower.includes('open') || lower.includes('close') || lower.includes('time')) {
      return replies['hours'];
    }
    if (lower.includes('late') || lower.includes('overdue') || lower.includes('penalty')) {
      return replies['fine'];
    }
    if (lower.includes('study') || lower.includes('book a room') || lower.includes('reservation')) {
      return replies['room'];
    }
    if (lower.includes('ieee') || lower.includes('journal') || lower.includes('springer') || lower.includes('resource')) {
      return replies['database'];
    }
    if (lower.includes('thank')) {
      return 'You\'re welcome! Happy studying! 📖';
    }
    if (lower.includes('bye') || lower.includes('goodbye')) {
      return 'Goodbye! Visit us anytime. 👋';
    }

    return replies['default'];
  }

  /* Public API */
  return { init, toggleChat };
})();

window.Chat = Chat;
