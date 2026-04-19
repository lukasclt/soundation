import ytdl from 'ytdl-core';

export interface YouTubeSearchResult {
  videoId: string;
  title: string;
  authorName: string;
  thumbnail: string;
  duration: string;
}

const SAMPLE_VIDEOS: Record<string, YouTubeSearchResult[]> = {
  lofi: [
    { videoId: 'jfKfPfyJRdk', title: 'lofi hip hop radio - beats to relax/study to', authorName: 'Lofi Girl', thumbnail: 'https://i.ytimg.com/vi/jfKfPfyJRdk/mqdefault.jpg', duration: '0:00' },
    { videoId: '5qap5aO4i9A', title: 'lofi hip hop radio - beats to sleep/chill to', authorName: 'Lofi Girl', thumbnail: 'https://i.ytimg.com/vi/5qap5aO4i9A/mqdefault.jpg', duration: '0:00' },
    { videoId: 'aqz-KE-bpKQ', title: 'Lofi Hip Hop Radio - Beats to Study/Relax', authorName: 'Lofi Girl', thumbnail: 'https://i.ytimg.com/vi/aqz-KE-bpKQ/mqdefault.jpg', duration: '0:00' },
  ],
  pop: [
    { videoId: 'JGwWNGJdvx8', title: 'Ed Sheeran - Shape of You', authorName: 'Ed Sheeran', thumbnail: 'https://i.ytimg.com/vi/JGwWNGJdvx8/mqdefault.jpg', duration: '3:53' },
    { videoId: '4NRXx6U8ABQ', title: 'The Weeknd - Blinding Lights', authorName: 'The Weeknd', thumbnail: 'https://i.ytimg.com/vi/4NRXx6U8ABQ/mqdefault.jpg', duration: '3:20' },
    { videoId: 'hT_nvWreIhg', title: 'Katy Perry - Firework', authorName: 'Katy Perry', thumbnail: 'https://i.ytimg.com/vi/hT_nvWreIhg/mqdefault.jpg', duration: '4:01' },
  ],
  rock: [
    { videoId: '6J1Y0gD3Q2M', title: 'AC/DC - Back in Black', authorName: 'AC/DC', thumbnail: 'https://i.ytimg.com/vi/6J1Y0gD3Q2M/mqdefault.jpg', duration: '4:14' },
    { videoId: 'tAGnKpE4PCI', title: 'Metallica - Enter Sandman', authorName: 'Metallica', thumbnail: 'https://i.ytimg.com/vi/tAGnKpE4PCI/mqdefault.jpg', duration: '5:02' },
    { videoId: 'fJ9rUzIMcZQ', title: 'Queen - Bohemian Rhapsody', authorName: 'Queen', thumbnail: 'https://i.ytimg.com/vi/fJ9rUzIMcZQ/mqdefault.jpg', duration: '5:55' },
  ],
  electronic: [
    { videoId: 'a28DQDvgheY', title: 'David Guetta - Titanium ft. Sia', authorName: 'David Guetta', thumbnail: 'https://i.ytimg.com/vi/a28DQDvgheY/mqdefault.jpg', duration: '4:05' },
    { videoId: '1y6SmkhBlDf', title: 'Avicii - Levels', authorName: 'Avicii', thumbnail: 'https://i.ytimg.com/vi/1y6SmkhBlDf/mqdefault.jpg', duration: '3:19' },
    { videoId: 'gC7x60OA6Qs', title: 'Deadmau5 - Strobe', authorName: 'Deadmau5', thumbnail: 'https://i.ytimg.com/vi/gC7x60OA6Qs/mqdefault.jpg', duration: '10:33' },
  ],
  samba: [
    { videoId: 'q5uMO0N-krI', title: 'Cartola - As Rosas Não Falam', authorName: 'Cartola', thumbnail: 'https://i.ytimg.com/vi/q5uMO0N-krI/mqdefault.jpg', duration: '3:13' },
    { videoId: '6g1kPvWjP5w', title: 'Roberto Carlos - Afoxé', authorName: 'Roberto Carlos', thumbnail: 'https://i.ytimg.com/vi/6g1kPvWjP5w/mqdefault.jpg', duration: '2:32' },
  ],
  mpb: [
    { videoId: 'iR9p6Vhl6M0', title: 'Tom Jobim - Wave', authorName: 'Tom Jobim', thumbnail: 'https://i.ytimg.com/vi/iR9p6Vhl6M0/mqdefault.jpg', duration: '3:05' },
    { videoId: '9dlB6bu0A9Y', title: 'Tom Jobim - Águas de Março', authorName: 'Tom Jobim', thumbnail: 'https://i.ytimg.com/vi/9dlB6bu0A9Y/mqdefault.jpg', duration: '3:52' },
  ],
  hiphop: [
    { videoId: 'vf1psSig6Xg', title: 'Drake - God\'s Plan', authorName: 'Drake', thumbnail: 'https://i.ytimg.com/vi/vf1psSig6Xg/mqdefault.jpg', duration: '5:57' },
    { videoId: 'YQHsXMglC9A', title: 'Adele - Hello', authorName: 'Adele', thumbnail: 'https://i.ytimg.com/vi/YQHsXMglC9A/mqdefault.jpg', duration: '6:07' },
  ],
  default: [
    { videoId: 'JGwWNGJdvx8', title: 'Ed Sheeran - Shape of You', authorName: 'Ed Sheeran', thumbnail: 'https://i.ytimg.com/vi/JGwWNGJdvx8/mqdefault.jpg', duration: '3:53' },
    { videoId: '4NRXx6U8ABQ', title: 'The Weeknd - Blinding Lights', authorName: 'The Weeknd', thumbnail: 'https://i.ytimg.com/vi/4NRXx6U8ABQ/mqdefault.jpg', duration: '3:20' },
    { videoId: '5qap5aO4i9A', title: 'Lofi hip hop radio', authorName: 'Lofi Girl', thumbnail: 'https://i.ytimg.com/vi/5qap5aO4i9A/mqdefault.jpg', duration: '0:00' },
  ],
};

export async function searchYouTube(query: string): Promise<YouTubeSearchResult[]> {
  try {
    const searchTerm = query.toLowerCase();
    
    for (const [key, videos] of Object.entries(SAMPLE_VIDEOS)) {
      if (searchTerm.includes(key)) {
        return videos;
      }
    }
    
    const results = await ytdl.getBasicInfo(`ytsearch3:${query}`);
    if (results.videoDetails) {
      return [{
        videoId: results.videoDetails.videoId,
        title: results.videoDetails.title,
        authorName: results.videoDetails.author?.name || 'Unknown',
        thumbnail: results.videoDetails.thumbnails?.[0]?.url || '',
        duration: results.videoDetails.lengthSeconds ? formatDuration(parseInt(results.videoDetails.lengthSeconds)) : '0:00',
      }];
    }
  } catch (e) {
    console.error('YouTube search error:', e);
  }
  
  return SAMPLE_VIDEOS.default;
}

export interface AudioStreamResult {
  audioUrl: string;
  title: string;
  authorName: string;
  thumbnail: string;
  duration: number;
}

export async function getAudioStream(youtubeId: string): Promise<AudioStreamResult | null> {
  try {
    const info = await ytdl.getInfo(youtubeId);
    const audioFormats = ytdl.filterFormats(info.formats, 'audioonly');
    
    if (audioFormats.length === 0) {
      console.error('No audio format found');
      return null;
    }

    const format = audioFormats[0];
    return {
      audioUrl: format.url,
      title: info.videoDetails.title,
      authorName: info.videoDetails.author?.name || 'Unknown',
      thumbnail: info.videoDetails.thumbnails?.[0]?.url || '',
      duration: parseInt(info.videoDetails.lengthSeconds) || 0,
    };
  } catch (e) {
    console.error('YouTube audio error:', e);
    return null;
  }
}

export function createTrack(youtubeId: string, title: string, artist: string, thumbnail: string, duration: number) {
  return {
    id: `track_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    station_id: '',
    youtube_id: youtubeId,
    title,
    artist,
    thumbnail,
    duration,
    played_at: new Date().toISOString(),
    likes: 0,
    dislikes: 0,
  };
}

function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function getRandomTrackFromGenre(genres: string[]): YouTubeSearchResult {
  for (const genre of genres) {
    const lower = genre.toLowerCase();
    if (SAMPLE_VIDEOS[lower]) {
      const videos = SAMPLE_VIDEOS[lower];
      return videos[Math.floor(Math.random() * videos.length)];
    }
  }
  return SAMPLE_VIDEOS.default[Math.floor(Math.random() * SAMPLE_VIDEOS.default.length)];
}