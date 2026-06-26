// // import { useState, useEffect, useRef } from "react";
// // import { messageApi } from "../lib/api";

// // function timeAgo(d) {
// //   const s = Math.floor((Date.now() - new Date(d)) / 1000);
// //   if (s < 60) return "just now";
// //   if (s < 3600) return `${Math.floor(s / 60)}m ago`;
// //   if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
// //   return new Date(d).toLocaleDateString();
// // }

// // function Avatar({ role, name }) {
// //   const isSupport = role === "support";
// //   return (
// //     <div
// //       style={{
// //         width: 28,
// //         height: 28,
// //         borderRadius: "50%",
// //         flexShrink: 0,
// //         display: "flex",
// //         alignItems: "center",
// //         justifyContent: "center",
// //         fontSize: 11,
// //         fontWeight: 600,
// //         background: isSupport ? "var(--accent-dim)" : "rgba(255,255,255,0.06)",
// //         color: isSupport ? "#818cf8" : "var(--text-2)",
// //         border: `1px solid ${isSupport ? "var(--accent-border)" : "var(--border)"}`,
// //       }}
// //     >
// //       {isSupport ? "S" : (name?.[0] || "U").toUpperCase()}
// //     </div>
// //   );
// // }

// // export default function ChatPanel({ ticket, user, socket }) {
// //   const [messages, setMessages] = useState([]);
// //   const [text, setText] = useState("");
// //   const [sending, setSending] = useState(false);
// //   const bottomRef = useRef(null);
// //   const inputRef = useRef(null);

// //   useEffect(() => {
// //     messageApi
// //       .getTicketMessages(ticket._id)
// //       .then((res) => {
// //         if (res.data && Array.isArray(res.data)) {
// //           setMessages(res.data);
// //         } else {
// //           setMessages([]);
// //         }
// //       })
// //       .catch((err) => {
// //         console.log(`error while fetching messages`, err);
// //       });
// //     bottomRef.current?.scrollIntoView({ behavior: "smooth" });
// //   }, []);

// //   function send() {
// //     if (!text.trim() || sending || !socket) return;
// //     setSending(true);
// //     socket.emit(
// //       "message:send",
// //       { ticketId: ticket._id, content: text.trim() },
// //       () => {
// //         setSending(false);
// //       },
// //     );
// //     setText("");
// //     inputRef.current?.focus();
// //   }

// //   function onKey(e) {
// //     if (e.key === "Enter" && !e.shiftKey) {
// //       e.preventDefault();
// //       send();
// //     }
// //   }

// //   const canAct = user.role === "support";
// //   const isOpen = ticket.status !== "resolved" && ticket.status !== "closed";

// //   return (
// //     <div style={s.panel}>
// //       <div style={s.header}>
// //         <div style={{ flex: 1, minWidth: 0 }}>
// //           <h2 style={s.title}>{ticket.title}</h2>
// //           <p style={s.desc}>{ticket.description}</p>
// //         </div>
// //         <div style={s.headerActions}>
// //           {canAct && ticket.status === "created" && (
// //             <ActionBtn
// //               color="var(--amber)"
// //               dimColor="var(--amber-dim)"
// //               borderColor="rgba(245,158,11,0.3)"
// //               onClick={() =>
// //                 socket?.emit("ticket:pick", { ticketId: ticket._id })
// //               }
// //             >
// //               Pick ticket
// //             </ActionBtn>
// //           )}
// //           {canAct &&
// //             (ticket.status === "assigned" ||
// //               ticket.status === "inprogress") && (
// //               <ActionBtn
// //                 color="var(--green)"
// //                 dimColor="var(--green-dim)"
// //                 borderColor="rgba(34,197,94,0.3)"
// //                 onClick={() =>
// //                   socket?.emit("ticket:resolve", { ticketId: ticket._id })
// //                 }
// //               >
// //                 Resolve
// //               </ActionBtn>
// //             )}
// //           {!canAct &&
// //             ticket.status !== "closed" &&
// //             ticket.status !== "created" && (
// //               <ActionBtn
// //                 color="var(--red)"
// //                 dimColor="var(--red-dim)"
// //                 borderColor="rgba(239,68,68,0.25)"
// //                 onClick={() =>
// //                   socket?.emit("ticket:close", { ticketId: ticket._id })
// //                 }
// //               >
// //                 Close ticket
// //               </ActionBtn>
// //             )}
// //         </div>
// //       </div>

// //       <div style={s.messages}>
// //         {messages.length === 0 && (
// //           <div style={s.empty}>
// //             <p>No messages yet — start the conversation</p>
// //           </div>
// //         )}
// //         {messages.map((m, i) => {
// //           const isMe = m.sender?.id === user.id || m.sender?._id === user.id;
// //           const senderRole = m.sender?.role;
// //           return (
// //             <div
// //               key={m._id || i}
// //               style={{
// //                 ...s.msgRow,
// //                 justifyContent: isMe ? "flex-end" : "flex-start",
// //               }}
// //             >
// //               {!isMe && <Avatar role={senderRole} />}
// //               <div
// //                 style={{
// //                   maxWidth: "68%",
// //                   display: "flex",
// //                   flexDirection: "column",
// //                   gap: 3,
// //                   alignItems: isMe ? "flex-end" : "flex-start",
// //                 }}
// //               >
// //                 <div
// //                   style={{ ...s.bubble, ...(isMe ? s.bubbleMe : s.bubbleThem) }}
// //                 >
// //                   {m.content}
// //                 </div>
// //                 <span style={s.meta}>
// //                   {timeAgo(m.sentAt || m.createdAt || Date.now())}
// //                 </span>
// //               </div>
// //               {isMe && <Avatar role={user.role} name={user.email} />}
// //             </div>
// //           );
// //         })}
// //         <div ref={bottomRef} />
// //       </div>

// //       <div
// //         style={{
// //           ...s.inputBar,
// //           opacity: isOpen ? 1 : 0.5,
// //           pointerEvents: isOpen ? "auto" : "none",
// //         }}
// //       >
// //         <textarea
// //           ref={inputRef}
// //           style={s.textarea}
// //           value={text}
// //           onChange={(e) => setText(e.target.value)}
// //           onKeyDown={onKey}
// //           placeholder={
// //             isOpen ? "Type a message… (Enter to send)" : "This ticket is closed"
// //           }
// //           rows={1}
// //           disabled={!isOpen}
// //           onFocus={(e) => (e.target.style.borderColor = "var(--accent-border)")}
// //           onBlur={(e) => (e.target.style.borderColor = "var(--border-mid)")}
// //         />
// //         <button
// //           style={{ ...s.sendBtn, opacity: text.trim() ? 1 : 0.4 }}
// //           onClick={send}
// //           disabled={!text.trim() || sending}
// //         >
// //           <svg
// //             width="16"
// //             height="16"
// //             viewBox="0 0 24 24"
// //             fill="none"
// //             stroke="currentColor"
// //             strokeWidth="2.5"
// //             strokeLinecap="round"
// //             strokeLinejoin="round"
// //           >
// //             <line x1="22" y1="2" x2="11" y2="13" />
// //             <polygon points="22 2 15 22 11 13 2 9 22 2" />
// //           </svg>
// //         </button>
// //       </div>
// //     </div>
// //   );
// // }

// // function ActionBtn({ children, onClick, color, dimColor, borderColor }) {
// //   return (
// //     <button
// //       onClick={onClick}
// //       style={{
// //         background: dimColor,
// //         border: `1px solid ${borderColor}`,
// //         borderRadius: "var(--radius)",
// //         padding: "6px 14px",
// //         color,
// //         fontSize: 12,
// //         fontWeight: 600,
// //         cursor: "pointer",
// //         fontFamily: "inherit",
// //         transition: "opacity 0.15s",
// //         letterSpacing: "0.2px",
// //       }}
// //     >
// //       {children}
// //     </button>
// //   );
// // }

// // const s = {
// //   panel: {
// //     flex: 1,
// //     display: "flex",
// //     flexDirection: "column",
// //     overflow: "hidden",
// //     minWidth: 0,
// //   },
// //   header: {
// //     padding: "16px 24px",
// //     borderBottom: "1px solid var(--border)",
// //     display: "flex",
// //     alignItems: "flex-start",
// //     gap: 16,
// //     background: "var(--bg-2)",
// //   },
// //   title: {
// //     fontSize: 15,
// //     fontWeight: 600,
// //     letterSpacing: "-0.3px",
// //     marginBottom: 3,
// //   },
// //   desc: { fontSize: 12, color: "var(--text-2)", lineHeight: 1.5 },
// //   headerActions: { display: "flex", gap: 8, flexShrink: 0 },
// //   messages: {
// //     flex: 1,
// //     overflowY: "auto",
// //     padding: "24px 20px",
// //     display: "flex",
// //     flexDirection: "column",
// //     gap: 16,
// //   },
// //   empty: {
// //     flex: 1,
// //     display: "flex",
// //     alignItems: "center",
// //     justifyContent: "center",
// //     color: "var(--text-3)",
// //     fontSize: 13,
// //   },
// //   msgRow: { display: "flex", gap: 10, alignItems: "flex-end" },
// //   bubble: {
// //     padding: "10px 14px",
// //     borderRadius: 12,
// //     fontSize: 14,
// //     lineHeight: 1.6,
// //     wordBreak: "break-word",
// //   },
// //   bubbleMe: {
// //     background: "var(--accent)",
// //     color: "#fff",
// //     borderBottomRightRadius: 4,
// //   },
// //   bubbleThem: {
// //     background: "var(--bg-3)",
// //     color: "var(--text)",
// //     border: "1px solid var(--border-mid)",
// //     borderBottomLeftRadius: 4,
// //   },
// //   meta: { fontSize: 11, color: "var(--text-3)" },
// //   inputBar: {
// //     padding: "12px 16px",
// //     borderTop: "1px solid var(--border)",
// //     display: "flex",
// //     gap: 10,
// //     alignItems: "flex-end",
// //     background: "var(--bg-2)",
// //   },
// //   textarea: {
// //     flex: 1,
// //     background: "var(--bg-3)",
// //     border: "1px solid var(--border-mid)",
// //     borderRadius: "var(--radius)",
// //     padding: "10px 14px",
// //     color: "var(--text)",
// //     outline: "none",
// //     resize: "none",
// //     lineHeight: 1.5,
// //     fontFamily: "inherit",
// //     fontSize: 14,
// //     transition: "border-color 0.15s",
// //     maxHeight: 120,
// //     overflowY: "auto",
// //   },
// //   sendBtn: {
// //     width: 40,
// //     height: 40,
// //     borderRadius: "var(--radius)",
// //     background: "var(--accent)",
// //     border: "none",
// //     color: "#fff",
// //     display: "flex",
// //     alignItems: "center",
// //     justifyContent: "center",
// //     cursor: "pointer",
// //     flexShrink: 0,
// //     transition: "opacity 0.15s",
// //   },
// // };
// // ChatPanel.jsx
// import { useState, useEffect, useRef } from "react";
// import { messageApi } from "../lib/api";
// import { useSocket } from "../context/SocketContext";

// function timeAgo(d) {
//   const s = Math.floor((Date.now() - new Date(d)) / 1000);
//   if (s < 60) return "just now";
//   if (s < 3600) return `${Math.floor(s / 60)}m ago`;
//   if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
//   return new Date(d).toLocaleDateString();
// }

// function Avatar({ role, name }) {
//   const isSupport = role === "support";
//   return (
//     <div
//       style={{
//         width: 28,
//         height: 28,
//         borderRadius: "50%",
//         flexShrink: 0,
//         display: "flex",
//         alignItems: "center",
//         justifyContent: "center",
//         fontSize: 11,
//         fontWeight: 600,
//         background: isSupport ? "var(--accent-dim)" : "rgba(255,255,255,0.06)",
//         color: isSupport ? "#818cf8" : "var(--text-2)",
//         border: `1px solid ${isSupport ? "var(--accent-border)" : "var(--border)"}`,
//       }}
//     >
//       {isSupport ? "S" : (name?.[0] || "U").toUpperCase()}
//     </div>
//   );
// }

// export default function ChatPanel({ ticket, user }) {
//   // Get context functions and messages
//   const {
//     messages,
//     addMessages,
//     sendMessage,
//     pickTicket,
//     resolveTicket,
//     closeTicket,
//   } = useSocket();

//   const [text, setText] = useState("");
//   const [sending, setSending] = useState(false);
//   const bottomRef = useRef(null);
//   const inputRef = useRef(null);

//   // Get messages for this ticket from context
//   const ticketMessages = messages[ticket._id] || [];

//   // Fetch initial messages when ticket changes
//   useEffect(() => {
//     messageApi
//       .getTicketMessages(ticket._id)
//       .then((res) => {
//         if (res.data && Array.isArray(res.data)) {
//           addMessages(ticket._id, res.data);
//         } else {
//           addMessages(ticket._id, []);
//         }
//       })
//       .catch((err) => {
//         console.log(`Error fetching messages`, err);
//         addMessages(ticket._id, []);
//       });
//     bottomRef.current?.scrollIntoView({ behavior: "smooth" });
//   }, [ticket._id]); // <-- dependency array added!

//   function send() {
//     if (!text.trim() || sending) return;
//     setSending(true);
//     sendMessage(ticket._id, text.trim());
//     setText("");
//     setSending(false);
//     inputRef.current?.focus();
//   }

//   function onKey(e) {
//     if (e.key === "Enter" && !e.shiftKey) {
//       e.preventDefault();
//       send();
//     }
//   }

//   const canAct = user.role === "support";
//   const isOpen = ticket.status !== "resolved" && ticket.status !== "closed";

//   return (
//     <div style={s.panel}>
//       {/* Header – same as before but using context functions */}
//       <div style={s.header}>
//         <div style={{ flex: 1, minWidth: 0 }}>
//           <h2 style={s.title}>{ticket.title}</h2>
//           <p style={s.desc}>{ticket.description}</p>
//         </div>
//         <div style={s.headerActions}>
//           {canAct && ticket.status === "created" && (
//             <ActionBtn
//               color="var(--amber)"
//               dimColor="var(--amber-dim)"
//               borderColor="rgba(245,158,11,0.3)"
//               onClick={() => pickTicket(ticket._id)}
//             >
//               Pick ticket
//             </ActionBtn>
//           )}
//           {canAct &&
//             (ticket.status === "assigned" ||
//               ticket.status === "inprogress") && (
//               <ActionBtn
//                 color="var(--green)"
//                 dimColor="var(--green-dim)"
//                 borderColor="rgba(34,197,94,0.3)"
//                 onClick={() => resolveTicket(ticket._id)}
//               >
//                 Resolve
//               </ActionBtn>
//             )}
//           {!canAct &&
//             ticket.status !== "closed" &&
//             ticket.status !== "created" && (
//               <ActionBtn
//                 color="var(--red)"
//                 dimColor="var(--red-dim)"
//                 borderColor="rgba(239,68,68,0.25)"
//                 onClick={() => closeTicket(ticket._id)}
//               >
//                 Close ticket
//               </ActionBtn>
//             )}
//         </div>
//       </div>

//       {/* Messages */}
//       <div style={s.messages}>
//         {ticketMessages.length === 0 && (
//           <div style={s.empty}>
//             <p>No messages yet — start the conversation</p>
//           </div>
//         )}
//         {ticketMessages.map((m, i) => {
//           const isMe = m.sender?.id === user.id || m.sender?._id === user.id;
//           const senderRole = m.sender?.role;
//           return (
//             <div
//               key={m._id || i}
//               style={{
//                 ...s.msgRow,
//                 justifyContent: isMe ? "flex-end" : "flex-start",
//               }}
//             >
//               {!isMe && <Avatar role={senderRole} />}
//               <div
//                 style={{
//                   maxWidth: "68%",
//                   display: "flex",
//                   flexDirection: "column",
//                   gap: 3,
//                   alignItems: isMe ? "flex-end" : "flex-start",
//                 }}
//               >
//                 <div
//                   style={{ ...s.bubble, ...(isMe ? s.bubbleMe : s.bubbleThem) }}
//                 >
//                   {m.content}
//                 </div>
//                 <span style={s.meta}>
//                   {timeAgo(m.sentAt || m.createdAt || Date.now())}
//                 </span>
//               </div>
//               {isMe && <Avatar role={user.role} name={user.email} />}
//             </div>
//           );
//         })}
//         <div ref={bottomRef} />
//       </div>

//       {/* Input Bar – unchanged */}
//       <div
//         style={{
//           ...s.inputBar,
//           opacity: isOpen ? 1 : 0.5,
//           pointerEvents: isOpen ? "auto" : "none",
//         }}
//       >
//         <textarea
//           ref={inputRef}
//           style={s.textarea}
//           value={text}
//           onChange={(e) => setText(e.target.value)}
//           onKeyDown={onKey}
//           placeholder={
//             isOpen ? "Type a message… (Enter to send)" : "This ticket is closed"
//           }
//           rows={1}
//           disabled={!isOpen}
//           onFocus={(e) => (e.target.style.borderColor = "var(--accent-border)")}
//           onBlur={(e) => (e.target.style.borderColor = "var(--border-mid)")}
//         />
//         <button
//           style={{ ...s.sendBtn, opacity: text.trim() ? 1 : 0.4 }}
//           onClick={send}
//           disabled={!text.trim() || sending}
//         >
//           <svg
//             width="16"
//             height="16"
//             viewBox="0 0 24 24"
//             fill="none"
//             stroke="currentColor"
//             strokeWidth="2.5"
//             strokeLinecap="round"
//             strokeLinejoin="round"
//           >
//             <line x1="22" y1="2" x2="11" y2="13" />
//             <polygon points="22 2 15 22 11 13 2 9 22 2" />
//           </svg>
//         </button>
//       </div>
//     </div>
//   );
// }

// // (ActionBtn and styles remain exactly the same – just keep them as they were)
// ChatPanel.jsx
import { useState, useEffect, useRef } from "react";
import { messageApi } from "../lib/api";
import { useSocket } from "../context/SocketContext";

function timeAgo(d) {
  const s = Math.floor((Date.now() - new Date(d)) / 1000);
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return new Date(d).toLocaleDateString();
}

function Avatar({ role, name }) {
  const isSupport = role === "support";
  return (
    <div
      style={{
        width: 28,
        height: 28,
        borderRadius: "50%",
        flexShrink: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: 11,
        fontWeight: 600,
        background: isSupport ? "var(--accent-dim)" : "rgba(255,255,255,0.06)",
        color: isSupport ? "#818cf8" : "var(--text-2)",
        border: `1px solid ${isSupport ? "var(--accent-border)" : "var(--border)"}`,
      }}
    >
      {isSupport ? "S" : (name?.[0] || "U").toUpperCase()}
    </div>
  );
}

function ActionBtn({ children, onClick, color, dimColor, borderColor }) {
  return (
    <button
      onClick={onClick}
      style={{
        background: dimColor,
        border: `1px solid ${borderColor}`,
        borderRadius: "var(--radius)",
        padding: "6px 14px",
        color,
        fontSize: 12,
        fontWeight: 600,
        cursor: "pointer",
        fontFamily: "inherit",
        transition: "opacity 0.15s",
        letterSpacing: "0.2px",
      }}
    >
      {children}
    </button>
  );
}

export default function ChatPanel({ ticket, user }) {
  // Use the shared socket context
  const {
    messages,
    addMessages,
    sendMessage,
    pickTicket,
    resolveTicket,
    closeTicket,
  } = useSocket();

  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  // Get messages for this ticket from context
  const ticketMessages = messages[ticket._id] || [];

  // Fetch initial messages when ticket changes (only once per ticket)
  useEffect(() => {
    messageApi
      .getTicketMessages(ticket._id)
      .then((res) => {
        if (res.data && Array.isArray(res.data)) {
          addMessages(ticket._id, res.data);
        } else {
          addMessages(ticket._id, []);
        }
      })
      .catch((err) => {
        console.log(`Error fetching messages`, err);
        addMessages(ticket._id, []);
      });
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [ticket._id]); // <-- dependency array added!

  function send() {
    if (!text.trim() || sending) return;
    setSending(true);
    sendMessage(ticket._id, text.trim());
    setText("");
    setSending(false);
    inputRef.current?.focus();
  }

  function onKey(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  }

  const canAct = user.role === "support";
  const isOpen = ticket.status !== "resolved" && ticket.status !== "closed";

  return (
    <div style={s.panel}>
      {/* Header */}
      <div style={s.header}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <h2 style={s.title}>{ticket.title}</h2>
          <p style={s.desc}>{ticket.description}</p>
        </div>
        <div style={s.headerActions}>
          {canAct && ticket.status === "created" && (
            <ActionBtn
              color="var(--amber)"
              dimColor="var(--amber-dim)"
              borderColor="rgba(245,158,11,0.3)"
              onClick={() => pickTicket(ticket._id)}
            >
              Pick ticket
            </ActionBtn>
          )}
          {canAct &&
            (ticket.status === "assigned" ||
              ticket.status === "inprogress") && (
              <ActionBtn
                color="var(--green)"
                dimColor="var(--green-dim)"
                borderColor="rgba(34,197,94,0.3)"
                onClick={() => resolveTicket(ticket._id)}
              >
                Resolve
              </ActionBtn>
            )}
          {!canAct &&
            ticket.status !== "closed" &&
            ticket.status !== "created" && (
              <ActionBtn
                color="var(--red)"
                dimColor="var(--red-dim)"
                borderColor="rgba(239,68,68,0.25)"
                onClick={() => closeTicket(ticket._id)}
              >
                Close ticket
              </ActionBtn>
            )}
        </div>
      </div>

      {/* Messages */}
      <div style={s.messages}>
        {ticketMessages.length === 0 && (
          <div style={s.empty}>
            <p>No messages yet — start the conversation</p>
          </div>
        )}
        {ticketMessages.map((m, i) => {
          const isMe = m.sender?.id === user.id || m.sender?._id === user.id;
          const senderRole = m.sender?.role;
          return (
            <div
              key={m._id || i}
              style={{
                ...s.msgRow,
                justifyContent: isMe ? "flex-end" : "flex-start",
              }}
            >
              {!isMe && <Avatar role={senderRole} />}
              <div
                style={{
                  maxWidth: "68%",
                  display: "flex",
                  flexDirection: "column",
                  gap: 3,
                  alignItems: isMe ? "flex-end" : "flex-start",
                }}
              >
                <div
                  style={{ ...s.bubble, ...(isMe ? s.bubbleMe : s.bubbleThem) }}
                >
                  {m.content}
                </div>
                <span style={s.meta}>
                  {timeAgo(m.sentAt || m.createdAt || Date.now())}
                </span>
              </div>
              {isMe && <Avatar role={user.role} name={user.email} />}
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {/* Input Bar */}
      <div
        style={{
          ...s.inputBar,
          opacity: isOpen ? 1 : 0.5,
          pointerEvents: isOpen ? "auto" : "none",
        }}
      >
        <textarea
          ref={inputRef}
          style={s.textarea}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={onKey}
          placeholder={
            isOpen ? "Type a message… (Enter to send)" : "This ticket is closed"
          }
          rows={1}
          disabled={!isOpen}
          onFocus={(e) => (e.target.style.borderColor = "var(--accent-border)")}
          onBlur={(e) => (e.target.style.borderColor = "var(--border-mid)")}
        />
        <button
          style={{ ...s.sendBtn, opacity: text.trim() ? 1 : 0.4 }}
          onClick={send}
          disabled={!text.trim() || sending}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <line x1="22" y1="2" x2="11" y2="13" />
            <polygon points="22 2 15 22 11 13 2 9 22 2" />
          </svg>
        </button>
      </div>
    </div>
  );
}

// Styles – keep exactly as before
const s = {
  panel: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
    minWidth: 0,
  },
  header: {
    padding: "16px 24px",
    borderBottom: "1px solid var(--border)",
    display: "flex",
    alignItems: "flex-start",
    gap: 16,
    background: "var(--bg-2)",
  },
  title: {
    fontSize: 15,
    fontWeight: 600,
    letterSpacing: "-0.3px",
    marginBottom: 3,
  },
  desc: { fontSize: 12, color: "var(--text-2)", lineHeight: 1.5 },
  headerActions: { display: "flex", gap: 8, flexShrink: 0 },
  messages: {
    flex: 1,
    overflowY: "auto",
    padding: "24px 20px",
    display: "flex",
    flexDirection: "column",
    gap: 16,
  },
  empty: {
    flex: 1,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "var(--text-3)",
    fontSize: 13,
  },
  msgRow: { display: "flex", gap: 10, alignItems: "flex-end" },
  bubble: {
    padding: "10px 14px",
    borderRadius: 12,
    fontSize: 14,
    lineHeight: 1.6,
    wordBreak: "break-word",
  },
  bubbleMe: {
    background: "var(--accent)",
    color: "#fff",
    borderBottomRightRadius: 4,
  },
  bubbleThem: {
    background: "var(--bg-3)",
    color: "var(--text)",
    border: "1px solid var(--border-mid)",
    borderBottomLeftRadius: 4,
  },
  meta: { fontSize: 11, color: "var(--text-3)" },
  inputBar: {
    padding: "12px 16px",
    borderTop: "1px solid var(--border)",
    display: "flex",
    gap: 10,
    alignItems: "flex-end",
    background: "var(--bg-2)",
  },
  textarea: {
    flex: 1,
    background: "var(--bg-3)",
    border: "1px solid var(--border-mid)",
    borderRadius: "var(--radius)",
    padding: "10px 14px",
    color: "var(--text)",
    outline: "none",
    resize: "none",
    lineHeight: 1.5,
    fontFamily: "inherit",
    fontSize: 14,
    transition: "border-color 0.15s",
    maxHeight: 120,
    overflowY: "auto",
  },
  sendBtn: {
    width: 40,
    height: 40,
    borderRadius: "var(--radius)",
    background: "var(--accent)",
    border: "none",
    color: "#fff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    flexShrink: 0,
    transition: "opacity 0.15s",
  },
};
