const unavailable = () => new Error('AI chưa sẵn sàng. Vui lòng chọn lại ảnh để thử lại.');
const pollDelays = [2000, 3000, 4000, 5000, 6000, 7000, 8000, 8000, 8000, 8000];
const temporaryStatuses = new Set([502, 503, 504]);

function pause(ms, signal) {
    signal.throwIfAborted();
    return new Promise((resolve, reject) => {
        const timer = setTimeout(() => {
            signal.removeEventListener('abort', abort);
            resolve();
        }, ms);
        function abort() {
            clearTimeout(timer);
            reject(signal.reason);
        }
        signal.addEventListener('abort', abort, {once:true});
    });
}

async function waitForFood100(api, signal, onWarming) {
    const readiness = AbortSignal.any([signal, AbortSignal.timeout(75000)]);
    for (const delay of [0, ...pollDelays]) {
        if (delay) await pause(delay, readiness);
        let response;
        try {
            response = await fetch(api + '/health', {
                cache:'no-store',
                signal:AbortSignal.any([readiness, AbortSignal.timeout(7000)])
            });
        } catch (error) {
            readiness.throwIfAborted();
            if (!(error instanceof TypeError) && error.name !== 'TimeoutError') throw error;
        }
        if (response) {
            await response.body?.cancel();
            if (response.ok && response.headers.get('content-type')?.includes('application/json')) return;
            if (!response.ok && !temporaryStatuses.has(response.status)) throw unavailable();
        }
        if (!delay) onWarming();
    }
    throw unavailable();
}

export async function predictFood100(api, body, signal, onWarming, onReady) {
    const deadline = AbortSignal.any([signal, AbortSignal.timeout(115000)]);
    try {
        await waitForFood100(api, deadline, onWarming);
        deadline.throwIfAborted();
        onReady();
        const response = await fetch(api + '/predict', { method:'POST', body, signal:deadline });
        if (!response.ok) {
            await response.body?.cancel();
            if (temporaryStatuses.has(response.status)) throw unavailable();
            throw new Error('Không thể nhận diện ảnh (HTTP ' + response.status + ').');
        }
        return await response.json();
    } catch (error) {
        signal.throwIfAborted();
        if (deadline.aborted || error.name === 'TimeoutError' || error instanceof TypeError) throw unavailable();
        throw error;
    }
}
