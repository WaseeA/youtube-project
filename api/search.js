export default async function handler(request, response) {
  const query = typeof request.query.q === 'string' ? request.query.q.trim() : '';
  const key = process.env.YOUTUBE_API_KEY;

  if (!key) {
    return response.status(500).json({ error: 'The server is missing YOUTUBE_API_KEY.' });
  }

  if (!query || query.length > 120) {
    return response.status(400).json({ error: 'Enter a search of up to 120 characters.' });
  }

  const url = new URL('https://www.googleapis.com/youtube/v3/search');
  url.search = new URLSearchParams({
    part: 'id',
    type: 'video',
    videoEmbeddable: 'true',
    maxResults: '1',
    q: query,
    key
  });

  try {
    const youtubeResponse = await fetch(url);
    const data = await youtubeResponse.json();
    const videoId = data.items?.[0]?.id?.videoId;

    if (!youtubeResponse.ok || !videoId) {
      return response.status(502).json({
        error: data.error?.message || 'No playable result found.'
      });
    }

    response.setHeader('Cache-Control', 'no-store');
    return response.status(200).json({ videoId });
  } catch {
    return response.status(502).json({ error: 'Could not reach YouTube.' });
  }
}
