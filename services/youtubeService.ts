import { YouTubeSearchResult, YouTubeVideoStats, YouTubeChannelStats, ViralVideoResult } from '../types';

const BASE_URL = 'https://www.googleapis.com/youtube/v3';

/**
 * Calculates the RFC 3339 formatted date string for X days ago.
 */
const getPublishedAfterDate = (days: number): string => {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date.toISOString(); // Returns format like 2023-10-27T10:00:00.000Z
};

/**
 * Parses YouTube ISO 8601 duration (e.g. PT1H2M10S) into seconds.
 */
const parseDuration = (duration: string): number => {
  const match = duration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!match) return 0;
  
  const hours = parseInt(match[1] || '0', 10);
  const minutes = parseInt(match[2] || '0', 10);
  const seconds = parseInt(match[3] || '0', 10);
  
  return (hours * 3600) + (minutes * 60) + seconds;
};

/**
 * Fetches viral videos for a single keyword.
 */
const fetchVideosForKeyword = async (
  apiKey: string,
  keyword: string,
  publishedAfter: string,
  maxResults: number = 5
): Promise<ViralVideoResult[]> => {
  try {
    // 1. Search for videos
    const searchUrl = new URL(`${BASE_URL}/search`);
    searchUrl.searchParams.append('part', 'snippet');
    searchUrl.searchParams.append('q', keyword);
    searchUrl.searchParams.append('type', 'video');
    searchUrl.searchParams.append('order', 'viewCount');
    searchUrl.searchParams.append('publishedAfter', publishedAfter);
    searchUrl.searchParams.append('maxResults', maxResults.toString());
    searchUrl.searchParams.append('key', apiKey);

    const searchResponse = await fetch(searchUrl.toString());
    if (!searchResponse.ok) {
      throw new Error(`YouTube Search API Error: ${searchResponse.statusText}`);
    }
    const searchData = await searchResponse.json();
    const items = searchData.items as YouTubeSearchResult[];

    if (!items || items.length === 0) return [];

    const videoIds = items.map(item => item.id.videoId);
    const channelIds = items.map(item => item.snippet.channelId);

    // 2. Fetch Video Statistics (Views) AND ContentDetails (Duration)
    const videosUrl = new URL(`${BASE_URL}/videos`);
    videosUrl.searchParams.append('part', 'statistics,contentDetails');
    videosUrl.searchParams.append('id', videoIds.join(','));
    videosUrl.searchParams.append('key', apiKey);

    const videosResponse = await fetch(videosUrl.toString());
    const videosData = await videosResponse.json();
    
    // Map both statistics and contentDetails
    const videoDetailsMap = new Map<string, { stats: YouTubeVideoStats['statistics'], duration: string }>();
    (videosData.items as YouTubeVideoStats[]).forEach(v => {
      videoDetailsMap.set(v.id, { 
        stats: v.statistics, 
        duration: v.contentDetails.duration 
      });
    });

    // 3. Fetch Channel Statistics (Subscribers)
    const channelsUrl = new URL(`${BASE_URL}/channels`);
    channelsUrl.searchParams.append('part', 'statistics,snippet');
    channelsUrl.searchParams.append('id', channelIds.join(','));
    channelsUrl.searchParams.append('key', apiKey);

    const channelsResponse = await fetch(channelsUrl.toString());
    const channelsData = await channelsResponse.json();
    const channelMap = new Map<string, YouTubeChannelStats>();
    (channelsData.items as YouTubeChannelStats[]).forEach(c => {
      channelMap.set(c.id, c);
    });

    // 4. Merge Data and Apply Filters
    const results: ViralVideoResult[] = [];

    for (const item of items) {
      const videoId = item.id.videoId;
      const channelId = item.snippet.channelId;
      const videoDetails = videoDetailsMap.get(videoId);
      const channel = channelMap.get(channelId);

      if (videoDetails && channel) {
        const subscriberCount = parseInt(channel.statistics.subscriberCount || '0', 10);
        const durationInSeconds = parseDuration(videoDetails.duration);
        
        // FILTERS: 
        // 1. Small channels (< 3000 subs)
        // 2. Exclude Shorts (duration > 60 seconds)
        if (subscriberCount < 3000 && durationInSeconds > 60) {
          results.push({
            id: videoId,
            title: item.snippet.title,
            description: item.snippet.description,
            thumbnail: item.snippet.thumbnails.high?.url || item.snippet.thumbnails.medium?.url,
            videoUrl: `https://www.youtube.com/watch?v=${videoId}`,
            publishedAt: item.snippet.publishedAt,
            views: parseInt(videoDetails.stats.viewCount || '0', 10),
            likes: parseInt(videoDetails.stats.likeCount || '0', 10),
            channelTitle: channel.snippet.title,
            channelId: channelId,
            channelUrl: `https://www.youtube.com/channel/${channelId}`,
            channelAvatar: channel.snippet.thumbnails.default.url,
            subscribers: subscriberCount,
            keyword: keyword
          });
        }
      }
    }

    return results;

  } catch (error) {
    console.error(`Error fetching for keyword "${keyword}":`, error);
    return [];
  }
};

/**
 * Main orchestrator to fetch across multiple keywords
 */
export const findViralVideos = async (
  apiKey: string,
  keywords: string[],
  days: number
): Promise<{ results: ViralVideoResult[]; errors: string[] }> => {
  const publishedAfter = getPublishedAfterDate(days);
  let allResults: ViralVideoResult[] = [];
  const errors: string[] = [];

  // Parallel execution for keywords
  const promises = keywords.map(k => fetchVideosForKeyword(apiKey, k, publishedAfter));
  const responses = await Promise.allSettled(promises);

  responses.forEach((res, index) => {
    if (res.status === 'fulfilled') {
      allResults = [...allResults, ...res.value];
    } else {
      errors.push(`Failed to fetch for keyword: ${keywords[index]}`);
    }
  });

  // Sort by views descending
  allResults.sort((a, b) => b.views - a.views);

  return { results: allResults, errors };
};