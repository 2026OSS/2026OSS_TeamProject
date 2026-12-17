import React from "react";
import {
  Repeat2,
  SkipBack,
  CirclePlay,
  CirclePause,
  SkipForward,
  Shuffle,
  Volume2,
  VolumeX,
} from "lucide-react";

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
    if (songs.length === 0) return;
    if (songs.length === 1) {
      // 현재 요소가 존재하는지 확인
      if (audioRef.current) {
        // 현재 위치 0초로 이동
        audioRef.current.currentTime = 0;
        if (isPlaying) {
          // 재생 상태를 유지
          audioRef.current.play().catch(console.error);
        }
      }
      return;
    }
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
        {/* 반복 재생 */}
        <button
          type="button"
          className={`control-btn ${isRepeat ? "Repeat-active" : "Repeat-nonactive"}`}
          onClick={() => setIsRepeat(!isRepeat)}
          aria-label="반복 재생"
          aria-pressed={isRepeat}
        >
          <Repeat2 size={21} strokeWidth={1.8} />
        </button>

        {/* 이전 곡 */}
        <button
          type="button"
          className="control-btn"
          onClick={() => skipTrackHandler("skip-back")}
          aria-label="이전 곡"
        >
          <SkipBack size={22} strokeWidth={1.8} />
        </button>

        {/* 재생 / 일시정지 */}
        <button
          type="button"
          className="control-btn play-btn"
          onClick={playSongHandler}
          aria-label={isPlaying ? "일시정지" : "재생"}
        >
          {isPlaying ? (
            <CirclePause size={32} strokeWidth={1.8} />
          ) : (
            <CirclePlay size={32} strokeWidth={1.8} />
          )}
        </button>

        {/* 다음 곡 */}
        <button
          type="button"
          className="control-btn"
          onClick={() => skipTrackHandler("skip-forward")}
          aria-label="다음 곡"
        >
          <SkipForward size={22} strokeWidth={1.8} />
        </button>

        {/* 셔플 */}
        <button
          type="button"
          className={`control-btn ${isShuffle ? "shuffle-active" : "shuffle-nonactive"}`}
          onClick={() => setIsShuffle(!isShuffle)}
          aria-label="셔플"
          aria-pressed={isShuffle}
        >
          <Shuffle size={21} strokeWidth={1.8} />
        </button>

        {/* 볼륨 */}
        <div className="volume-control">
          <button
            type="button"
            className="control-btn volume-button"
            onClick={muteHandler}
            aria-label={isMuted ? "음소거 해제" : "음소거"}
          >
            {isMuted ? (
              <VolumeX size={23} strokeWidth={1.8} />
            ) : (
              <Volume2 size={23} strokeWidth={1.8} />
            )}
          </button>

          <input
            className="volume-slider"
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={isMuted ? 0 : volume}
            onChange={volumeHandler}
            aria-label="볼륨 조절"
          />
        </div>
      </div>
    </div>
  );
};

export default Player;
