import { useEffect, useRef, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Howl } from 'howler';
import { useRadioStore } from '../stores/radioStore';
import { aiDJ } from '../lib/dj';
import { getAudioStream, createTrack, searchYouTube } from '../lib/youtube';
import { Chat } from '../components/Chat';
import type { Station } from '../types';
import styles from './Radio.module.css';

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
  const audioRef = useRef<Howl | null>(null);
  const progressInterval = useRef<number | null>(null);
  
  const [station, setStation] = useState<Station | null>(null);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [showChat, setShowChat] = useState(true);
  const [showQueue, setShowQueue] = useState(false);
  const [requestQuery, setRequestQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [liked, setLiked] = useState(false);
  const [disliked, setDisliked] = useState(false);
  const [likes, setLikes] = useState(0);
  const [dislikes, setDislikes] = useState(0);
  
  const { 
    currentTrack, 
    isPlaying, 
    volume, 
    queue,
    setCurrentTrack, 
    setIsPlaying, 
    addToQueue,
    setIsLoading,
    setVolume,
  } = useRadioStore();
  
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
        const audio = await getAudioStream(result.videoId);
        
        if (audio) {
          const track = createTrack(
            result.videoId,
            result.title,
            result.authorName,
            result.thumbnail,
            audio.duration
          );
          track.station_id = id || '';
          
          setCurrentTrack(track);
          setLikes(track.likes);
          setDislikes(track.dislikes);
          setLiked(false);
          setDisliked(false);
          
          if (audioRef.current) {
            audioRef.current.unload();
          }
          
          audioRef.current = new Howl({
            src: [audio.audioUrl],
            html5: true,
            volume: volume,
            onload: () => {
              setDuration(audioRef.current?.duration() || 0);
            },
            onend: () => {
              playNextTrack();
            },
            onplay: () => {
              setIsPlaying(true);
              setProgress(0);
              progressInterval.current = window.setInterval(() => {
                setProgress(audioRef.current?.seek() || 0);
              }, 1000);
              aiDJ.announceTrack(track.title, track.artist);
            },
            onpause: () => {
              setIsPlaying(false);
              if (progressInterval.current) {
                clearInterval(progressInterval.current);
              }
            },
            onstop: () => {
              setIsPlaying(false);
              if (progressInterval.current) {
                clearInterval(progressInterval.current);
              }
            },
          });
          
          audioRef.current.play();
        }
      }
    } catch (e) {
      console.error('Error playing track:', e);
    }
    
    setIsLoading(false);
  }, [currentTrack, station?.genre, queue.length, id, setCurrentTrack, setIsLoading, setIsPlaying, volume]);
  
  useEffect(() => {
    if (id && DEMO_STATIONS[id]) {
      setStation(DEMO_STATIONS[id]);
    } else {
      navigate('/');
    }
  }, [id, navigate]);
  
  useEffect(() => {
    if (!currentTrack && station) {
      playNextTrack();
    }
    
    return () => {
      if (progressInterval.current) {
        clearInterval(progressInterval.current);
      }
      if (audioRef.current) {
        audioRef.current.unload();
      }
    };
  }, [station]);
  
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume(volume);
    }
  }, [volume]);
  
  const handlePlayPause = () => {
    if (!audioRef.current) return;
    
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play();
    }
  };
  
  const handleSkip = () => {
    if (audioRef.current) {
      audioRef.current.stop();
    }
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
  
  const handleRequest = (result: any) => {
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
  
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };
  
  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setVolume(parseFloat(e.target.value));
  };
  
  if (!station) {
    return <div className={styles.loading}>Carregando...</div>;
  }
  
  return (
    <div className={styles.radio}>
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
            <span>{station.listener_count} ouvintes在线</span>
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
            
            <div className={styles.progress}>
              <span className={styles.time}>{formatTime(progress)}</span>
              <div className={styles.progressBar}>
                <div 
                  className={styles.progressFill} 
                  style={{ width: duration ? `${(progress / duration) * 100}%` : '0%' }}
                />
              </div>
              <span className={styles.time}>{formatTime(duration)}</span>
            </div>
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