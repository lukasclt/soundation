import { useNavigate } from 'react-router-dom';
import type { Station } from '../types';
import styles from './RadioCard.module.css';

interface RadioCardProps {
  station: Station;
}

export function RadioCard({ station }: RadioCardProps) {
  const navigate = useNavigate();
  
  const handlePlay = () => {
    navigate(`/radio/${station.id}`);
  };
  
  return (
    <div className={styles.card}>
      <div className={styles.artwork}>
        <div className={styles.artworkPlaceholder}>
          {station.genre.slice(0, 2).map((g) => (
            <span key={g} className={styles.genreTag}>
              {g}
            </span>
          ))}
        </div>
        <button className={styles.playButton} onClick={handlePlay}>
          <svg viewBox="0 0 24 24" fill="currentColor">
            <path d="M8 5v14l11-7z" />
          </svg>
        </button>
      </div>
      
      <div className={styles.info}>
        <h3 className={styles.name}>{station.name}</h3>
        <p className={styles.genres}>
          {station.genre.join(' • ')}
        </p>
        <p className={styles.description}>{station.description}</p>
        <div className={styles.stats}>
          <span className={styles.listeners}>
            <span className={styles.listenerIcon}>👤</span>
            {station.listener_count || 0} ouvintes
          </span>
        </div>
      </div>
    </div>
  );
}