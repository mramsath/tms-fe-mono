import SockJS from 'sockjs-client';
import Stomp from 'stompjs';

class WebSocketService {
  constructor() {
    this.client = null;
    this.subscriptions = {};
    this.pendingConnectCallbacks = [];
    this.connecting = false;
    this.currentUrl = null;
  }

  connect(url, onConnect, onError) {
    if (this.client?.connected) {
      onConnect?.();
      return;
    }

    if (onConnect) {
      this.pendingConnectCallbacks.push(onConnect);
    }

    if (this.connecting && this.currentUrl === url) {
      return;
    }

    this.connecting = true;
    this.currentUrl = url;

    const socket = new SockJS(url);
    this.client = Stomp.over(socket);

    const authToken = localStorage.getItem('authToken');
    const connectHeaders = authToken
      ? { Authorization: `Bearer ${authToken}` }
      : {};

    this.client.connect(
      connectHeaders,
      () => {
        console.log('✅ WS Connected:', url);
        this.connecting = false;
        const callbacks = [...this.pendingConnectCallbacks];
        this.pendingConnectCallbacks = [];
        callbacks.forEach((cb) => {
          try {
            cb();
          } catch (e) {
            console.error('WS onConnect callback failed:', e);
          }
        });
      },
      (error) => {
        console.error('❌ WS Connection error:', error);
        this.connecting = false;
        this.pendingConnectCallbacks = [];
        onError?.(error);
      }
    );
  }

  subscribe(topic, callback) {
    if (!this.client?.connected) {
      console.warn('WS subscribe skipped — not connected:', topic);
      return;
    }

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

  isConnected() {
    return Boolean(this.client?.connected);
  }

  disconnect() {
    this.pendingConnectCallbacks = [];
    this.connecting = false;
    this.currentUrl = null;

    Object.values(this.subscriptions).forEach((sub) => sub.unsubscribe());
    this.subscriptions = {};

    if (this.client?.connected) {
      this.client.disconnect(() => {
        console.log('🔌 WS Disconnected');
      });
    }
    this.client = null;
  }
}

export const websocketService = new WebSocketService();

/** Separate connection for tms-admin persistent notifications (factory exit, delivery, etc.) */
export const adminWebsocketService = new WebSocketService();

/** Dedicated connection for Wialon Trigger Creator callback feed */
export const wialonCallbackWebsocketService = new WebSocketService();
