import { fetchNbaGames, fetchNflGames } from './balldontlie.mjs';
import { fetchKboBoxScore, fetchKboScoreboard } from './kbo.mjs';
import { fetchTeamNews } from './news.mjs';
import { transformNbaGames, transformNflGames } from './transformers.mjs';

function buildLastUpdated() {
  return new Intl.DateTimeFormat('ko-KR', {
    timeZone: 'Asia/Seoul',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date());
}

export async function buildScoreboardPayload(apiKey = process.env.BALLDONTLIE_API_KEY) {
  try {
    const tasks = [];

    if (apiKey) {
      tasks.push(
        Promise.all([fetchNbaGames(apiKey), fetchNflGames(apiKey)]).then(([nbaPayload, nflPayload]) => [
          ...transformNbaGames(nbaPayload),
          ...transformNflGames(nflPayload),
        ]),
      );
    }

    tasks.push(fetchKboScoreboard());

    const settled = await Promise.allSettled(tasks);
    const matches = settled.flatMap((result) => (result.status === 'fulfilled' ? result.value : []));
    const hasBallDontLie = Boolean(apiKey) && settled[0]?.status === 'fulfilled';
    const hasBallDontLieMatches = matches.some((match) => match.league === 'NBA' || match.league === 'NFL');
    const hasKbo = settled.some(
      (result) => result.status === 'fulfilled' && result.value.some((match) => match.league === 'KBO'),
    );
    const failures = settled.filter((result) => result.status === 'rejected');
    const messageParts = [];

    if (hasBallDontLieMatches) {
      messageParts.push('NBA/NFL 실데이터 연결 완료');
    } else if (hasBallDontLie) {
      messageParts.push('NBA/NFL 현재 일정 없음');
    } else if (!apiKey) {
      messageParts.push('NBA/NFL은 API 키가 없어 비활성화됨');
    }

    if (hasKbo) {
      messageParts.push('KBO 공식 스코어보드 실시간 반영');
    }

    if (failures.length > 0) {
      messageParts.push('일부 소스는 일시적으로 불안정할 수 있음');
    }

    return {
      statusCode: 200,
      payload: {
        matches,
        lastUpdated: buildLastUpdated(),
        source: matches.length > 0 ? 'live' : 'demo',
        message: messageParts.join(' · ') || '표시할 실시간 데이터가 없습니다.',
      },
    };
  } catch (error) {
    return {
      statusCode: 502,
      payload: {
        matches: [],
        lastUpdated: null,
        source: 'demo',
        message: error instanceof Error ? error.message : '실데이터 요청 중 오류가 발생했습니다.',
      },
    };
  }
}

export async function buildTeamNewsPayload({ team, league = '', query = '' }) {
  if (!team) {
    return {
      statusCode: 400,
      payload: {
        articles: [],
        message: 'team 파라미터가 필요합니다.',
      },
    };
  }

  try {
    const articles = await fetchTeamNews(team, league, query);
    return {
      statusCode: 200,
      payload: {
        articles,
        message: articles.length > 0 ? '팀 뉴스 기사를 불러왔습니다.' : '표시할 뉴스가 없습니다.',
      },
    };
  } catch (error) {
    return {
      statusCode: 502,
      payload: {
        articles: [],
        message: error instanceof Error ? error.message : '뉴스 요청 중 오류가 발생했습니다.',
      },
    };
  }
}

export async function buildKboBoxScorePayload({ gameId, seasonId = '', seriesId = '0', gameDate = '' }) {
  if (!gameId) {
    return {
      statusCode: 400,
      payload: {
        boxScore: null,
        message: 'gameId 파라미터가 필요합니다.',
      },
    };
  }

  try {
    const boxScore = await fetchKboBoxScore({
      gameId,
      seasonId,
      seriesId,
      gameDate,
    });

    return {
      statusCode: 200,
      payload: {
        boxScore,
        message: boxScore ? 'KBO 박스스코어를 불러왔습니다.' : '표시할 KBO 박스스코어가 없습니다.',
      },
    };
  } catch (error) {
    return {
      statusCode: 502,
      payload: {
        boxScore: null,
        message: error instanceof Error ? error.message : 'KBO 박스스코어 요청 중 오류가 발생했습니다.',
      },
    };
  }
}
