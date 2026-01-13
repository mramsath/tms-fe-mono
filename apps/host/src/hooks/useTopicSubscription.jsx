import { useEffect, useRef, useState } from 'react';

const useTopicSubscription = (wsUrl, topic) => {
  const [notifications, setNotifications] = useState([]);
  const socketRef = useRef(null);

  useEffect(() => {
    if (!wsUrl) return;

    const socket = new WebSocket(wsUrl);
    socketRef.current = socket;

    socket.onopen = () => {
      console.log('✅ WebSocket connected');

      // OPTIONAL: only if backend supports topic-based subscription
      if (topic) {
        socket.send(
          JSON.stringify({
            action: 'subscribe',
            topic,
          })
        );
      }
    };

    socket.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        setNotifications((prev) => [data, ...prev]);
      } catch {
        console.warn('Non-JSON message:', event.data);
      }
    };

    socket.onerror = (error) => {
      console.error('❌ WebSocket error:', error);
    };

    socket.onclose = () => {
      console.log('🔌 WebSocket disconnected');
    };

    return () => {
      if (socketRef.current?.readyState === WebSocket.OPEN) {
        socketRef.current.close();
      }
    };
  }, [wsUrl, topic]);

  return notifications;
};

export default useTopicSubscription;
