import { Link, useLocation } from 'react-router-dom';
import styles from './Navbar.module.css';

export function Navbar() {
  const location = useLocation();
  
  return (
    <nav className={styles.navbar}>
      <div className={styles.container}>
        <Link to="/" className={styles.logo}>
          <span className={styles.logoIcon}>🎵</span>
          <span className={styles.logoText}>Soundation</span>
        </Link>
        
        <div className={styles.links}>
          <Link 
            to="/" 
            className={`${styles.link} ${location.pathname === '/' ? styles.active : ''}`}
          >
            Rádios
          </Link>
        </div>
        
        <button className="btn btn-primary">
          <span>+</span> Criar Rádio
        </button>
      </div>
    </nav>
  );
}