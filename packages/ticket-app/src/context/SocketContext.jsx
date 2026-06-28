import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  useCallback,
} from "react";
import { io } from "socket.io-client";

const SocketContext = createContext(null);

export function SocketProvider({ children, token, user }) {
  const socketRef = useRef(null);
  const [connected, setConnected] = useState(false);
  const [tickets, setTickets] = useState([]);
  const [activeTicketId, setActiveTicketId] = useState(null);
  const [messages, setMessages] = useState({}); // { ticketId: [msg, ...] }

  // --- Create socket connection ---
  useEffect(() => {
    if (!token || !user) {
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
      }
      setConnected(false);
      return;
    }

    const socket = io("http://localhost:3000/tickets", {
      auth: { token },
      query: { userId: user.sub || user.id, role: user.role },
    });

    socketRef.current = socket;

    socket.on("connect", () => setConnected(true));
    socket.on("disconnect", () => setConnected(false));

    // Listen for ticket events
    socket.on("ticket:new", (ticket) => {
      setTickets((prev) => {
        if (prev.find((t) => t._id === ticket._id)) return prev;
        return [ticket, ...prev];
      });
    });

    socket.on("ticket:updated", (ticket) => {
      console.log("🔥 ticket:updated received:", ticket);
      setTickets((prev) => {
        const updated = prev.map((t) => (t._id === ticket._id ? ticket : t));
        console.log("Updated tickets:", updated);
        return updated;
      });
    });

    socket.on("ticket:assigned", ({ ticketId, message }) => {
      setTickets((prev) =>
        prev.map((t) =>
          t._id === ticketId ? { ...t, status: "assigned" } : t,
        ),
      );
    });

    // --- CRITICAL: listen for new messages ---
    socket.on("message:new", (msg) => {
      const tid = msg.ticketId; // assuming it's a string ID
      setMessages((prev) => ({
        ...prev,
        [tid]: [...(prev[tid] || []), msg],
      }));
    });

    return () => {
      socket.disconnect();
    };
  }, [token, user]);

  // --- Automatically join the room when active ticket changes ---
  useEffect(() => {
    if (!activeTicketId || !socketRef.current) return;
    console.log("🏠 Joining room for ticket:", activeTicketId);
    socketRef.current.emit("ticket:join", { ticketId: activeTicketId });
  }, [activeTicketId]);

  // --- Action helpers ---
  const createTicket = useCallback((title, description) => {
    return new Promise((resolve, reject) => {
      socketRef.current?.emit(
        "ticket:create",
        { title, description },
        (res) => {
          if (res?.data) {
            setTickets((prev) => [res.data, ...prev]);
            setActiveTicketId(res.data._id);
            resolve(res.data);
          } else {
            reject(new Error("Failed to create ticket"));
          }
        },
      );
    });
  }, []);

  const pickTicket = useCallback((ticketId) => {
    return new Promise((resolve, reject) => {
      socketRef.current?.emit("ticket:pick", { ticketId }, (res) => {
        if (res?.data) {
          setTickets((prev) =>
            prev.map((t) => (t._id === ticketId ? res.data : t)),
          );
          resolve(res.data);
        } else {
          reject(new Error("Failed to pick ticket"));
        }
      });
    });
  }, []);

  const sendMessage = useCallback((ticketId, content) => {
    socketRef.current?.emit("message:send", { ticketId, content });
  }, []);

  const resolveTicket = useCallback((ticketId) => {
    console.log("trying to resolve!!!");
    socketRef.current?.emit("ticket:resolve", { ticketId });
  }, []);

  const closeTicket = useCallback((ticketId) => {
    socketRef.current?.emit("ticket:close", { ticketId });
  }, []);

  const addMessages = useCallback((ticketId, msgs) => {
    setMessages((prev) => ({ ...prev, [ticketId]: msgs }));
  }, []);

  const value = {
    connected,
    tickets,
    setTickets,
    activeTicketId,
    setActiveTicketId,
    messages,
    addMessages,
    createTicket,
    pickTicket,
    sendMessage,
    resolveTicket,
    closeTicket,
    socket: socketRef.current,
  };

  return (
    <SocketContext.Provider value={value}>{children}</SocketContext.Provider>
  );
}

export function useSocket() {
  return useContext(SocketContext);
}
