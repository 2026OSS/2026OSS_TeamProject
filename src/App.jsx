import React, { useRef, useState, useEffect } from "react";
import Player from "./components/Player";
import Song from "./components/Song";
import "./styles/app.scss";
import Library from "./components/Library";
import Nav from "./components/Nav";
import axios from "axios";

const LIBRARY_KEY = "music-library";

const emptySong = {
  id: "empty",
  name: "곡을 검색해 보세요",
  artist: "",
  cover:
    "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><rect width='300' height='300' fill='%23d9d9d9'/></svg>",
  audio: "",
  color: ["#47609D", "#E88774"],
  active: false,
};

function App() {
  const [songs, setSongs] = useState([]);
  const [currentSong, setCurrentSong] = useState(emptySong);
  const [searchResults, setSearchResults] = useState([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isShuffle, setIsShuffle] = useState(false);
  const [isRepeat, setIsRepeat] = useState(false);
  const audioRef = useRef(null);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [libraryStatus, setLibraryStatus] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(false); //loadingState
  const [error, setError] = useState(null); //errorState
  const requestRef = useRef(0);

  const [myLibrary, setMyLibrary] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(LIBRARY_KEY));
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  });

  const [libraryTab, setLibraryTab] = useState("search"); // "search" | "mine"
  const [queueSource, setQueueSource] = useState("search"); // 재생 목록의 출처

  useEffect(() => {
    localStorage.setItem(LIBRARY_KEY, JSON.stringify(myLibrary));
  }, [myLibrary]);

  const timeUpdateHandler = (e) => {
    const current = e.target.currentTime;
    const duration = e.target.duration;
    const roundedCurrent = Math.round(current);
    const roundedDuration = Math.round(duration);
    const animationPercentage = Math.round(
      (roundedCurrent / roundedDuration) * 100,
    );
    setSongInfo({
      ...songInfo,
      currentTime: current,
      duration,
      animationPercentage,
    });
  };
  const [songInfo, setSongInfo] = useState({
    currentTime: 0,
    duration: 0,
    animationPercentage: 0,
  });
  const songEndHandler = async () => {
    if (songs.length === 0) return;
    let currentIndex = songs.findIndex((song) => song.id === currentSong.id);

    let nextIndex;
    if (isRepeat) {
      nextIndex = currentIndex;
    } else if (isShuffle) {
      nextIndex = Math.floor(Math.random() * songs.length);
      while (nextIndex === currentIndex) {
        nextIndex = Math.floor(Math.random() * songs.length);
      }
    } else {
      nextIndex = (currentIndex + 1) % songs.length;
    }
    const nextSong = songs[nextIndex];

    setCurrentSong(nextSong);

    setSongs((prevSongs) =>
      prevSongs.map((song) => ({
        ...song,
        active: song.id === nextSong.id,
      })),
    );
  };

  useEffect(() => {
    if (isPlaying && audioRef.current) {
      audioRef.current.play().catch(console.error);
    }
  }, [currentSong, isPlaying]);

  // Create: 곡 추가 (같은 id는 중복 추가하지 않음)
  const addToLibrary = (song) => {
    setMyLibrary((prev) =>
      prev.some((s) => s.id === song.id)
        ? prev
        : [
            ...prev,
            {
              id: song.id,
              name: song.name,
              artist: song.artist,
              cover: song.cover,
              audio: song.audio,
              color: song.color,
              memo: "",
            },
          ],
    );
  };

  // Update: 곡 메모 수정
  const updateMemo = (id, memo) => {
    setMyLibrary((prev) => prev.map((s) => (s.id === id ? { ...s, memo } : s)));
  };

  // Delete: 곡 삭제 (재생 목록이 내 라이브러리면 거기서도 제거, 마지막 1곡은 유지)
  const removeFromLibrary = (id) => {
    setMyLibrary((prev) => prev.filter((s) => s.id !== id));
    if (queueSource === "mine") {
      setSongs((prev) => (prev.length > 1 ? prev.filter((s) => s.id !== id) : prev));
    }
  };

  // 곡을 선택하면 재생 목록(songs)과 그 출처를 함께 갱신
  const setQueue = (list, source) => {
    setSongs(list);
    setQueueSource(source);
  };

  const searchSongs = async (term) => {
    if (!term.trim()) return;
    const requestId = ++requestRef.current;
    setLoading(true);
    setError(null);
    try {
      const res = await axios.get("https://itunes.apple.com/search", {
        params: { term, media: "music", entity: "song", limit: 50 },
      });

      if (requestId !== requestRef.current) return;
      const tracks = res.data.results.filter((t) => t.previewUrl);
      if (tracks.length === 0) {
        setError("검색 결과가 없습니다.");
        return;
      }
      const mapped = tracks.map((track, index) => ({
        id: track.trackId,
        name: track.trackName,
        artist: track.artistName,
        cover: track.artworkUrl100.replace("100x100", "600x600"),
        audio: track.previewUrl,
        color: ["#47609D", "#E88774"],
        active: index === 0,
      }));
      setSongs(mapped);
      setSearchResults(mapped);
      setQueueSource("search");
      setCurrentSong(mapped[0]);
      setIsPlaying(false);
    } catch (err) {
      if (requestId !== requestRef.current) return;
      setError("검색 중 오류가 발생했습니다.");
    } finally {
      if (requestId === requestRef.current) setLoading(false);
    }
  };

  // 입력이 멈춘 뒤 0.5초 후 자동 검색 (debounce)
  useEffect(() => {
    if (!searchQuery.trim()) return;
    const timer = setTimeout(() => searchSongs(searchQuery), 500);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    searchSongs("K-pop");
  }, []);

  return (
    <div className={`App ${libraryStatus ? "library-active" : ""}`}>
      <Nav libraryStatus={libraryStatus} setLibraryStatus={setLibraryStatus} />
      <Library
        audioRef={audioRef}
        songs={songs}
        setSongs={setSongs}
        setCurrentSong={setCurrentSong}
        isPlaying={isPlaying}
        libraryStatus={libraryStatus}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        loading={loading}
        error={error}
        currentSong={currentSong}
        searchResults={searchResults}
        myLibrary={myLibrary}
        libraryTab={libraryTab}
        setLibraryTab={setLibraryTab}
        addToLibrary={addToLibrary}
        updateMemo={updateMemo}
        removeFromLibrary={removeFromLibrary}
        setQueue={setQueue}
      />
      <Song currentSong={currentSong} />
      <Player
        audioRef={audioRef}
        volume={volume}
        setVolume={setVolume}
        isMuted={isMuted}
        setIsMuted={setIsMuted}
        isPlaying={isPlaying}
        setIsPlaying={setIsPlaying}
        currentSong={currentSong}
        setCurrentSong={setCurrentSong}
        songs={songs}
        setSongs={setSongs}
        songInfo={songInfo}
        setSongInfo={setSongInfo}
        isShuffle={isShuffle}
        setIsShuffle={setIsShuffle}
        isRepeat={isRepeat}
        setIsRepeat={setIsRepeat}
      />
      <audio
        onTimeUpdate={timeUpdateHandler}
        onLoadedMetadata={timeUpdateHandler}
        ref={audioRef}
        src={currentSong.audio}
        onEnded={songEndHandler}
      ></audio>
      <h4 className="footer">
        <a className="link" href="https://github.com/choubari/">
        </a>
      </h4>
    </div>
  );
}

export default App;
