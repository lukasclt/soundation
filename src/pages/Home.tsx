import { useState, useEffect } from 'react';
import type { Station } from '../types';
import { RadioCard } from '../components/RadioCard';
import styles from './Home.module.css';

const DEMO_STATIONS: Station[] = [
  {
    id: '1',
    name: 'Lofi Beats',
    genre: ['lofi', 'chill'],
    description: 'Relaxing beats to study, work and chill',
    owner_id: 'demo',
    is_public: true,
    created_at: new Date().toISOString(),
    listener_count: 142,
  },
  {
    id: '2',
    name: 'Pop Hits',
    genre: ['pop', 'top40'],
    description: 'As melhores músicas pop do momento',
    owner_id: 'demo',
    is_public: true,
    created_at: new Date().toISOString(),
    listener_count: 89,
  },
  {
    id: '3',
    name: 'Rock Clássico',
    genre: ['rock', 'classic'],
    description: 'O melhor do rock de todos os tempos',
    owner_id: 'demo',
    is_public: true,
    created_at: new Date().toISOString(),
    listener_count: 67,
  },
  {
    id: '4',
    name: 'Eletrônica FM',
    genre: ['electronic', 'edm'],
    description: 'EDM, house, techno e mais',
    owner_id: 'demo',
    is_public: true,
    created_at: new Date().toISOString(),
    listener_count: 156,
  },
  {
    id: '5',
    name: 'Samba & MPB',
    genre: ['samba', 'mpb'],
    description: 'O melhor da música brasileira',
    owner_id: 'demo',
    is_public: true,
    created_at: new Date().toISOString(),
    listener_count: 234,
  },
  {
    id: '6',
    name: 'Hip Hop Nation',
    genre: ['hip-hop', 'rap'],
    description: 'As mais quentes do rap e hip hop',
    owner_id: 'demo',
    is_public: true,
    created_at: new Date().toISOString(),
    listener_count: 98,
  },
];

export function Home() {
  const [stations, setStations] = useState<Station[]>([]);
  const [filter, setFilter] = useState('');
  
  useEffect(() => {
    setStations(DEMO_STATIONS);
  }, []);
  
  const filteredStations = stations.filter(s => 
    s.name.toLowerCase().includes(filter.toLowerCase()) ||
    s.genre.some(g => g.toLowerCase().includes(filter.toLowerCase()))
  );
  
  return (
    <div className={styles.home}>
      <div className={styles.hero}>
        <h1 className={styles.title}>
          🎵 Rádios <span className={styles.highlight}>IA</span> ao Vivo
        </h1>
        <p className={styles.subtitle}>
          Seu DJ inteligente tocando as melhores músicas do YouTube
        </p>
        
        <div className={styles.searchBox}>
          <input
            type="text"
            placeholder="Buscar rádio por nome ou gênero..."
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className={styles.searchInput}
          />
        </div>
      </div>
      
      <div className={styles.grid}>
        {filteredStations.map((station, index) => (
          <div 
            key={station.id} 
            className={styles.cardWrapper}
            style={{ animationDelay: `${index * 0.1}s` }}
          >
            <RadioCard station={station} />
          </div>
        ))}
      </div>
      
      {filteredStations.length === 0 && (
        <div className={styles.empty}>
          <p>Nenhuma rádio encontrada 😔</p>
        </div>
      )}
    </div>
  );
}