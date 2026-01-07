import { useEffect, useRef } from "react";

const useTopicSubscription = (topic, onMessage) => {
  const socketRef = useRef(null);

  useEffect(() => {
    socketRef.current = new WebSocket("ws://backend-websocket-url");

    socketRef.current.onopen = () => {
      console.log("Connected to WebSocket");
      // Subscribe to topic
      socketRef.current.send(JSON.stringify({
        action: "subscribe",
        topic
      }));
    };

    socketRef.current.onmessage = (event) => {
      const data = JSON.parse(event.data);
      onMessage(data);
    };

    return () => {
      socketRef.current.close();
    };
  }, [topic, onMessage]);

  return socketRef.current;
}

export default useTopicSubscription;