const wsUri = "wss://gcc1gfr-243466819956.us-west1.run.app/bots";
let websocket = null;
let currentElement = null;
let downTime = null;

const logElement = document.getElementById("log");
const statusElement = document.getElementById("status");

function log(text) {
    console.log(text)
    // logElement.innerText = `${logElement.innerText}${text}\n`;
    // logElement.scrollTop = logElement.scrollHeight;
}

function initializeWebSocketListeners(ws) {
    ws.addEventListener("open", () => {
        log("CONNECTED");
    });

    ws.addEventListener("close", () => {
        log("DISCONNECTED");
    });

    ws.addEventListener("message", (e) => {
        log(`RECEIVED: ${e.data}`);
        const got = JSON.parse(e.data);
        if (got.Status === -1) {
            statusElement.innerText = 'Press too short';
        }
        if (got.Status === 1) {
            statusElement.innerText = 'Press too long';
        }
        if (got.Status === 0) {
            let elem = document.getElementById(got.Cell);
            elem.innerText = got.Digit;
        }
    });

    ws.addEventListener("error", (e) => {
        log(`ERROR`);
    });
}

window.addEventListener("pageshow", (event) => {
    if (event.persisted) {
        websocket = new WebSocket(wsUri);
        initializeWebSocketListeners(websocket);
    }
});

document.body.addEventListener("pointerdown", (event) => {
    if (!event.target.classList.contains("bot")) {
        return;
    }
    statusElement.innerText = "";
    currentElement = event.target.id;
    downTime = Date.now();
});

document.body.addEventListener("pointerup", (event) => {
    if (!event.target.classList.contains("bot")) {
        return;
    }

    let id = event.target.id;
    if (id != currentElement) {
        currentElement = null;
        return;
    }

    const payload = {
        cell: id,
        duration: Date.now() - downTime,
    };

    log(`SENDING`);
    if (websocket != null) {
        websocket.send(JSON.stringify(payload));
        log(`SENT`);
    }
});

log("OPENING");
websocket = new WebSocket(wsUri);
initializeWebSocketListeners(websocket);

// Close the websocket when the user leaves.
window.addEventListener("pagehide", () => {
    if (websocket) {
        log("CLOSING");
        websocket.close();
        websocket = null;
        window.clearInterval(pingInterval);
    }
});
