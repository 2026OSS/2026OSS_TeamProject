import React from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faPlay,
  faPause,
  faAngleLeft,
  faAngleRight,
  faRandom,
  faVolumeUp,
  faVolumeMute,
  faRedo,
} from "@fortawesome/free-solid-svg-icons";
//import { playAudio } from "../utils";

const Player = ({
  currentSong,
  setCurrentSong,
  setIsPlaying,
  isPlaying,
  audioRef,
  songInfo,
  setSongs,
  songs,
  setSongInfo,
  isShuffle,
  setIsShuffle,
  volume,
  setVolume,
  isMuted,
  setIsMuted,
  isRepeat,
  setIsRepeat,
}) => {
  const activeLibraryHandler = (nextPrev) => {
    const newSongs = songs.map((newSong) => {
      if (newSong.id === nextPrev.id) {
        return {
          ...newSong,
          active: true,
        };
      } else {
        return {
          ...newSong,
          active: false,
        };
      }
    });
    setSongs(newSongs);
  };

  const playSongHandler = () => {
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(!isPlaying);
    } else {
      audioRef.current.play();
      setIsPlaying(!isPlaying);
    }
  };

  const getTime = (time) => {
    return (
      Math.floor(time / 60) + ":" + ("0" + Math.floor(time % 60)).slice(-2)
    );
  };

  const dragHandler = (e) => {
    audioRef.current.currentTime = e.target.value;
    setSongInfo({ ...songInfo, currentTime: e.target.value });
  };

  const skipTrackHandler = async (direction) => {
    let currentIndex = songs.findIndex((song) => song.id === currentSong.id);
    if (direction === "skip-forward") {
      if (isShuffle) {
        let randomSong = Math.floor(Math.random() * songs.length);
        while (randomSong === currentIndex) {
          randomSong = Math.floor(Math.random() * songs.length);
        }
        await setCurrentSong(songs[randomSong]);
        activeLibraryHandler(songs[randomSong]);
      } else {
        await setCurrentSong(songs[(currentIndex + 1) % songs.length]);
        activeLibraryHandler(songs[(currentIndex + 1) % songs.length]);
      }
    }
    if (direction === "skip-back") {
      if ((currentIndex - 1) % songs.length === -1) {
        await setCurrentSong(songs[songs.length - 1]);
        activeLibraryHandler(songs[songs.length - 1]);
      } else {
        await setCurrentSong(songs[(currentIndex - 1) % songs.length]);
        activeLibraryHandler(songs[(currentIndex - 1) % songs.length]);
      }
    }
    if (isPlaying) audioRef.current.play();
  };

  const volumeHandler = (e) => {
    const newVolume = Number(e.target.value);
    // 1. setVolume을 사용해 volume State 변경
    setVolume(newVolume);
    setIsMuted(newVolume === 0);
    // 2. audioRef.current.volume에 newVolume 적용
    audioRef.current.volume = newVolume;
    audioRef.current.muted = newVolume === 0;
  };

  const muteHandler = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    audioRef.current.muted = nextMuted;
  };
  const trackAnim = {
    transform: `translateX(${songInfo.animationPercentage}%)`,
  };

  return (
    <div className="player">
      <div className="time-control">
        <p>{getTime(songInfo.currentTime)}</p>
        <div
          style={{
            background: `linear-gradient(to right, ${currentSong.color[0]}, ${currentSong.color[1]})`,
          }}
          className="track"
        >
          <input
            min={0}
            max={songInfo.duration || 0}
            value={songInfo.currentTime}
            onChange={dragHandler}
            type="range"
          />
          <div style={trackAnim} className="animate-track"></div>
        </div>
        <p>{songInfo.duration ? getTime(songInfo.duration) : "0:00"}</p>
      </div>
      <div className="play-control">
        <FontAwesomeIcon
          onClick={() => setIsRepeat(!isRepeat)}
          className={isRepeat === true ? "Repeat-active" : "Repeat-nonactive"}
          size="2x"
          icon={faRedo}
        />
        <FontAwesomeIcon
          onClick={() => skipTrackHandler("skip-back")}
          className="skip-back"
          size="2x"
          icon={faAngleLeft}
        />
        <FontAwesomeIcon
          onClick={playSongHandler}
          className="play"
          size="2x"
          icon={isPlaying ? faPause : faPlay}
        />
        <FontAwesomeIcon
          onClick={() => skipTrackHandler("skip-forward")}
          className="skip-forward"
          size="2x"
          icon={faAngleRight}
        />
        <FontAwesomeIcon
          onClick={() => setIsShuffle(!isShuffle)}
          className={
            isShuffle === true ? "shuffle-active" : "shuffle-nonactive"
          }
          size="2x"
          icon={faRandom}
        />
        <div className="volume-control">
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={isMuted ? 0 : volume}
            onChange={volumeHandler}
          />
          <FontAwesomeIcon
            onClick={() => muteHandler()}
            className="volme"
            size="2x"
            icon={isMuted ? faVolumeMute : faVolumeUp}
          />
        </div>
      </div>
    </div>
  );
};

export default Player;
