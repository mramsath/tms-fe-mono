import SockJS from 'sockjs-client';
import Stomp from 'stompjs';

const RECONNECT_BASE_MS = 3000;
const RECONNECT_MAX_MS = 60000;

class WebSocketService {
  constructor() {
    this.client = null;
    this.socket = null;
    this.subscriptions = {};
    /** @type {Record<string, Function>} */
    this.subscriptionHandlers = {};
    this.pendingConnectCallbacks = [];
    this.connecting = false;
    this.currentUrl = null;
    this.reconnectTimer = null;
    this.reconnectAttempts = 0;
    this.intentionalDisconnect = false;
  }

  connect(url, onConnect, onError) {
    if (this.client?.connected && this.currentUrl === url) {
      onConnect?.();
      return;
    }

    if (onConnect) {
      this.pendingConnectCallbacks.push(onConnect);
    }

    if (this.connecting && this.currentUrl === url) {
      return;
    }

    this.intentionalDisconnect = false;
    this.clearReconnectTimer();
    this.connecting = true;
    this.currentUrl = url;

    this.openSocket(url, onError);
  }

  openSocket(url, onError) {
    try {
      this.socket = new SockJS(url);
    } catch (error) {
      this.connecting = false;
      onError?.(error);
      this.scheduleReconnect(onError);
      return;
    }

    this.socket.onclose = () => {
      if (this.intentionalDisconnect) {
        return;
      }
      console.warn('WS socket closed, scheduling reconnect:', url);
      this.connecting = false;
      this.client = null;
      Object.keys(this.subscriptions).forEach((topic) => {
        delete this.subscriptions[topic];
      });
      this.scheduleReconnect(onError);
    };

    this.client = Stomp.over(this.socket);
    this.client.debug = () => {};

    const authToken = localStorage.getItem('authToken');
    const connectHeaders = authToken
      ? { Authorization: `Bearer ${authToken}` }
      : {};

    this.client.connect(
      connectHeaders,
      () => {
        console.log('✅ WS Connected:', url);
        this.connecting = false;
        this.reconnectAttempts = 0;
        this.resubscribeAll();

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
        this.scheduleReconnect(onError);
      }
    );
  }

  scheduleReconnect(onError) {
    if (this.intentionalDisconnect || !this.currentUrl) {
      return;
    }
    this.clearReconnectTimer();
    const delay = Math.min(
      RECONNECT_BASE_MS * 2 ** this.reconnectAttempts,
      RECONNECT_MAX_MS
    );
    this.reconnectAttempts += 1;
    this.reconnectTimer = window.setTimeout(() => {
      if (this.intentionalDisconnect || !this.currentUrl) {
        return;
      }
      console.log(`WS reconnecting (attempt ${this.reconnectAttempts})…`);
      this.connecting = true;
      this.openSocket(this.currentUrl, onError);
    }, delay);
  }

  clearReconnectTimer() {
    if (this.reconnectTimer) {
      window.clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
  }

  resubscribeAll() {
    Object.entries(this.subscriptionHandlers).forEach(([topic, callback]) => {
      this.doSubscribe(topic, callback);
    });
  }

  subscribe(topic, callback) {
    this.subscriptionHandlers[topic] = callback;
    if (this.client?.connected) {
      this.doSubscribe(topic, callback);
    }
  }

  doSubscribe(topic, callback) {
    if (!this.client?.connected) {
      return;
    }

    if (this.subscriptions[topic]) {
      try {
        this.subscriptions[topic].unsubscribe();
      } catch {
        // ignore stale subscription
      }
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
    delete this.subscriptionHandlers[topic];
    if (this.subscriptions[topic]) {
      try {
        this.subscriptions[topic].unsubscribe();
      } catch {
        // ignore
      }
      delete this.subscriptions[topic];
    }
  }

  isConnected() {
    return Boolean(this.client?.connected);
  }

  disconnect() {
    this.intentionalDisconnect = true;
    this.clearReconnectTimer();
    this.pendingConnectCallbacks = [];
    this.connecting = false;
    this.currentUrl = null;
    this.reconnectAttempts = 0;

    Object.values(this.subscriptions).forEach((sub) => {
      try {
        sub.unsubscribe();
      } catch {
        // ignore
      }
    });
    this.subscriptions = {};
    this.subscriptionHandlers = {};

    if (this.client?.connected) {
      this.client.disconnect(() => {
        console.log('🔌 WS Disconnected');
      });
    }
    this.client = null;
    this.socket = null;
  }
}

export const websocketService = new WebSocketService();

/** Separate connection for tms-admin persistent notifications (factory exit, delivery, etc.) */
export const adminWebsocketService = new WebSocketService();

/** Dedicated connection for Wialon Trigger Creator callback feed */
export const wialonCallbackWebsocketService = new WebSocketService();
