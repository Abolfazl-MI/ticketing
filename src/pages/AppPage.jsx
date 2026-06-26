// // import { useState, useEffect, useCallback } from "react";
// // import { connectSocket } from "../lib/socket";
// // import { clearAuth } from "../lib/auth";
// // import StatusBadge from "../components/StatusBadge";
// // import ChatPanel from "../components/ChatPanel";
// // import NewTicketModal from "../components/NewTicketModal";
// // import { ticketApi } from "../lib/api";

// // function timeAgo(d) {
// //   if (!d) return "";
// //   const s = Math.floor((Date.now() - new Date(d)) / 1000);
// //   if (s < 60) return "now";
// //   if (s < 3600) return `${Math.floor(s / 60)}m`;
// //   if (s < 86400) return `${Math.floor(s / 3600)}h`;
// //   return new Date(d).toLocaleDateString();
// // }

// // export default function AppPage({ user, token, onLogout }) {
// //   const [socket, setSocket] = useState(null);
// //   const [connected, setConnected] = useState(false);
// //   const [tickets, setTickets] = useState([]);
// //   const [activeId, setActiveId] = useState(null);
// //   const [messages, setMessages] = useState({});
// //   const [showModal, setShowModal] = useState(false);
// //   const [notification, setNotification] = useState(null);

// //   const activeTicket = tickets.find((t) => t._id === activeId);

// //   // Connect socket
// //   useEffect(() => {
// //     const s = connectSocket(token);
// //     setSocket(s);

// //     s.on("connect", () => setConnected(true));
// //     s.on("disconnect", () => setConnected(false));
// //     if (s.connected) setConnected(true);

// //     // Support: new ticket came in
// //     s.on("ticket:new", (ticket) => {
// //       setTickets((ts) => [ticket, ...ts.filter((t) => t._id !== ticket._id)]);
// //       notify(`New ticket: ${ticket.title}`);
// //     });

// //     // Ticket updated (status changed, assigned, etc.)
// //     s.on("ticket:updated", (ticket) => {
// //       setTickets((ts) => ts.map((t) => (t._id === ticket._id ? ticket : t)));
// //     });

// //     // User: their ticket got assigned
// //     s.on("ticket:assigned", ({ ticketId, message }) => {
// //       notify(message);
// //       setTickets((ts) =>
// //         ts.map((t) => (t._id === ticketId ? { ...t, status: "assigned" } : t)),
// //       );
// //     });

// //     // New message
// //     s.on("message:new", (msg) => {
// //       const tId = msg.ticketId?._id || msg.ticketId;
// //       setMessages((m) => ({ ...m, [tId]: [...(m[tId] || []), msg] }));
// //     });

// //     return () => {
// //       s.off("connect");
// //       s.off("disconnect");
// //       s.off("ticket:new");
// //       s.off("ticket:updated");
// //       s.off("ticket:assigned");
// //       s.off("message:new");
// //     };
// //   }, [token]);
// //   useEffect(() => {
// //     ticketApi.getAllTickets().then((d) => {
// //       // alert('getting relevent tickets!!!')
// //       if (Array.isArray(d.data)) {
// //         setTickets(d.data)
// //       }else{
// //         setTickets([])
// //       }
// //     });
// //   },[] );

// //   function notify(msg) {
// //     setNotification(msg);
// //     setTimeout(() => setNotification(null), 3500);
// //   }

// //   function selectTicket(ticket) {
// //     setActiveId(ticket._id);
// //     // Join the room if not already there
// //     if (socket) {
// //       socket.emit("ticket:join", { ticketId: ticket._id });
// //     }
// //   }

// //   function createTicket(dto) {
// //     console.log(`creating ticket with ${JSON.stringify(dto)}`);
// //     return new Promise((resolve, reject) => {
// //       if (!socket) return reject("Not connected");
// //       console.log(socket);
// //       console.log("connection safe for creating ticket");
// //       socket.emit("ticket:create", dto, (res) => {
// //         console.log(`response from socket ${JSON.stringify(res)}`);
// //         if (res?.data) {
// //           setTickets((ts) => [res.data, ...ts]);
// //           setActiveId(res.data._id);
// //         }
// //         resolve(res);
// //       });
// //     });
// //   }

// //   function logout() {
// //     clearAuth();
// //     onLogout();
// //   }

// //   const isSupport = user.role === "support";

// //   return (
// //     <div style={s.root}>
// //       {notification && <div style={s.toast}>{notification}</div>}

// //       {showModal && (
// //         <NewTicketModal
// //           onClose={() => setShowModal(false)}
// //           onCreate={createTicket}
// //         />
// //       )}

// //       {/* Sidebar */}
// //       <div style={s.sidebar}>
// //         <div style={s.sidebarTop}>
// //           <div style={s.brandRow}>
// //             <span style={s.brand}>⬡ Support</span>
// //             <button style={s.logoutBtn} onClick={logout} title="Sign out">
// //               <svg
// //                 width="15"
// //                 height="15"
// //                 viewBox="0 0 24 24"
// //                 fill="none"
// //                 stroke="currentColor"
// //                 strokeWidth="2"
// //                 strokeLinecap="round"
// //                 strokeLinejoin="round"
// //               >
// //                 <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
// //                 <polyline points="16 17 21 12 16 7" />
// //                 <line x1="21" y1="12" x2="9" y2="12" />
// //               </svg>
// //             </button>
// //           </div>
// //           <div style={s.userRow}>
// //             <div style={s.avatar}>{user.email?.[0]?.toUpperCase()}</div>
// //             <div style={{ minWidth: 0 }}>
// //               <p style={s.userEmail}>{user.email}</p>
// //               <span style={s.rolePill}>{user.role}</span>
// //             </div>
// //             <div
// //               style={{
// //                 ...s.connDot,
// //                 background: connected ? "var(--green)" : "var(--red)",
// //               }}
// //               title={connected ? "Connected" : "Disconnected"}
// //             />
// //           </div>
// //         </div>

// //         <div style={s.listHeader}>
// //           <span style={s.listTitle}>
// //             {isSupport ? "All tickets" : "Your tickets"}
// //           </span>
// //           {!isSupport && (
// //             <button style={s.newBtn} onClick={() => setShowModal(true)}>
// //               <svg
// //                 width="13"
// //                 height="13"
// //                 viewBox="0 0 24 24"
// //                 fill="none"
// //                 stroke="currentColor"
// //                 strokeWidth="2.5"
// //                 strokeLinecap="round"
// //                 strokeLinejoin="round"
// //               >
// //                 <line x1="12" y1="5" x2="12" y2="19" />
// //                 <line x1="5" y1="12" x2="19" y2="12" />
// //               </svg>
// //               New
// //             </button>
// //           )}
// //         </div>

// //         <div style={s.list}>
// //           {tickets.length === 0 && (
// //             <div style={s.emptyList}>
// //               <p>{isSupport ? "No tickets yet" : "No tickets — create one"}</p>
// //             </div>
// //           )}
// //           {tickets.map((t) => (
// //             <button
// //               key={t._id}
// //               style={{
// //                 ...s.ticketItem,
// //                 ...(t._id === activeId ? s.ticketItemActive : {}),
// //               }}
// //               onClick={() => selectTicket(t)}
// //             >
// //               <div style={s.ticketItemTop}>
// //                 <span style={s.ticketTitle}>{t.title}</span>
// //                 <span style={s.ticketTime}>
// //                   {timeAgo(t.updatedAt || t.createdAt)}
// //                 </span>
// //               </div>
// //               <div style={{ marginTop: 6 }}>
// //                 <StatusBadge status={t.status} />
// //               </div>
// //             </button>
// //           ))}
// //         </div>
// //       </div>

// //       {/* Main area */}
// //       <div style={s.main}>
// //         {activeTicket ? (
// //           <ChatPanel
// //             ticket={activeTicket}
// //             user={user}
// //             socket={socket}
// //           />
// //         ) : (
// //           <div style={s.placeholder}>
// //             <div style={s.placeholderIcon}>
// //               <svg
// //                 width="36"
// //                 height="36"
// //                 viewBox="0 0 24 24"
// //                 fill="none"
// //                 stroke="currentColor"
// //                 strokeWidth="1.5"
// //                 strokeLinecap="round"
// //                 strokeLinejoin="round"
// //               >
// //                 <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
// //               </svg>
// //             </div>
// //             <p style={s.placeholderText}>
// //               Select a ticket to view the conversation
// //             </p>
// //             {!isSupport && (
// //               <button
// //                 style={s.placeholderBtn}
// //                 onClick={() => setShowModal(true)}
// //               >
// //                 Open a new ticket
// //               </button>
// //             )}
// //           </div>
// //         )}
// //       </div>
// //     </div>
// //   );
// // }

// // const s = {
// //   root: {
// //     height: "100vh",
// //     display: "flex",
// //     overflow: "hidden",
// //     position: "relative",
// //   },
// //   toast: {
// //     position: "fixed",
// //     bottom: 24,
// //     left: "50%",
// //     transform: "translateX(-50%)",
// //     background: "var(--bg-3)",
// //     border: "1px solid var(--border-mid)",
// //     borderRadius: "var(--radius)",
// //     padding: "10px 20px",
// //     fontSize: 13,
// //     color: "var(--text)",
// //     zIndex: 200,
// //     boxShadow: "0 4px 20px rgba(0,0,0,0.4)",
// //     whiteSpace: "nowrap",
// //     animation: "fadeIn 0.2s ease",
// //   },
// //   sidebar: {
// //     width: 272,
// //     minWidth: 272,
// //     borderRight: "1px solid var(--border)",
// //     display: "flex",
// //     flexDirection: "column",
// //     overflow: "hidden",
// //     background: "var(--bg-2)",
// //   },
// //   sidebarTop: {
// //     padding: "16px 16px 12px",
// //     borderBottom: "1px solid var(--border)",
// //   },
// //   brandRow: {
// //     display: "flex",
// //     alignItems: "center",
// //     justifyContent: "space-between",
// //     marginBottom: 12,
// //   },
// //   brand: {
// //     fontWeight: 700,
// //     fontSize: 15,
// //     color: "var(--text)",
// //     letterSpacing: "-0.4px",
// //   },
// //   logoutBtn: {
// //     background: "none",
// //     border: "none",
// //     color: "var(--text-3)",
// //     cursor: "pointer",
// //     padding: 4,
// //     borderRadius: 6,
// //     display: "flex",
// //   },
// //   userRow: { display: "flex", alignItems: "center", gap: 10 },
// //   avatar: {
// //     width: 32,
// //     height: 32,
// //     borderRadius: "50%",
// //     background: "var(--accent-dim)",
// //     color: "#818cf8",
// //     border: "1px solid var(--accent-border)",
// //     display: "flex",
// //     alignItems: "center",
// //     justifyContent: "center",
// //     fontSize: 13,
// //     fontWeight: 600,
// //     flexShrink: 0,
// //   },
// //   userEmail: {
// //     fontSize: 12,
// //     fontWeight: 500,
// //     overflow: "hidden",
// //     textOverflow: "ellipsis",
// //     whiteSpace: "nowrap",
// //   },
// //   rolePill: { fontSize: 10, color: "var(--text-3)", letterSpacing: "0.3px" },
// //   connDot: {
// //     width: 7,
// //     height: 7,
// //     borderRadius: "50%",
// //     flexShrink: 0,
// //     marginLeft: "auto",
// //     transition: "background 0.3s",
// //   },
// //   listHeader: {
// //     display: "flex",
// //     alignItems: "center",
// //     justifyContent: "space-between",
// //     padding: "12px 16px 8px",
// //   },
// //   listTitle: {
// //     fontSize: 11,
// //     fontWeight: 600,
// //     color: "var(--text-3)",
// //     letterSpacing: "0.6px",
// //     textTransform: "uppercase",
// //   },
// //   newBtn: {
// //     display: "flex",
// //     alignItems: "center",
// //     gap: 5,
// //     background: "var(--accent-dim)",
// //     border: "1px solid var(--accent-border)",
// //     borderRadius: "var(--radius)",
// //     padding: "4px 10px",
// //     color: "#818cf8",
// //     fontSize: 12,
// //     fontWeight: 600,
// //     cursor: "pointer",
// //     fontFamily: "inherit",
// //   },
// //   list: { flex: 1, overflowY: "auto", padding: "4px 8px 12px" },
// //   emptyList: {
// //     padding: "40px 16px",
// //     textAlign: "center",
// //     color: "var(--text-3)",
// //     fontSize: 13,
// //   },
// //   ticketItem: {
// //     width: "100%",
// //     textAlign: "left",
// //     background: "none",
// //     border: "1px solid transparent",
// //     borderRadius: "var(--radius)",
// //     padding: "10px 12px",
// //     cursor: "pointer",
// //     fontFamily: "inherit",
// //     color: "var(--text)",
// //     display: "block",
// //     marginBottom: 2,
// //     transition: "background 0.12s, border-color 0.12s",
// //   },
// //   ticketItemActive: {
// //     background: "var(--bg-3)",
// //     borderColor: "var(--border-mid)",
// //   },
// //   ticketItemTop: {
// //     display: "flex",
// //     alignItems: "flex-start",
// //     gap: 8,
// //     justifyContent: "space-between",
// //   },
// //   ticketTitle: {
// //     fontSize: 13,
// //     fontWeight: 500,
// //     flex: 1,
// //     overflow: "hidden",
// //     textOverflow: "ellipsis",
// //     whiteSpace: "nowrap",
// //   },
// //   ticketTime: {
// //     fontSize: 11,
// //     color: "var(--text-3)",
// //     flexShrink: 0,
// //     marginTop: 1,
// //   },
// //   main: {
// //     flex: 1,
// //     display: "flex",
// //     flexDirection: "column",
// //     overflow: "hidden",
// //     minWidth: 0,
// //   },
// //   placeholder: {
// //     flex: 1,
// //     display: "flex",
// //     flexDirection: "column",
// //     alignItems: "center",
// //     justifyContent: "center",
// //     gap: 16,
// //     padding: 40,
// //   },
// //   placeholderIcon: { color: "var(--text-3)", opacity: 0.5 },
// //   placeholderText: { fontSize: 14, color: "var(--text-2)" },
// //   placeholderBtn: {
// //     background: "var(--accent-dim)",
// //     border: "1px solid var(--accent-border)",
// //     borderRadius: "var(--radius)",
// //     padding: "9px 20px",
// //     color: "#818cf8",
// //     fontSize: 13,
// //     fontWeight: 600,
// //     cursor: "pointer",
// //     fontFamily: "inherit",
// //   },
// // };
// // AppPage.jsx
// import { useState, useEffect } from "react";
// import { clearAuth } from "../lib/auth";
// import { ticketApi } from "../lib/api";
// import { useSocket } from "../context/SocketContext";
// import StatusBadge from "../components/StatusBadge";
// import ChatPanel from "../components/ChatPanel";
// import NewTicketModal from "../components/NewTicketModal";

// function timeAgo(d) {
//   if (!d) return "";
//   const s = Math.floor((Date.now() - new Date(d)) / 1000);
//   if (s < 60) return "now";
//   if (s < 3600) return `${Math.floor(s / 60)}m`;
//   if (s < 86400) return `${Math.floor(s / 3600)}h`;
//   return new Date(d).toLocaleDateString();
// }

// export default function AppPage({ user, onLogout }) {
//   // Use the shared socket context
//   const {
//     connected,
//     tickets,
//     setTickets,
//     activeTicketId,
//     setActiveTicketId,
//     messages,
//     createTicket,
//   } = useSocket();

//   const [showModal, setShowModal] = useState(false);
//   const [notification, setNotification] = useState(null);

//   const activeTicket = tickets.find((t) => t._id === activeTicketId);

//   // Load initial tickets via REST (only once)
//   useEffect(() => {
//     ticketApi
//       .getAllTickets()
//       .then((d) => {
//         if (Array.isArray(d.data)) {
//           setTickets(d.data);
//         } else {
//           setTickets([]);
//         }
//       })
//       .catch(() => setTickets([]));
//   }, []); // empty dependency – only runs on mount

//   function notify(msg) {
//     setNotification(msg);
//     setTimeout(() => setNotification(null), 3500);
//   }

//   function selectTicket(ticket) {
//     setActiveTicketId(ticket._id); // context will auto‑join the room
//   }

//   function handleCreateTicket(dto) {
//     return createTicket(dto.title, dto.description); // uses context’s function
//   }

//   function logout() {
//     clearAuth();
//     onLogout();
//   }

//   const isSupport = user.role === "support";

//   return (
//     <div style={s.root}>
//       {notification && <div style={s.toast}>{notification}</div>}

//       {showModal && (
//         <NewTicketModal
//           onClose={() => setShowModal(false)}
//           onCreate={handleCreateTicket}
//         />
//       )}

//       {/* Sidebar */}
//       <div style={s.sidebar}>
//         <div style={s.sidebarTop}>
//           <div style={s.brandRow}>
//             <span style={s.brand}>⬡ Support</span>
//             <button style={s.logoutBtn} onClick={logout} title="Sign out">
//               <svg
//                 width="15"
//                 height="15"
//                 viewBox="0 0 24 24"
//                 fill="none"
//                 stroke="currentColor"
//                 strokeWidth="2"
//                 strokeLinecap="round"
//                 strokeLinejoin="round"
//               >
//                 <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
//                 <polyline points="16 17 21 12 16 7" />
//                 <line x1="21" y1="12" x2="9" y2="12" />
//               </svg>
//             </button>
//           </div>
//           <div style={s.userRow}>
//             <div style={s.avatar}>{user.email?.[0]?.toUpperCase()}</div>
//             <div style={{ minWidth: 0 }}>
//               <p style={s.userEmail}>{user.email}</p>
//               <span style={s.rolePill}>{user.role}</span>
//             </div>
//             <div
//               style={{
//                 ...s.connDot,
//                 background: connected ? "var(--green)" : "var(--red)",
//               }}
//               title={connected ? "Connected" : "Disconnected"}
//             />
//           </div>
//         </div>

//         <div style={s.listHeader}>
//           <span style={s.listTitle}>
//             {isSupport ? "All tickets" : "Your tickets"}
//           </span>
//           {!isSupport && (
//             <button style={s.newBtn} onClick={() => setShowModal(true)}>
//               <svg
//                 width="13"
//                 height="13"
//                 viewBox="0 0 24 24"
//                 fill="none"
//                 stroke="currentColor"
//                 strokeWidth="2.5"
//                 strokeLinecap="round"
//                 strokeLinejoin="round"
//               >
//                 <line x1="12" y1="5" x2="12" y2="19" />
//                 <line x1="5" y1="12" x2="19" y2="12" />
//               </svg>
//               New
//             </button>
//           )}
//         </div>

//         <div style={s.list}>
//           {tickets.length === 0 && (
//             <div style={s.emptyList}>
//               <p>{isSupport ? "No tickets yet" : "No tickets — create one"}</p>
//             </div>
//           )}
//           {tickets.map((t) => (
//             <button
//               key={t._id}
//               style={{
//                 ...s.ticketItem,
//                 ...(t._id === activeTicketId ? s.ticketItemActive : {}),
//               }}
//               onClick={() => selectTicket(t)}
//             >
//               <div style={s.ticketItemTop}>
//                 <span style={s.ticketTitle}>{t.title}</span>
//                 <span style={s.ticketTime}>
//                   {timeAgo(t.updatedAt || t.createdAt)}
//                 </span>
//               </div>
//               <div style={{ marginTop: 6 }}>
//                 <StatusBadge status={t.status} />
//               </div>
//             </button>
//           ))}
//         </div>
//       </div>

//       {/* Main area */}
//       <div style={s.main}>
//         {activeTicket ? (
//           <ChatPanel ticket={activeTicket} user={user} />
//         ) : (
//           <div style={s.placeholder}>
//             <div style={s.placeholderIcon}>
//               <svg
//                 width="36"
//                 height="36"
//                 viewBox="0 0 24 24"
//                 fill="none"
//                 stroke="currentColor"
//                 strokeWidth="1.5"
//                 strokeLinecap="round"
//                 strokeLinejoin="round"
//               >
//                 <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
//               </svg>
//             </div>
//             <p style={s.placeholderText}>
//               Select a ticket to view the conversation
//             </p>
//             {!isSupport && (
//               <button
//                 style={s.placeholderBtn}
//                 onClick={() => setShowModal(true)}
//               >
//                 Open a new ticket
//               </button>
//             )}
//           </div>
//         )}
//       </div>
//     </div>
//   );
// }

// // (Keep the styles `s` exactly as they were – no changes needed)

// AppPage.jsx
import { useState, useEffect } from "react";
import { clearAuth } from "../lib/auth";
import { ticketApi } from "../lib/api";
import { useSocket } from "../context/SocketContext";
import StatusBadge from "../components/StatusBadge";
import ChatPanel from "../components/ChatPanel";
import NewTicketModal from "../components/NewTicketModal";

function timeAgo(d) {
  if (!d) return "";
  const s = Math.floor((Date.now() - new Date(d)) / 1000);
  if (s < 60) return "now";
  if (s < 3600) return `${Math.floor(s / 60)}m`;
  if (s < 86400) return `${Math.floor(s / 3600)}h`;
  return new Date(d).toLocaleDateString();
}

export default function AppPage({ user, onLogout }) {
  const {
    connected,
    tickets,
    setTickets,
    activeTicketId,
    setActiveTicketId,
    createTicket,
  } = useSocket();

  const [showModal, setShowModal] = useState(false);
  const [notification, setNotification] = useState(null);

  const activeTicket = tickets.find((t) => t._id === activeTicketId);

  // Load initial tickets via REST (only once)
  useEffect(() => {
    ticketApi
      .getAllTickets()
      .then((d) => {
        if (Array.isArray(d.data)) {
          setTickets(d.data);
        } else {
          setTickets([]);
        }
      })
      .catch(() => setTickets([]));
  }, []); // empty dependency – only runs on mount

  function notify(msg) {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3500);
  }

  function selectTicket(ticket) {
    setActiveTicketId(ticket._id); // context will auto‑join the room
  }

  function handleCreateTicket(dto) {
    return createTicket(dto.title, dto.description);
  }

  function logout() {
    clearAuth();
    onLogout();
  }

  const isSupport = user.role === "support";

  return (
    <div style={s.root}>
      {notification && <div style={s.toast}>{notification}</div>}

      {showModal && (
        <NewTicketModal
          onClose={() => setShowModal(false)}
          onCreate={handleCreateTicket}
        />
      )}

      {/* Sidebar */}
      <div style={s.sidebar}>
        <div style={s.sidebarTop}>
          <div style={s.brandRow}>
            <span style={s.brand}>⬡ Support</span>
            <button style={s.logoutBtn} onClick={logout} title="Sign out">
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16 17 21 12 16 7" />
                <line x1="21" y1="12" x2="9" y2="12" />
              </svg>
            </button>
          </div>
          <div style={s.userRow}>
            <div style={s.avatar}>{user.email?.[0]?.toUpperCase()}</div>
            <div style={{ minWidth: 0 }}>
              <p style={s.userEmail}>{user.email}</p>
              <span style={s.rolePill}>{user.role}</span>
            </div>
            <div
              style={{
                ...s.connDot,
                background: connected ? "var(--green)" : "var(--red)",
              }}
              title={connected ? "Connected" : "Disconnected"}
            />
          </div>
        </div>

        <div style={s.listHeader}>
          <span style={s.listTitle}>
            {isSupport ? "All tickets" : "Your tickets"}
          </span>
          {!isSupport && (
            <button style={s.newBtn} onClick={() => setShowModal(true)}>
              <svg
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="12" y1="5" x2="12" y2="19" />
                <line x1="5" y1="12" x2="19" y2="12" />
              </svg>
              New
            </button>
          )}
        </div>

        <div style={s.list}>
          {tickets.length === 0 && (
            <div style={s.emptyList}>
              <p>{isSupport ? "No tickets yet" : "No tickets — create one"}</p>
            </div>
          )}
          {tickets.map((t) => (
            <button
              key={t._id}
              style={{
                ...s.ticketItem,
                ...(t._id === activeTicketId ? s.ticketItemActive : {}),
              }}
              onClick={() => selectTicket(t)}
            >
              <div style={s.ticketItemTop}>
                <span style={s.ticketTitle}>{t.title}</span>
                <span style={s.ticketTime}>
                  {timeAgo(t.updatedAt || t.createdAt)}
                </span>
              </div>
              <div style={{ marginTop: 6 }}>
                <StatusBadge status={t.status} />
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Main area */}
      <div style={s.main}>
        {activeTicket ? (
          <ChatPanel ticket={activeTicket} user={user} />
        ) : (
          <div style={s.placeholder}>
            <div style={s.placeholderIcon}>
              <svg
                width="36"
                height="36"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
              </svg>
            </div>
            <p style={s.placeholderText}>
              Select a ticket to view the conversation
            </p>
            {!isSupport && (
              <button
                style={s.placeholderBtn}
                onClick={() => setShowModal(true)}
              >
                Open a new ticket
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// ============================== STYLES ==============================
const s = {
  root: {
    height: "100vh",
    display: "flex",
    overflow: "hidden",
    position: "relative",
  },
  toast: {
    position: "fixed",
    bottom: 24,
    left: "50%",
    transform: "translateX(-50%)",
    background: "var(--bg-3)",
    border: "1px solid var(--border-mid)",
    borderRadius: "var(--radius)",
    padding: "10px 20px",
    fontSize: 13,
    color: "var(--text)",
    zIndex: 200,
    boxShadow: "0 4px 20px rgba(0,0,0,0.4)",
    whiteSpace: "nowrap",
    animation: "fadeIn 0.2s ease",
  },
  sidebar: {
    width: 272,
    minWidth: 272,
    borderRight: "1px solid var(--border)",
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
    background: "var(--bg-2)",
  },
  sidebarTop: {
    padding: "16px 16px 12px",
    borderBottom: "1px solid var(--border)",
  },
  brandRow: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  brand: {
    fontWeight: 700,
    fontSize: 15,
    color: "var(--text)",
    letterSpacing: "-0.4px",
  },
  logoutBtn: {
    background: "none",
    border: "none",
    color: "var(--text-3)",
    cursor: "pointer",
    padding: 4,
    borderRadius: 6,
    display: "flex",
  },
  userRow: { display: "flex", alignItems: "center", gap: 10 },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: "50%",
    background: "var(--accent-dim)",
    color: "#818cf8",
    border: "1px solid var(--accent-border)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: 13,
    fontWeight: 600,
    flexShrink: 0,
  },
  userEmail: {
    fontSize: 12,
    fontWeight: 500,
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },
  rolePill: { fontSize: 10, color: "var(--text-3)", letterSpacing: "0.3px" },
  connDot: {
    width: 7,
    height: 7,
    borderRadius: "50%",
    flexShrink: 0,
    marginLeft: "auto",
    transition: "background 0.3s",
  },
  listHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "12px 16px 8px",
  },
  listTitle: {
    fontSize: 11,
    fontWeight: 600,
    color: "var(--text-3)",
    letterSpacing: "0.6px",
    textTransform: "uppercase",
  },
  newBtn: {
    display: "flex",
    alignItems: "center",
    gap: 5,
    background: "var(--accent-dim)",
    border: "1px solid var(--accent-border)",
    borderRadius: "var(--radius)",
    padding: "4px 10px",
    color: "#818cf8",
    fontSize: 12,
    fontWeight: 600,
    cursor: "pointer",
    fontFamily: "inherit",
  },
  list: { flex: 1, overflowY: "auto", padding: "4px 8px 12px" },
  emptyList: {
    padding: "40px 16px",
    textAlign: "center",
    color: "var(--text-3)",
    fontSize: 13,
  },
  ticketItem: {
    width: "100%",
    textAlign: "left",
    background: "none",
    border: "1px solid transparent",
    borderRadius: "var(--radius)",
    padding: "10px 12px",
    cursor: "pointer",
    fontFamily: "inherit",
    color: "var(--text)",
    display: "block",
    marginBottom: 2,
    transition: "background 0.12s, border-color 0.12s",
  },
  ticketItemActive: {
    background: "var(--bg-3)",
    borderColor: "var(--border-mid)",
  },
  ticketItemTop: {
    display: "flex",
    alignItems: "flex-start",
    gap: 8,
    justifyContent: "space-between",
  },
  ticketTitle: {
    fontSize: 13,
    fontWeight: 500,
    flex: 1,
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },
  ticketTime: {
    fontSize: 11,
    color: "var(--text-3)",
    flexShrink: 0,
    marginTop: 1,
  },
  main: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
    minWidth: 0,
  },
  placeholder: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: 16,
    padding: 40,
  },
  placeholderIcon: { color: "var(--text-3)", opacity: 0.5 },
  placeholderText: { fontSize: 14, color: "var(--text-2)" },
  placeholderBtn: {
    background: "var(--accent-dim)",
    border: "1px solid var(--accent-border)",
    borderRadius: "var(--radius)",
    padding: "9px 20px",
    color: "#818cf8",
    fontSize: 13,
    fontWeight: 600,
    cursor: "pointer",
    fontFamily: "inherit",
  },
};