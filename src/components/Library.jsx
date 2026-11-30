import React from "react";
import LibrarySong from "./LibrarySong";

const Library = ({
  songs,
  setCurrentSong,
  searchQuery,
  setSearchQuery,
  audioRef,
  isPlaying,
  setSongs,
  libraryStatus,
  loading,
  error,
}) => {
  return (
    <div className={`library ${libraryStatus ? "active-library" : ""} `}>
      <h2>Library</h2>

      <input
        className="library-search"
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        placeholder="곡 또는 아티스트 검색"
      />
      {loading && <p className="library-empty">검색 중...</p>}
      {error && <p className="library-empty">{error}</p>}

      <div className="library-songs">
        {songs.map((song) => (
          <LibrarySong
            songs={songs}
            setSongs={setSongs}
            setCurrentSong={setCurrentSong}
            song={song}
            key={song.id}
            audioRef={audioRef}
            isPlaying={isPlaying}
          />
        ))}
      </div>
    </div>
  );
};

export default Library;