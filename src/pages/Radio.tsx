import { useEffect, useRef, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useRadioStore } from '../stores/radioStore';
import { aiDJ } from '../lib/dj';
import { createTrack, searchYouTube } from '../lib/youtube';
import { Chat } from '../components/Chat';
import type { Station } from '../types';
import styles from './Radio.module.css';

declare global {
  interface Window {
    YT: {
      Player: new (elementId: string, config: any) => YT.Player;
      PlayerState: {
        PLAYING: number;
        PAUSED: number;
        ENDED: number;
      };
    };
  }
}

declare namespace YT {
  class Player {
    constructor(elementId: string, config: any);
    loadVideoById(videoId: string): void;
    playVideo(): void;
    pauseVideo(): void;
    stopVideo(): void;
    setVolume(volume: number): void;
    getPlayerState(): number;
    getDuration(): number;
    getCurrentTime(): number;
    destroy(): void;
  }
}

const DEMO_STATIONS: Record<string, Station> = {
  '1': {
    id: '1',
    name: 'Lofi Beats',
    genre: ['lofi', 'chill'],
    description: 'Relaxing beats to study, work and chill',
    owner_id: 'demo',
    is_public: true,
    created_at: new Date().toISOString(),
    listener_count: 142,
  },
  '2': {
    id: '2',
    name: 'Pop Hits',
    genre: ['pop', 'top40'],
    description: 'As melhores músicas pop do momento',
    owner_id: 'demo',
    is_public: true,
    created_at: new Date().toISOString(),
    listener_count: 89,
  },
  '3': {
    id: '3',
    name: 'Rock Clássico',
    genre: ['rock', 'classic'],
    description: 'O melhor do rock de todos os tempos',
    owner_id: 'demo',
    is_public: true,
    created_at: new Date().toISOString(),
    listener_count: 67,
  },
  '4': {
    id: '4',
    name: 'Eletrônica FM',
    genre: ['electronic', 'edm'],
    description: 'EDM, house, techno e mais',
    owner_id: 'demo',
    is_public: true,
    created_at: new Date().toISOString(),
    listener_count: 156,
  },
  '5': {
    id: '5',
    name: 'Samba & MPB',
    genre: ['samba', 'mpb'],
    description: 'O melhor da música brasileira',
    owner_id: 'demo',
    is_public: true,
    created_at: new Date().toISOString(),
    listener_count: 234,
  },
  '6': {
    id: '6',
    name: 'Hip Hop Nation',
    genre: ['hip-hop', 'rap'],
    description: 'As mais quentes do rap e hip hop',
    owner_id: 'demo',
    is_public: true,
    created_at: new Date().toISOString(),
    listener_count: 98,
  },
};

export function Radio() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const playerRef = useRef<YT.Player | null>(null);
  
  const [station, setStation] = useState<Station | null>(null);
  const [currentVideoId, setCurrentVideoId] = useState<string | null>(null);
  const [isPlayerReady, setIsPlayerReady] = useState(false);
  const [showChat, setShowChat] = useState(true);
  const [showQueue, setShowQueue] = useState(false);
  const [requestQuery, setRequestQuery] = useState('');
  const [searchResults, setSearchResults] = useState<YouTubeSearchResult[]>([]);
  const [liked, setLiked] = useState(false);
  const [disliked, setDisliked] = useState(false);
  const [likes, setLikes] = useState(0);
  const [dislikes, setDislikes] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  
  const { 
    currentTrack, 
    volume, 
    queue,
    setCurrentTrack, 
    addToQueue,
    setIsLoading,
    setVolume,
  } = useRadioStore();

  interface YouTubeSearchResult {
    videoId: string;
    title: string;
    authorName: string;
    thumbnail: string;
  }

  const playNextTrack = useCallback(async () => {
    setIsLoading(true);
    
    try {
      const suggestion = await aiDJ.getNextTrackPrompt(
        currentTrack?.title || 'init',
        station?.genre || ['pop'],
        queue.length
      );
      
      const results = await searchYouTube(suggestion);
      
      if (results.length > 0) {
        const result = results[0];
        
        const track = createTrack(
          result.videoId,
          result.title,
          result.authorName,
          result.thumbnail,
          0
        );
        track.station_id = id || '';
        
        setCurrentTrack(track);
        setLikes(track.likes);
        setDislikes(track.dislikes);
        setLiked(false);
        setDisliked(false);
        setCurrentVideoId(result.videoId);
        
        if (playerRef.current && isPlayerReady) {
          playerRef.current.loadVideoById(result.videoId);
          setIsPlaying(true);
        }
      }
    } catch (e) {
      console.error('Error playing track:', e);
    }
    
    setIsLoading(false);
  }, [currentTrack, station?.genre, queue.length, id, setCurrentTrack, setIsLoading, isPlayerReady]);

  useEffect(() => {
    if (id && DEMO_STATIONS[id]) {
      setStation(DEMO_STATIONS[id]);
    } else if (!id) {
      navigate('/');
    }
  }, [id, navigate]);

  useEffect(() => {
    const loadYouTubeAPI = () => {
      if ((window as any).YT) {
        onYouTubeAPIReady();
        return;
      }
      
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      const firstScriptTag = document.getElementsByTagName('script')[0];
      firstScriptTag.parentNode?.insertBefore(tag, firstScriptTag);
      
      (window as any).onYouTubeAPIReady = onYouTubeAPIReady;
    };
    
    const onYouTubeAPIReady = () => {
      playerRef.current = new (window as any).YT.Player('youtube-player', {
        height: '0',
        width: '0',
        playerVars: {
          autoplay: 1,
          controls: 0,
          disablekb: 1,
          fs: 0,
          modestbranding: 1,
          rel: 0,
          showinfo: 0,
          loop: 1,
          playlist: '',
        },
        events: {
          onReady: () => {
            setIsPlayerReady(true);
          },
          onStateChange: (event: any) => {
            if (event.data === (window as any).YT.PlayerState.PLAYING) {
              setIsPlaying(true);
            } else if (event.data === (window as any).YT.PlayerState.PAUSED) {
              setIsPlaying(false);
            } else if (event.data === (window as any).YT.PlayerState.ENDED) {
              playNextTrack();
            }
          },
        },
      });
    };
    
    loadYouTubeAPI();
    
    return () => {
      if (playerRef.current) {
        playerRef.current.destroy();
      }
    };
  }, []);

  useEffect(() => {
    if (isPlayerReady && station && !currentVideoId) {
      playNextTrack();
    }
  }, [isPlayerReady, station, currentVideoId, playNextTrack]);

  useEffect(() => {
    if (playerRef.current && isPlayerReady) {
      playerRef.current.setVolume(volume * 100);
    }
  }, [volume, isPlayerReady]);

  const handlePlayPause = () => {
    if (!playerRef.current || !isPlayerReady) return;
    
    const state = playerRef.current.getPlayerState();
    if (state === (window as any).YT.PlayerState.PLAYING) {
      playerRef.current.pauseVideo();
      setIsPlaying(false);
    } else {
      playerRef.current.playVideo();
      setIsPlaying(true);
    }
  };

  const handleSkip = () => {
    playNextTrack();
  };

  const handleLike = () => {
    if (!liked) {
      setLiked(true);
      setLikes(prev => prev + 1);
      if (disliked) {
        setDisliked(false);
        setDislikes(prev => prev - 1);
      }
    } else {
      setLiked(false);
      setLikes(prev => prev - 1);
    }
  };

  const handleDislike = () => {
    if (!disliked) {
      setDisliked(true);
      setDislikes(prev => prev + 1);
      if (liked) {
        setLiked(false);
        setLikes(prev => prev - 1);
      }
    } else {
      setDisliked(false);
      setDislikes(prev => prev - 1);
    }
  };

  const handleSearch = async () => {
    if (!requestQuery.trim()) return;
    const results = await searchYouTube(requestQuery);
    setSearchResults(results);
  };

  const handleRequest = (result: YouTubeSearchResult) => {
    const track = createTrack(
      result.videoId,
      result.title,
      result.authorName,
      result.thumbnail,
      0
    );
    track.station_id = id || '';
    addToQueue(track);
    setRequestQuery('');
    setSearchResults([]);
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setVolume(parseFloat(e.target.value));
  };

  if (!station) {
    return <div className={styles.loading}>Carregando...</div>;
  }

  return (
    <div className={styles.radio}>
      <div id="youtube-player" style={{ display: 'none' }}></div>
      
      <button className={styles.backBtn} onClick={() => navigate('/')}>
        ← Voltar
      </button>
      
      <div className={styles.mainContent}>
        <div className={styles.header}>
          <div className={styles.stationInfo}>
            <span className={styles.stationGenre}>
              {station.genre.join(' • ')}
            </span>
            <h1 className={styles.stationName}>{station.name}</h1>
            <p className={styles.stationDesc}>{station.description}</p>
          </div>
          
          <div className={styles.listeners}>
            <span className={styles.listenerIcon}>👤</span>
            <span>{station.listener_count} ouvintes online</span>
          </div>
        </div>
        
        <div className={styles.playerSection}>
          <div className={styles.artwork}>
            {currentTrack?.thumbnail ? (
              <img src={currentTrack.thumbnail} alt={currentTrack.title} />
            ) : (
              <div className={styles.artworkPlaceholder}>🎵</div>
            )}
            <div className={styles.waveform}>
              {[...Array(5)].map((_, i) => (
                <div 
                  key={i} 
                  className={`${styles.bar} ${isPlaying ? styles.playing : ''}`}
                  style={{ animationDelay: `${i * 0.1}s` }}
                />
              ))}
            </div>
          </div>
          
          <div className={styles.trackDetails}>
            <h2 className={styles.trackTitle}>{currentTrack?.title || 'Carregando...'}</h2>
            <p className={styles.trackArtist}>{currentTrack?.artist || 'Aguarde'}</p>
          </div>
          
          <div className={styles.controls}>
            <button 
              className={`${styles.controlBtn} ${disliked ? styles.active : ''}`}
              onClick={handleDislike}
              title="Não gostei"
            >
              👎
              {dislikes > 0 && <span className={styles.count}>{dislikes}</span>}
            </button>
            
            <button 
              className={`${styles.controlBtn} ${styles.playBtn}`} 
              onClick={handlePlayPause}
            >
              {isPlaying ? '⏸️' : '▶️'}
            </button>
            
            <button 
              className={styles.controlBtn}
              onClick={handleSkip}
              title="Pular"
            >
              ⏭️
            </button>
            
            <button 
              className={`${styles.controlBtn} ${liked ? styles.active : ''}`}
              onClick={handleLike}
              title="Gostei"
            >
              ❤️
              {likes > 0 && <span className={styles.count}>{likes}</span>}
            </button>
          </div>
          
          <div className={styles.volumeControl}>
            <span>{volume === 0 ? '🔇' : volume < 0.5 ? '🔉' : '🔊'}</span>
            <input 
              type="range" 
              min="0" 
              max="1" 
              step="0.01"
              value={volume}
              onChange={handleVolumeChange}
              className={styles.volumeSlider}
            />
          </div>
          
          <div className={styles.actions}>
            <button 
              className={`${styles.actionBtn} ${showChat ? styles.active : ''}`}
              onClick={() => { setShowChat(!showChat); setShowQueue(false); }}
            >
              💬 Chat
            </button>
            <button 
              className={`${styles.actionBtn} ${showQueue ? styles.active : ''}`}
              onClick={() => { setShowQueue(!showQueue); setShowChat(false); }}
            >
              📋 Fila ({queue.length})
            </button>
          </div>
          
          <div className={styles.requestSection}>
            <input
              type="text"
              placeholder="Pedir uma música..."
              value={requestQuery}
              onChange={(e) => setRequestQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              className={styles.requestInput}
            />
            {searchResults.length > 0 && (
              <div className={styles.searchResults}>
                {searchResults.map((result) => (
                  <button
                    key={result.videoId}
                    className={styles.searchResult}
                    onClick={() => handleRequest(result)}
                  >
                    <img src={result.thumbnail} alt="" />
                    <div>
                      <p className={styles.resultTitle}>{result.title}</p>
                      <p className={styles.resultArtist}>{result.authorName}</p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
      
      {showChat && (
        <div className={styles.chatPanel}>
          <Chat stationId={id || ''} />
        </div>
      )}
      
      {showQueue && (
        <div className={styles.queuePanel}>
          <h3>📋 Fila de Músicas</h3>
          {queue.length === 0 ? (
            <p className={styles.emptyQueue}>Nenhuma música na fila</p>
          ) : (
            <div className={styles.queueList}>
              {queue.map((track, index) => (
                <div key={track.id} className={styles.queueItem}>
                  <span className={styles.queueIndex}>{index + 1}</span>
                  <img src={track.thumbnail} alt="" />
                  <div className={styles.queueInfo}>
                    <p>{track.title}</p>
                    <p>{track.artist}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}