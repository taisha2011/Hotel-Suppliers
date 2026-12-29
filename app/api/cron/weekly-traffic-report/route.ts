export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

type DailyTraffic = {
  timestamp: string;
  pageviews?: number;
  visitors?: number;
};

type AnalyticsResponse<T> = {
  data?: T;
  error?: { message?: string };
};

const dayMs = 24 * 60 * 60 * 1000;

function previousUtcWeek(now = new Date()) {
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const daysSinceMonday = (now.getUTCDay() + 6) % 7;
  const thisMonday = today - daysSinceMonday * dayMs;
  const lastMonday = new Date(thisMonday - 7 * dayMs);
  const lastSunday = new Date(thisMonday - dayMs);

  return {
    since: lastMonday.toISOString().slice(0, 10),
    until: lastSunday.toISOString().slice(0, 10),
    start: lastMonday,
  };
}

function dateLabel(value: string) {
  return new Intl.DateTimeFormat('zh-CN', {
    timeZone: 'UTC',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date(`${value}T00:00:00Z`));
}

function number(value: number | undefined) {
  return new Intl.NumberFormat('zh-CN').format(value ?? 0);
}

async function queryAnalytics<T>(path: string, params: URLSearchParams) {
  const token = process.env.VERCEL_ANALYTICS_TOKEN;
  if (!token) throw new Error('Vercel analytics access token is not configured');

  const response = await fetch(`https://api.vercel.com/v1/query/web-analytics/visits/${path}?${params}`, {
    headers: {Authorization: `Bearer ${token}`},
    cache: 'no-store',
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) {
    console.error('Vercel Analytics API returned', response.status);
    throw new Error('Vercel Analytics query failed');
  }
  return (await response.json()) as AnalyticsResponse<T>;
}

export async function GET(request: Request) {
  const cronSecret = process.env.CRON_SECRET;
  const projectId = process.env.VERCEL_ANALYTICS_PROJECT_ID;
  const recipient = process.env.ANALYTICS_REPORT_TO_EMAIL;
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.INQUIRY_FROM_EMAIL;
  const token = process.env.VERCEL_ANALYTICS_TOKEN;
  if (!cronSecret || !projectId || !recipient || !apiKey || !from || !token) {
    return Response.json({sent: false, configured: false});
  }
  if (!cronSecret || request.headers.get('authorization') !== `Bearer ${cronSecret}`) {
    return Response.json({error: 'Unauthorized'}, {status: 401});
  }

  try {
    const {since, until, start} = previousUtcWeek();
    const common = new URLSearchParams({projectId, since, until});
    const teamId = process.env.VERCEL_ANALYTICS_TEAM_ID;
    const teamSlug = process.env.VERCEL_ANALYTICS_TEAM_SLUG;
    if (teamId) common.set('teamId', teamId);
    else if (teamSlug) common.set('slug', teamSlug);

    const dailyParams = new URLSearchParams(common);
    dailyParams.set('by', 'day');
    dailyParams.set('filter', "environment eq 'production'");
    const totalParams = new URLSearchParams(common);
    totalParams.set('filter', "environment eq 'production'");

    const [dailyResponse, totalResponse] = await Promise.all([
      queryAnalytics<DailyTraffic[]>('aggregate', dailyParams),
      queryAnalytics<{pageviews?: number; visitors?: number}>('count', totalParams),
    ]);

    const dailyRows = new Map(
      (dailyResponse.data ?? []).map((row) => [row.timestamp.slice(0, 10), row]),
    );
    const daily = Array.from({length: 7}, (_, index) => {
      const date = new Date(start.getTime() + index * dayMs).toISOString().slice(0, 10);
      return {date, ...(dailyRows.get(date) ?? {pageviews: 0, visitors: 0})};
    });
    const total = totalResponse.data ?? {};
    const dailyPageviews = daily.reduce((sum, row) => sum + (row.pageviews ?? 0), 0);
    const rowsText = daily
      .map((row) => `${dateLabel(row.date)}：访客 ${number(row.visitors)}，浏览量 ${number(row.pageviews)}`)
      .join('\n');
    const rowsHtml = daily
      .map((row) => `<tr><td style="padding:8px;border-bottom:1px solid #e5e7eb">${dateLabel(row.date)}</td><td style="padding:8px;border-bottom:1px solid #e5e7eb;text-align:right">${number(row.visitors)}</td><td style="padding:8px;border-bottom:1px solid #e5e7eb;text-align:right">${number(row.pageviews)}</td></tr>`)
      .join('');
    const subject = `WJ Stay 网站周访问报告（${since} 至 ${until} UTC）`;
    const text = [
      'WJ Stay 网站周访问报告',
      `统计周期（UTC）：${since} 至 ${until}`,
      '',
      '每日访问：',
      rowsText,
      '',
      `本周独立访客：${number(total.visitors)}`,
      `本周页面浏览量：${number(total.pageviews ?? dailyPageviews)}`,
      '',
      '访客数按每日去重；本周独立访客为整周去重，不能将每日访客相加代替。',
    ].join('\n');
    const html = `<h1>WJ Stay 网站周访问报告</h1><p>统计周期（UTC）：${since} 至 ${until}</p><table style="border-collapse:collapse;width:100%"><thead><tr><th style="padding:8px;text-align:left">日期</th><th style="padding:8px;text-align:right">每日访客</th><th style="padding:8px;text-align:right">页面浏览量</th></tr></thead><tbody>${rowsHtml}</tbody></table><p><strong>本周独立访客：</strong>${number(total.visitors)}<br/><strong>本周页面浏览量：</strong>${number(total.pageviews ?? dailyPageviews)}</p><p style="color:#52616a">每日访客按天去重；本周独立访客为整周去重，不能将每日访客相加代替。</p>`;

    const emailResponse = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({from, to: [recipient], subject, text, html}),
      signal: AbortSignal.timeout(15_000),
    });
    if (!emailResponse.ok) {
      console.error('Resend weekly analytics email returned', emailResponse.status);
      return Response.json({error: 'Report email could not be sent'}, {status: 502});
    }

    return Response.json({sent: true, since, until});
  } catch (error) {
    console.error('Weekly analytics report failed', error instanceof Error ? error.message : 'Unknown error');
    return Response.json({error: 'Report generation failed'}, {status: 502});
  }
}
