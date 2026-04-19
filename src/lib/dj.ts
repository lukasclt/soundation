const OPENROUTER_API_KEY = import.meta.env.VITE_OPENROUTER_API_KEY;
const OPENROUTER_BASE_URL = 'https://openrouter.ai/api/v1';

export interface DJConfig {
  stationName: string;
  genres: string[];
}

export class AIDJ {
  private synth: SpeechSynthesisUtterance;
  private isSpeaking: boolean = false;
  private queue: string[] = [];

  constructor() {
    this.synth = new SpeechSynthesisUtterance();
    this.synth.rate = 1;
    this.synth.pitch = 1;
    this.synth.volume = 1;
    
    const voices = speechSynthesis.getVoices();
    const portugueseVoice = voices.find(v => v.lang.startsWith('pt'));
    this.synth.voice = portugueseVoice || voices[0];

    this.synth.onend = () => this.processQueue();
  }

  speak(text: string) {
    this.queue.push(text);
    if (!this.isSpeaking) {
      this.processQueue();
    }
  }

  private processQueue() {
    if (this.queue.length === 0) {
      this.isSpeaking = false;
      return;
    }

    this.isSpeaking = true;
    const text = this.queue.shift()!;
    this.synth.text = text;
    speechSynthesis.speak(this.synth);
  }

  announceTrack(title: string, artist: string) {
    this.speak(`Agora tocando: ${title}, de ${artist}`);
  }

  announceTime() {
    const now = new Date();
    const hours = now.getHours();
    const minutes = now.getMinutes().toString().padStart(2, '0');
    this.speak(`São ${hours} e ${minutes}`);
  }

  announceWeather() {
    const weathers = [
      'O tempo está limpo, sem nuvens no céu',
      'Tempo nublado agora, pode chover later',
      'Sol brilhando, dia perfeito!',
      'Pancadas de chuva na sua região'
    ];
    const weather = weathers[Math.floor(Math.random() * weathers.length)];
    this.speak(weather);
  }

  announceTraffic() {
    const traffics = [
      'Trânsito fluindo bem nos principais corredores',
      'Atenção: congestionamento na marginal',
      'Trânsito moderado na castelo branco',
      'Sem problemas nas estradas, tudo fluindo'
    ];
    const traffic = traffics[Math.floor(Math.random() * traffics.length)];
    this.speak(traffic);
  }

  announceGreeting(listenerCount: number, stationName: string) {
    const messages = [
      `Bem vindos à rádio ${stationName}!`,
      `Olá pessoal! Bem vindos ao ${stationName}!`,
      `Eba! Mais ouvintes no ar! Bem vindos ao ${stationName}!`
    ];
    const msg = messages[Math.floor(Math.random() * messages.length)];
    this.speak(`${msg} Temos ${listenerCount} ouvintes online.`);
  }

  async getNextTrackPrompt(currentTrack: string, genres: string[], queueLength: number): Promise<string> {
    if (!OPENROUTER_API_KEY) {
      return this.getDefaultPrompt(genres);
    }

    try {
      const response = await fetch(`${OPENROUTER_BASE_URL}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
          'HTTP-Referer': window.location.origin,
          'X-Title': 'Soundation',
        },
        body: JSON.stringify({
          model: 'meta-llama/llama-3.1-8b-instruct',
          messages: [
            {
              role: 'system',
              content: `You are a radio DJ. Suggest a song title and artist based on the genres: ${genres.join(', ')}. Current track playing: ${currentTrack}. Queue has ${queueLength} songs. Reply ONLY with JSON: {"title": "song title", "artist": "artist name"}`
            }
          ],
          max_tokens: 100,
        }),
      });

      const data = await response.json();
      const content = data.choices?.[0]?.message?.content;
      
      if (content) {
        const parsed = JSON.parse(content);
        return `${parsed.title} ${parsed.artist}`;
      }
    } catch (e) {
      console.error('DJ API error:', e);
    }

    return this.getDefaultPrompt(genres);
  }

  private getDefaultPrompt(genres: string[]): string {
    const playlists: Record<string, string[]> = {
      'pop': ['Shape of You Ed Sheeran', 'Dance Monkey Tate McRae', 'Blinding Lights The Weeknd'],
      'rock': ['Back in Black AC/DC', 'Enter Sandman Metallica', 'Bohemian Rhapsody Queen'],
      'electronic': ['Strobe Deadmau5', 'Titanium David Guetta', 'Levels Avicii'],
      'hip-hop': ['God\'s Plan Drake', 'Humble Kendrick Lamar', 'Sicko Mode Travis Scott'],
      'jazz': ['Take Five Dave Brubeck', 'So What Miles Davis', 'All the Things You Are'],
      'classical': ['Moonlight Sonata Beethoven', 'Four Seasons Vivaldi', 'Clair de Lune Debussy'],
      'lofi': ['Days in Tokyo Lofi Girl', 'Coffee Shop Lofi', 'Midnight Lofi'],
      'samba': ['As Rosas Não Falam Cartola', 'Afoxé Roberto Carlos', 'Partido Alto'],
      'sertanejo': ['Evidências Chrystina e Gianna', 'Flor e o Beijo, Fernando e Sorocaba', 'Raspoutine'],
      'funk': ['Show das Poderosas Anitta', 'Parangolé Okan', 'Deu Mal DMC'],
      'mpb': ['Wave Billy Brab', 'Águas de Março Tom Jobim', 'Eu Sei Que Vou Te Amar'],
    };

    for (const genre of genres) {
      const lower = genre.toLowerCase();
      if (playlists[lower]) {
        const song = playlists[lower][Math.floor(Math.random() * playlists[lower].length)];
        const [title, artist] = song.split(' - ');
        return `${title} ${artist}`;
      }
    }

    const defaultSongs = ['Shape of You Ed Sheeran', 'Blinding Lights The Weeknd', 'Dance Monkey Tate McRae'];
    const random = defaultSongs[Math.floor(Math.random() * defaultSongs.length)];
    return random;
  }

  stop() {
    speechSynthesis.cancel();
    this.queue = [];
    this.isSpeaking = false;
  }
}

export const aiDJ = new AIDJ();