import { useEffect, useRef, useState } from 'react';

/**
 * Custom hook to subscribe to a WebSocket topic
 * @param {string} wsUrl - WebSocket URL (e.g., "ws://localhost:8085/ws")
 * @param {string} topic - topic name (e.g., "arrival")
 */
const useWebSocketNotifications = (wsUrl, topic) => {
  const [notifications, setNotifications] = useState([]);
  const socketRef = useRef(null);

  useEffect(() => {
    socketRef.current = new WebSocket(wsUrl);

    socketRef.current.onopen = () => {
      console.log('✅ Connected to WebSocket');

      // Subscribe to topic (if backend supports topic-based messages)
      socketRef.current.send(
        JSON.stringify({
          action: 'subscribe',
          topic: '/topic/arrival',
        })
      );
    };

    socketRef.current.onmessage = (event) => {
      try {
        const notification = JSON.parse(event.data);
        setNotifications((prev) => [notification, ...prev]);
      } catch (err) {
        console.error('Error parsing message:', event.data);
      }
    };

    socketRef.current.onerror = (err) => {
      console.error('❌ WebSocket error:', err);
    };

    socketRef.current.onclose = () => {
      console.log('WebSocket disconnected');
    };

    return () => {
      socketRef.current.close();
    };
  }, [wsUrl, topic]);

  return notifications;
};

export default useWebSocketNotifications;
