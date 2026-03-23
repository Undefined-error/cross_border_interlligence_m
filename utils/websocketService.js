export default class SocketService {
    constructor(url) {
        this.socketTask = null;    // uni-app socketTask
        this.ws = null;            // H5 原生 WebSocket
        this.isConnected = false;  // 连接状态
        this.heartbeatTimer = null; // 心跳句柄
        this.reconnectTimer = null;// 重连句柄
        this._buffer = [];         // 消息缓冲
        this.listeners = { open: [], message: [], error: [], close: [] };
        this.url = url;
        this.reconnectInterval = 3000; // 默认重连间隔时间
        this.heartbeatInterval = 30000; // 默认心跳间隔时间

        // 在构造函数中自动连接
        this.connect();
    }

    /** 初始化或重连 */
    connect() {
        if (this.isConnected) {
            return;
        }

        const isH5 = typeof WebSocket !== 'undefined' && !(typeof uni !== 'undefined' && uni.connectSocket);
        if (isH5) {
            // H5 环境
            this.ws = new WebSocket(this.url);
            this.ws.onopen = res => this._onOpen(res);
            this.ws.onmessage = event => this._handleMessage(event);
            this.ws.onerror = err => this._onError(err);
            this.ws.onclose = res => this._onClose(res);
        } else {
            // uni-app 环境
            this.socketTask = uni.connectSocket({ url: this.url });
            uni.onSocketOpen(res => this._onOpen(res));
            uni.onSocketMessage(event => this._handleMessage(event));
            uni.onSocketError(err => this._onError(err));
            uni.onSocketClose(res => this._onClose(res));
        }
    }

    _onOpen(res) {
        console.log('WebSocket 已连接：', this.url);
        this.isConnected = true;
        this._trigger('open', res);
        this._flushBuffer();
        this._startHeartbeat(); // 暂时不启动心跳
    }

    _onError(err) {
        console.error('WebSocket 错误：', err);
        this.isConnected = false;
        this._trigger('error', err);
        this._stopHeartbeat();
        this._reconnect();
    }

    _onClose(res) {
        console.log('WebSocket 已关闭：', res);
        this.isConnected = false;
        this._trigger('close', res);
        this._stopHeartbeat();
        this.ws = null;
        this.socketTask = null;
        this._reconnect();
    }

    send(msg) {
        const data = typeof msg === 'string' ? msg : JSON.stringify(msg);
        if (this.isConnected) {
            if (this.ws) {
                this.ws.send(data);
            } else {
                uni.sendSocketMessage({ data });
            }
        } else {
            this.close({ clearReconnect: true }); // 强制清理连接
            this._reconnect(false); // 立即触发重连
            this._buffer.push(data);
        }
    }

    close(clearReconnect = true) {
        if (clearReconnect) {
            // 强制关闭时清理所有状态
            this._stopHeartbeat();
            this.isConnected = false;
            this._buffer = [];
        }
        if (clearReconnect && this.reconnectTimer) {
            clearTimeout(this.reconnectTimer);
            this.reconnectTimer = null;
        }
        if (this.ws) {
            this.ws.close();
            this.ws = null;
        }
        if (this.socketTask) {
            uni.closeSocket();
            this.socketTask = null;
        }
        this.isConnected = false;
    }

    on(event, callback) {
        if (!this.listeners[event]) {
            this.listeners[event] = [];
        }
        this.listeners[event].push(callback);
    }

    _trigger(event, payload) {
        if (this.listeners[event]) {
            this.listeners[event].forEach(fn => fn(payload));
        }
    }

    _handleMessage(event) {
        let data = event.data;
        try { data = JSON.parse(data); } catch { }
        this._trigger('message', data);
    }

    _startHeartbeat(interval = this.heartbeatInterval) {
        this._stopHeartbeat();
        this.heartbeatTimer = setInterval(() => this.send({ type: 'ping' }), interval);
    }

    _stopHeartbeat() {
        if (this.heartbeatTimer) {
            clearInterval(this.heartbeatTimer);
            this.heartbeatTimer = null;
        }
    }

    _reconnect(isAuto = true) {
        if (this.reconnectTimer || !this.url) return;
        if (isAuto) {
            // 自动重连保留3秒延迟
            console.log(`WebSocket 重连将在 ${this.reconnectInterval / 1000} 秒后进行`);
            this.reconnectTimer = setTimeout(() => {
                this.reconnectTimer = null;
                console.log('WebSocket 正在重连');
                this.connect();
            }, this.reconnectInterval);
        } else {
            // 手动触发立即重连
            this.connect();
        }
    }

    _flushBuffer() {
        if (this._buffer.length && this.isConnected) {
            this._buffer.forEach(data => {
                if (this.ws) this.ws.send(data);
                else uni.sendSocketMessage({ data });
            });
            this._buffer = [];
        }
    }
}