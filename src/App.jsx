import React, { useRef, useState, useEffect } from "react";
import Player from "./components/Player";
import Song from "./components/Song";
import "./styles/app.scss";
import data from "./playlist";
import Library from "./components/Library";
import Nav from "./components/Nav";

function App() {
  const [songs, setSongs] = useState(data());
  const [currentSong, setCurrentSong] = useState(songs[0]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isShuffle, setIsShuffle] = useState(false);
  const audioRef = useRef(null);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [libraryStatus, setLibraryStatus] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const keyword = searchQuery.trim().toLowerCase();

  const filteredSongs = songs.filter(
    (song) =>
      song.name.toLowerCase().includes(keyword) ||
      song.artist.toLowerCase().includes(keyword),
  );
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

    if (isShuffle) {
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
        //props 추가
        filteredSongs={filteredSongs}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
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
