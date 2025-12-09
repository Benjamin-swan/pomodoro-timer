// Web Worker for handling timer ticks
// Browser throttling often impacts 'setInterval' when tabs are in the background.
// Workers run on a separate thread and are generally immune to this throttling.

let timerId: ReturnType<typeof setInterval> | null = null;

self.onmessage = (e: MessageEvent) => {
    if (e.data === 'START') {
        if (!timerId) {
            timerId = setInterval(() => {
                self.postMessage('TICK');
            }, 1000);
        }
    } else if (e.data === 'STOP') {
        if (timerId) {
            clearInterval(timerId);
            timerId = null;
        }
    }
};
