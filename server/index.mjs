import { createServer } from 'node:http';
import { buildScoreboardPayload, buildTeamNewsPayload } from './core.mjs';

const PORT = Number(process.env.PORT || 8787);

function sendJson(response, statusCode, payload) {
  response.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
  });
  response.end(JSON.stringify(payload));
}

async function handleScoreboard(response) {
  const { statusCode, payload } = await buildScoreboardPayload(process.env.BALLDONTLIE_API_KEY);
  sendJson(response, statusCode, payload);
}

async function handleTeamNews(requestUrl, response) {
  const { statusCode, payload } = await buildTeamNewsPayload({
    team: requestUrl.searchParams.get('team'),
    league: requestUrl.searchParams.get('league') ?? '',
    query: requestUrl.searchParams.get('query') ?? '',
  });
  sendJson(response, statusCode, payload);
}

const server = createServer(async (request, response) => {
  const requestUrl = new URL(request.url ?? '/', `http://${request.headers.host}`);

  if (request.method === 'OPTIONS') {
    response.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET,OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    });
    response.end();
    return;
  }

  if (request.method === 'GET' && requestUrl.pathname === '/api/scoreboard') {
    await handleScoreboard(response);
    return;
  }

  if (request.method === 'GET' && requestUrl.pathname === '/api/team-news') {
    await handleTeamNews(requestUrl, response);
    return;
  }

  sendJson(response, 404, { message: 'Not found' });
});

server.listen(PORT, () => {
  console.log(`Scoreboard API listening on http://localhost:${PORT}`);
});
