import React, { useState, useEffect, useRef } from 'react';
import SockJS from 'sockjs-client';
import Stomp from 'stompjs';

const WebSocketTest = () => {
  const [logs, setLogs] = useState([]);
  const stompClientRef = useRef(null);
  const logContainerRef = useRef(null);

  const appendLog = (text) => {
    setLogs((prevLogs) => [...prevLogs, text]);
  };

  const connect = () => {
    // Clean up existing connection if any
    if (stompClientRef.current && stompClientRef.current.connected) {
      stompClientRef.current.disconnect();
    }

    const socket = new SockJS('https://api.core.dev.tms.kainglobe.com/ws');
    const stompClient = Stomp.over(socket);
    stompClientRef.current = stompClient;

    stompClient.connect(
      {},
      function () {
        appendLog('✅ Connected to WebSocket');

        stompClient.subscribe('/topic/arrival', function (message) {
          const notification = JSON.parse(message.body);

          appendLog(
            '📨 Job ' +
              notification.jobId +
              ', Order ' +
              notification.orderId +
              ' is ' +
              notification.distanceInKm +
              ' km away — ' +
              notification.message
          );
        });
      },
      function (error) {
        appendLog('❌ Connection error: ' + error);
      }
    );
  };

  useEffect(() => {
    connect();

    return () => {
      if (stompClientRef.current && stompClientRef.current.connected) {
        stompClientRef.current.disconnect();
      }
    };
  }, []);

  // Auto-scroll to bottom of logs
  useEffect(() => {
    if (logContainerRef.current) {
      logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight;
    }
  }, [logs]);

  const handleRefresh = () => {
    appendLog('🔄 Refreshing connection...');
    connect();
  };

  return (
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
      <h2>🚚 Arrival Notifications (Host)</h2>
      <button
        onClick={handleRefresh}
        style={{
          marginBottom: '10px',
          padding: '8px 16px',
          cursor: 'pointer',
          backgroundColor: '#007bff',
          color: 'white',
          border: 'none',
          borderRadius: '4px',
          fontSize: '14px',
        }}
      >
        Refresh Connection
      </button>

      <div
        ref={logContainerRef}
        className="log"
        style={{
          border: '1px solid #ccc',
          padding: '10px',
          height: '300px',
          overflowY: 'auto',
          backgroundColor: '#f9f9f9',
          fontFamily: 'monospace',
        }}
      >
        {logs.map((log, index) => (
          <div key={index} style={{ marginBottom: '4px' }}>
            {log}
          </div>
        ))}
      </div>
    </div>
  );
};

export default WebSocketTest;
