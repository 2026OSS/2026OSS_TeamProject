import React, { useRef, useState, useEffect } from "react";
import Player from "./components/Player";
import Song from "./components/Song";
import "bootstrap/dist/css/bootstrap.min.css";
import "./styles/app.scss";
import Library from "./components/Library";
import Nav from "./components/Nav";
import axios from "axios";

const LIBRARY_KEY = "music-library";
const PLAYLISTS_KEY = "music-playlists";

const DEFAULT_PLAYLISTS = [
  {
    id: "playlist-1",
    name: "과제",
    tracks: [],
  },
  {
    id: "playlist-2",
    name: "시험기간",
    tracks: [],
  },
  {
    id: "playlist-3",
    name: "드라이브",
    tracks: [],
  },
];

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

  const [playlists, setPlaylists] = useState(() => {
    try {
      // localStorage에 이미 저장된 플레이리스트 불러오기
      const saved = localStorage.getItem(PLAYLISTS_KEY);
      // 불러올 데이터 없음
      if (saved !== null) {
        const parsed = JSON.parse(saved);
        // 해당 데이터가 배열인지 검사
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }

      // 기존 myLibrary에 저장했던 음악을 보존
      const oldSaved = localStorage.getItem(LIBRARY_KEY);
      // 해당 데이터가 있다면 js언어로 변경하여 저장 없으면 빈 배열
      const oldTracks = oldSaved ? JSON.parse(oldSaved) : [];

      // 기존 플리가 배열이고 1개 이상이면 기존 배열에 추가
      if (Array.isArray(oldTracks) && oldTracks.length > 0) {
        return [
          ...DEFAULT_PLAYLISTS,
          {
            id: "playlist-legacy",
            name: "기존 내 라이브러리",
            tracks: oldTracks,
          },
        ];
      }
    } catch (error) {
      console.error("플레이리스트 불러오기 실패:", error);
    }
    // 없을 경우 기본 플리
    return DEFAULT_PLAYLISTS;
  });

  // 현재 선택된 플레이리스트 ID
  const [selectedPlaylistId, setSelectedPlaylistId] = useState(null);

  // 현재 플레이 리스트를 선택된 플레이 리스트오 변경
  const selectedPlaylist = playlists.find(
    (playlist) => playlist.id === selectedPlaylistId,
  );

  // Library.jsx에서 사용할 음악 목록
  const myLibrary = selectedPlaylist?.tracks ?? [];

  const [libraryTab, setLibraryTab] = useState("search"); // "search" | "mine"
  const [queueSource, setQueueSource] = useState("search"); // 재생 목록의 출처

  useEffect(() => {
    localStorage.setItem(PLAYLISTS_KEY, JSON.stringify(playlists));
  }, [playlists]);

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

    // 한 곡 반복 ON 또는 재생 목록에 음악이 한 곡인 경우
    if (isRepeat || songs.length === 1) {
      if (audioRef.current) {
        audioRef.current.currentTime = 0;
        await audioRef.current.play().catch(console.error);
      }
      return;
    }

    // 미반복, 음악 재생 중인 상횡
    let currentIndex = songs.findIndex((song) => song.id === currentSong.id);

    if (currentIndex === -1) {
      currentIndex = 0;
    }

    let nextIndex;

    if (isShuffle) {
      nextIndex = Math.floor(Math.random() * songs.length);

      while (nextIndex === currentIndex) {
        nextIndex = Math.floor(Math.random() * songs.length);
      }
    } else {
      // 5. 일반 순차 재생
      nextIndex = (currentIndex + 1) % songs.length;
    }

    const nextSong = songs[nextIndex];

    // 6. 다음 곡으로 변경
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
    // 플레이리스트가 선택되지 않았으면 추가하지 않음
    if (!selectedPlaylistId || !song || song.id === "empty") return;

    setPlaylists((prev) =>
      prev.map((playlist) => {
        // 선택한 플레이리스트가 아니면 변경하지 않음
        if (playlist.id !== selectedPlaylistId) {
          return playlist;
        }

        // 현재 음악 플리 배열에서 추가한 노래 id가 있는 지 검사 = 중복 검사
        const exists = playlist.tracks.some(
          (s) => String(s.id) === String(song.id),
        );

        // 중복 노래 있다면 추가하지 않고 반환
        if (exists) return playlist;

        // 중복하지 않을 경우선택한 노래를 플리에 추가
        const newSong = {
          id: song.id,
          name: song.name,
          artist: song.artist,
          cover: song.cover,
          audio: song.audio,
          color: song.color,
          memo: "",
        };

        return {
          ...playlist,
          tracks: [...playlist.tracks, newSong],
        };
      }),
    );
  };

  // Update: 곡 메모 수정
  const updateMemo = (id, memo) => {
    if (!selectedPlaylistId) return;

    setPlaylists((prev) =>
      prev.map((playlist) =>
        playlist.id === selectedPlaylistId
          ? {
              ...playlist,
              tracks: playlist.tracks.map((s) =>
                String(s.id) === String(id) ? { ...s, memo } : s,
              ),
            }
          : playlist,
      ),
    );
  };

  // Delete: 곡 삭제 (재생 목록이 내 라이브러리면 거기서도 제거, 마지막 1곡은 유지)
  const removeFromLibrary = (id) => {
    if (!selectedPlaylistId) return;

    // 플리에서 노래 제거
    setPlaylists((prev) =>
      prev.map((playlist) =>
        playlist.id === selectedPlaylistId
          ? {
              ...playlist,
              tracks: playlist.tracks.filter(
                (s) => String(s.id) !== String(id),
              ),
            }
          : playlist,
      ),
    );

    // 현재 재생 대기열이 해당 플레이리스트라면 함께 갱신
    if (queueSource === `playlist:${selectedPlaylistId}`) {
      setSongs((prev) =>
        prev.length > 1
          ? prev.filter((s) => String(s.id) !== String(id))
          : prev,
      );
    }
  };

  // 곡을 선택하면 재생 목록(songs)과 그 출처를 함께 갱신
  const setQueue = (list, source) => {
    setSongs(list);
    setQueueSource(source);
  };

  const searchSongs = async (term, isInitialLoad = false) => {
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
      setSearchResults(mapped);

      if (isInitialLoad) {
        setSongs(mapped);
        setQueueSource("search");
        setCurrentSong(mapped[0]);
        setIsPlaying(false);
      }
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
    searchSongs("K-pop", true);
  }, []);

  // 플레이리스트 생성
  const createPlaylist = (name) => {
    const trimmedName = name.trim();

    if (!trimmedName) return;

    const newPlaylist = {
      id: crypto.randomUUID(),
      name: trimmedName,
      tracks: [],
    };

    setPlaylists((prev) => [...prev, newPlaylist]);
  };

  // 플레이리스트 이름 수정
  const renamePlaylist = (id, name) => {
    const trimmedName = name.trim();

    if (!trimmedName) return;

    setPlaylists((prev) =>
      prev.map((playlist) =>
        playlist.id === id ? { ...playlist, name: trimmedName } : playlist,
      ),
    );
  };

  // 플레이리스트 삭제
  const deletePlaylist = (id) => {
    setPlaylists((prev) => prev.filter((playlist) => playlist.id !== id));

    setSelectedPlaylistId((prev) => (prev === id ? null : prev));
  };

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
        playlists={playlists}
        selectedPlaylistId={selectedPlaylistId}
        setSelectedPlaylistId={setSelectedPlaylistId}
        createPlaylist={createPlaylist}
        renamePlaylist={renamePlaylist}
        deletePlaylist={deletePlaylist}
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
        <a className="link" href="https://github.com/choubari/"></a>
      </h4>
    </div>
  );
}

export default App;
