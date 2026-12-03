import React, { useRef, useState, useEffect } from "react";
import Player from "./components/Player";
import Song from "./components/Song";
import "./styles/app.scss";
import data from "./playlist";
import Library from "./components/Library";
import Nav from "./components/Nav";
import axios from "axios";

function App() {
  const [songs, setSongs] = useState(data());
  const [currentSong, setCurrentSong] = useState(songs[0]);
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
    let currentIndex = songs.findIndex((song) => song.id === currentSong.id);

    let nextIndex;
    if(isRepeat){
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
        Made with ❤️️ by{" "}
        <a className="link" href="https://github.com/choubari/">
          Choubari
        </a>
      </h4>
    </div>
  );
}

export default App;