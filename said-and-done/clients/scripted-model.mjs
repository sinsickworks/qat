// A model that is a script. It speaks the three protocols that the agent
// programs speak, so the real programs can be tested without an account:
// the program, its tools, its hooks and the files are real, only the words are ours.
//
//   POST /v1/messages                           Anthropic Messages, streamed   (Claude Code)
//   POST /v1/responses                          OpenAI Responses, streamed     (Codex)
//   POST /v1beta/models/…:streamGenerateContent Gemini, streamed               (Gemini CLI)
//
// A script is a list of steps: {tool: {…}} calls a tool, {say: "…"} answers.

import http from 'node:http';

export async function scriptedModel(script) {
  const seen = [];
  let step = 0;
  const server = http.createServer(async (request, response) => {
    let body = '';
    for await (const part of request) body += part;
    const url = new URL(request.url, 'http://localhost');
    let data = {};
    try {
      data = JSON.parse(body || '{}');
    } catch {
      /* not JSON, not for us */
    }
    seen.push({ method: request.method, path: url.pathname, body: data });
    const answer = protocols.find(({ matches }) => request.method === 'POST' && matches(url.pathname));
    if (!answer || answer.aside?.(data)) {
      response.writeHead(answer ? 200 : 404, { 'content-type': 'application/json' });
      response.end(JSON.stringify(answer ? answer.asideAnswer(data) : { error: { message: 'not in the script' } }));
      return;
    }
    const next = script[Math.min(step, script.length - 1)];
    step++;
    response.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-cache' });
    for (const event of answer.events(next, step, data)) response.write(answer.line(event));
    response.end(answer.last ?? '');
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  return {
    url: `http://127.0.0.1:${server.address().port}`,
    seen,
    steps: () => step,
    close: () => new Promise((resolve) => server.close(resolve)),
  };
}

const usage = { input_tokens: 10, output_tokens: 10 };

const protocols = [
  {
    matches: (path) => path.endsWith('/v1/messages'),
    // Titles, summaries and other small questions come without the tools of the agent.
    aside: (data) => !data.tools?.length,
    asideAnswer: (data) => ({
      id: 'msg_aside', type: 'message', role: 'assistant', model: data.model, content: [{ type: 'text', text: '{"title":"test"}' }],
      stop_reason: 'end_turn', stop_sequence: null, usage,
    }),
    line: (event) => `event: ${event.type}\ndata: ${JSON.stringify(event)}\n\n`,
    *events(next, step, data) {
      yield { type: 'message_start', message: { id: `msg_${step}`, type: 'message', role: 'assistant', model: data.model, content: [], stop_reason: null, stop_sequence: null, usage } };
      if (next.tool) {
        yield { type: 'content_block_start', index: 0, content_block: { type: 'tool_use', id: `toolu_${step}`, name: next.tool.name, input: {} } };
        yield { type: 'content_block_delta', index: 0, delta: { type: 'input_json_delta', partial_json: JSON.stringify(next.tool.input) } };
      } else {
        yield { type: 'content_block_start', index: 0, content_block: { type: 'text', text: '' } };
        yield { type: 'content_block_delta', index: 0, delta: { type: 'text_delta', text: next.say } };
      }
      yield { type: 'content_block_stop', index: 0 };
      yield { type: 'message_delta', delta: { stop_reason: next.tool ? 'tool_use' : 'end_turn', stop_sequence: null }, usage: { output_tokens: 10 } };
      yield { type: 'message_stop' };
    },
  },
  {
    matches: (path) => path.endsWith('/responses'),
    line: (event) => `event: ${event.type}\ndata: ${JSON.stringify(event)}\n\n`,
    *events(next, step, data) {
      const id = `resp_${step}`;
      const response = { id, object: 'response', created_at: 1, model: data.model, status: 'in_progress', output: [] };
      const item = next.tool
        ? { type: 'function_call', id: `fc_${step}`, call_id: `call_${step}`, name: next.tool.name, arguments: JSON.stringify(next.tool.input), status: 'completed' }
        : { type: 'message', id: `msg_${step}`, role: 'assistant', status: 'completed', content: [{ type: 'output_text', text: next.say, annotations: [] }] };
      yield { type: 'response.created', response };
      yield { type: 'response.output_item.added', output_index: 0, item: { ...item, ...(next.tool ? { arguments: '' } : { content: [] }), status: 'in_progress' } };
      if (!next.tool) yield { type: 'response.output_text.delta', item_id: item.id, output_index: 0, content_index: 0, delta: next.say };
      yield { type: 'response.output_item.done', output_index: 0, item };
      yield {
        type: 'response.completed',
        response: { ...response, status: 'completed', output: [item], usage: { ...usage, total_tokens: 20, input_tokens_details: { cached_tokens: 0 }, output_tokens_details: { reasoning_tokens: 0 } } },
      };
    },
  },
  {
    matches: (path) => /:(streamGenerateContent|generateContent)$/.test(path),
    aside: (data) => !data.tools?.length,
    asideAnswer: () => ({ candidates: [{ content: { role: 'model', parts: [{ text: '{"next_speaker":"user","reasoning":"done"}' }] }, finishReason: 'STOP', index: 0 }] }),
    line: (event) => `data: ${JSON.stringify(event)}\r\n\r\n`,
    *events(next) {
      const part = next.tool ? { functionCall: { name: next.tool.name, args: next.tool.input } } : { text: next.say };
      yield {
        candidates: [{ content: { role: 'model', parts: [part] }, finishReason: 'STOP', index: 0 }],
        usageMetadata: { promptTokenCount: 10, candidatesTokenCount: 10, totalTokenCount: 20 },
      };
    },
  },
];
