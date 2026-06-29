// websocket.service.js
import { getAccessToken } from "@/utils/auth";
class WebSocketService {
  constructor() {
    this.ws = null;
    const wsUrl = process.env.VUE_APP_BASE_API + "/infra/ws" + "?token=" + getAccessToken();
    this.url = wsUrl.replace("http", "ws");
    // this.url = process.env.VUE_APP_WS_URL || "ws://localhost:8080/ws";
    this.reconnectInterval = 3000; // 重连间隔（毫秒）
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 10;
    this.isManualClose = false; // 是否手动关闭
    this.heartbeatTimer = null;
    this.heartbeatInterval = 25000; // 心跳间隔（毫秒）

    this.onMessageCallback = null;
    this.onOpenCallback = null;
    this.onCloseCallback = null;
    this.onErrorCallback = null;
  }

  registerCallbacks({ onMessage, onOpen, onClose, onError }) {
    this.onMessageCallback = onMessage;
    this.onOpenCallback = onOpen;
    this.onCloseCallback = onClose;
    this.onErrorCallback = onError;
  }

  // 初始化连接
  connect() {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      console.warn("WebSocket already connected");
      return;
    }

    this.ws = new WebSocket(this.url);

    this.ws.onopen = () => {
      console.log("WebSocket connected");
      this.reconnectAttempts = 0;
      this.startHeartbeat();
      if (this.onOpenCallback) this.onOpenCallback(event);
    };

    this.ws.onmessage = event => {
      const rawData = event.data;
      try {
        const data = JSON.parse(rawData);
        if (this.onMessageCallback) {
          this.onMessageCallback(data);
        }
      } catch (error) {
        if (rawData === "pong") {
          // 心跳响应，无需处理（仅维持连接）
        } else {
          console.error("Parse message error:", error);
        }
      }
    };

    this.ws.onerror = error => {
      console.error("WebSocket error:", error);
      if (this.onErrorCallback) this.onErrorCallback(error);
    };

    this.ws.onclose = event => {
      console.log(`WebSocket closed: ${event.code} - ${event.reason}`);
      this.stopHeartbeat();
      if (!this.isManualClose) {
        this.reconnect();
      }
      if (this.onCloseCallback) this.onCloseCallback(event);
    };
  }

  // 处理接收到的消息
  handleMessage(data) {
    // 只处理步骤更新类消息
    if (data.type === "step_update" && data.step && data.taskId) {
      this.routeToStep(data.step, data.taskId);
    }
    // 可以扩展其他消息类型
  }
  // 发送消息（供组件调用，如发送心跳或任务开始确认）
  send(data) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(data));
    } else {
      console.warn("WebSocket not open, message not sent");
    }
  }

  // 心跳机制（防止连接被中间件断开）
  startHeartbeat() {
    this.stopHeartbeat();
    this.heartbeatTimer = setInterval(() => {
      if (this.ws && this.ws.readyState === WebSocket.OPEN) {
        this.send({ type: "ping", content: Date.now().valueOf });
      }
    }, this.heartbeatInterval);
  }

  stopHeartbeat() {
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer);
      this.heartbeatTimer = null;
    }
  }

  // 重连逻辑（指数退避）
  reconnect() {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.error("Max reconnect attempts reached, stop reconnecting");
      return;
    }
    const delay = Math.min(30000, this.reconnectInterval * Math.pow(1.5, this.reconnectAttempts));
    this.reconnectAttempts++;
    console.log(`Reconnecting in ${delay}ms... (Attempt ${this.reconnectAttempts}/${this.maxReconnectAttempts})`);
    setTimeout(() => {
      if (!this.isManualClose) {
        this.connect();
      }
    }, delay);
  }

  // 主动关闭连接
  close() {
    this.isManualClose = true;
    this.stopHeartbeat();
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }
}

// 导出单例
export default new WebSocketService();
