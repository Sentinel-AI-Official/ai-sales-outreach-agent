import { useState, useCallback, useRef } from 'react';

export function useAgent() {
  const [status, setStatus] = useState('idle'); // idle | running | done | error
  const [toolCalls, setToolCalls] = useState([]);
  const [emailResult, setEmailResult] = useState(null);
  const [error, setError] = useState(null);
  const eventSourceRef = useRef(null);

  const run = useCallback((formData) => {
    // Close any existing connection
    eventSourceRef.current?.close();

    setStatus('running');
    setToolCalls([]);
    setEmailResult(null);
    setError(null);

    // Use POST via fetch + ReadableStream since EventSource only supports GET
    const controller = new AbortController();

    fetch('/api/run-agent', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData),
      signal: controller.signal,
    }).then(async (res) => {
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error ?? `Server error ${res.status}`);
        setStatus('error');
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop(); // keep incomplete line

        let eventType = null;
        for (const line of lines) {
          if (line.startsWith('event: ')) {
            eventType = line.slice(7).trim();
          } else if (line.startsWith('data: ') && eventType) {
            try {
              const payload = JSON.parse(line.slice(6));
              handleEvent(eventType, payload);
            } catch {
              // ignore malformed lines
            }
            eventType = null;
          }
        }
      }
    }).catch((err) => {
      if (err.name !== 'AbortError') {
        setError(err.message);
        setStatus('error');
      }
    });

    eventSourceRef.current = { close: () => controller.abort() };
  }, []);

  function handleEvent(event, payload) {
    switch (event) {
      case 'tool_call':
        setToolCalls((prev) => [
          ...prev,
          { tool: payload.tool, input: payload.input, id: payload.id, status: 'running', result: null, timestamp: Date.now() },
        ]);
        break;

      case 'tool_result':
        setToolCalls((prev) =>
          prev.map((tc) =>
            tc.id === payload.id || (tc.tool === payload.tool && tc.status === 'running')
              ? { ...tc, status: 'done', result: payload.result }
              : tc
          )
        );
        break;

      case 'done':
        setEmailResult(payload.email);
        setStatus('done');
        break;

      case 'error':
        setError(payload.message);
        setStatus('error');
        break;
    }
  }

  const reset = useCallback(() => {
    eventSourceRef.current?.close();
    setStatus('idle');
    setToolCalls([]);
    setEmailResult(null);
    setError(null);
  }, []);

  return { status, toolCalls, emailResult, error, run, reset };
}
