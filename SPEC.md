# Soundation - AI Radio Host

## 1. Project Overview

**Project Name:** Soundation  
**Type:** Web Application (Radio Streaming Platform)  
**Core Functionality:** AI-managed internet radio stations that autonomously search and play music from YouTube based on genre, with live chat, song requests, and voice announcements.  
**Target Users:** Music enthusiasts who want to create or listen to community radio stations managed by AI.

## 2. UI/UX Specification

### Layout Structure

**Pages:**
1. **Home/Landing** - List of public radio stations
2. **Radio Player** - Now playing with controls, chat, and song requests
3. **Create Radio** - Form to create new station (modal/page)

**Responsive Breakpoints:**
- Mobile: < 768px
- Tablet: 768px - 1024px
- Desktop: > 1024px

### Visual Design

**Color Palette:**
- Background: `#0D0D0D` (near black)
- Surface: `#1A1A1A` (dark gray)
- Surface Elevated: `#252525`
- Primary: `#FF3366` (hot pink)
- Secondary: `#00D9FF` (cyan)
- Accent: `#FF6600` (orange)
- Text Primary: `#FFFFFF`
- Text Secondary: `#A0A0A0`
- Success: `#00FF88`
- Error: `#FF4444`

**Typography:**
- Headings: 'Outfit', sans-serif (Google Fonts)
- Body: 'DM Sans', sans-serif (Google Fonts)
- Monospace (timers): 'JetBrains Mono', monospace

**Font Sizes:**
- H1: 48px (mobile: 32px)
- H2: 32px (mobile: 24px)
- H3: 24px (mobile: 20px)
- Body: 16px
- Small: 14px

**Spacing System:** 4px base unit (4, 8, 12, 16, 24, 32, 48, 64)

**Visual Effects:**
- Glassmorphism on overlays: `backdrop-filter: blur(12px)`
- Glow effect on primary elements: `box-shadow: 0 0 20px rgba(255, 51, 102, 0.4)`
- Smooth transitions: `transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1)`
- Waveform animation on playing

### Components

**Radio Card:**
- Station name, genre tags, listener count
- Play button with pulse animation
- Hover: scale(1.02), glow effect

**Player:**
- Album art (YouTube thumbnail)
- Track title and artist
- Progress bar
- Play/Pause, Skip, Like, Dislike buttons
- Volume slider
- Queue icon with count badge

**Chat:**
- Message list with auto-scroll
- User avatars with colored borders
- Emoji reactions on messages
- Timestamp on hover

**Song Request:**
- Input field with search
- Autocomplete suggestions
- Recent requests list

**DJ Voice Overlay:**
- Pulsing microphone icon when speaking
- Text transcript appears briefly

## 3. Functionality Specification

### Core Features

**Radio Station Management:**
- Create station with name, genre(s), description
- Public/private toggle
- Owner can edit settings

**AI DJ System:**
- Autonomous music selection based on genre
- Smooth transitions between tracks
- Announces current track via TTS
- Announces time, weather, traffic (mock data for now)
- Creates weekly programming schedule
- Responds to listener requests

**Music Playback:**
- Extract audio from YouTube videos (ytdl-core)
- Queue management (add, remove, reorder)
- Skip voting (N likes needed to skip)

**Live Chat:**
- Real-time messages (Supabase realtime)
- Emoji reactions on songs
- User presence (online count)

**Social Features:**
- Like/Dislike current track
- Song request system
- "Now Playing" history

### User Interactions

1. Browse public radios → Click station → Player opens
2. Listen to music → Chat in real-time
3. Like/Dislike → Affects DJ learning
4. Request song → DJ attempts to play
5. Create station → Becomes owner

### Data Handling

**Supabase Tables:**
- `stations` - Radio stations
- `tracks` - Track history
- `messages` - Chat messages
- `users` - User profiles

**Environment Variables:**
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`
- `VITE_OPENROUTER_API_KEY`
- `YOUTUBE_API_KEY` (optional - uses scraping fallback)

### Edge Cases

- YouTube video unavailable → Skip to next
- DJ API error → Play from backup queue
- No internet → Show offline message
- Empty genre → Default to "pop"

## 4. Technical Stack

- **Frontend:** React + Vite + TypeScript
- **Styling:** CSS Modules + CSS Variables
- **State:** Zustand
- **Audio:** Howler.js + ytdl-core
- **TTS:** Web Speech API
- **Database:** Supabase (PostgreSQL)
- **AI:** OpenRouter API (Llama model)
- **Real-time:** Supabase Realtime

## 5. Acceptance Criteria

- [ ] Landing page shows list of public radio stations
- [ ] Clicking a station starts playback
- [ ] Audio plays from YouTube (audio only)
- [ ] AI DJ announces tracks via TTS
- [ ] Chat messages appear in real-time
- [ ] Like/Dislike buttons work
- [ ] Song request can be submitted
- [ ] Station can be created
- [ ] Responsive on mobile
- [ ] No critical console errors