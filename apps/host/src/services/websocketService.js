import SockJS from 'sockjs-client';
import Stomp from 'stompjs';

class WebSocketService {
  constructor() {
    this.client = null;
    this.subscriptions = {};
  }

  connect(url, onConnect) {
    // ✅ If already connected → still run callback
    if (this.client && this.client.connected) {
      console.log('♻️ Reusing existing WS connection');
      onConnect && onConnect(); // 👈 THIS FIXES YOUR ISSUE
      return;
    }

    console.log('Opening Web Socket...');

    const socket = new SockJS(url);
    this.client = Stomp.over(socket);

    this.client.connect(
      {},
      () => {
        console.log('✅ WS Connected');
        onConnect && onConnect();
      },
      (error) => {
        console.error('❌ WS Connection error:', error);
      }
    );
  }

  subscribe(topic, callback) {
    if (!this.client) return;

    if (this.subscriptions[topic]) {
      this.subscriptions[topic].unsubscribe();
      delete this.subscriptions[topic];
    }

    this.subscriptions[topic] = this.client.subscribe(topic, (msg) => {
      try {
        const data = JSON.parse(msg.body);
        callback(data);
      } catch (e) {
        console.error('❌ Failed to parse WS message:', e);
      }
    });
  }

  unsubscribe(topic) {
    if (this.subscriptions[topic]) {
      this.subscriptions[topic].unsubscribe();
      delete this.subscriptions[topic];
    }
  }

  disconnect() {
    Object.values(this.subscriptions).forEach((sub) => sub.unsubscribe());
    this.subscriptions = {};

    if (this.client && this.client.connected) {
      this.client.disconnect(() => {
        console.log('🔌 WS Disconnected');
      });
    }
  }
}

export const websocketService = new WebSocketService();

/** Separate connection for tms-admin persistent notifications (factory exit, delivery, etc.) */
export const adminWebsocketService = new WebSocketService();
