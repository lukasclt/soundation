export interface Station {
  id: string;
  name: string;
  genre: string[];
  description: string;
  owner_id: string;
  is_public: boolean;
  created_at: string;
  listener_count: number;
}

export interface Track {
  id: string;
  station_id: string;
  youtube_id: string;
  title: string;
  artist: string;
  thumbnail: string;
  duration: number;
  played_at: string;
  likes: number;
  dislikes: number;
}

export interface ChatMessage {
  id: string;
  station_id: string;
  user_id: string;
  username: string;
  content: string;
  created_at: string;
}

export interface User {
  id: string;
  username: string;
  avatar_url: string;
}

export interface SongRequest {
  id: string;
  station_id: string;
  user_id: string;
  youtube_id?: string;
  title: string;
  artist: string;
  status: 'pending' | 'playing' | 'completed' | 'rejected';
  created_at: string;
}

export interface RadioState {
  currentStation: Station | null;
  currentTrack: Track | null;
  queue: Track[];
  isPlaying: boolean;
  volume: number;
  isLoading: boolean;
}

export interface ChatState {
  messages: ChatMessage[];
  isConnected: boolean;
}