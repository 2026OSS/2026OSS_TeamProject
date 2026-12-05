import React from "react";
import LibrarySong from "./LibrarySong";

const Library = ({
  setCurrentSong,
  searchQuery,
  setSearchQuery,
  audioRef,
  isPlaying,
  libraryStatus,
  loading,
  error,
  currentSong,
  searchResults,
  myLibrary,
  libraryTab,
  setLibraryTab,
  setQueue,
  addToLibrary,
  updateMemo,
  removeFromLibrary,
}) => {
  const isMine = libraryTab === "mine";
  // 탭에 따라 보여줄 목록을 고르고, 현재 재생 중인 곡은 id로 선택 표시
  const list = (isMine ? myLibrary : searchResults).map((song) => ({
    ...song,
    active: song.id === currentSong.id,
  }));
  const alreadyAdded = myLibrary.some((s) => s.id === currentSong.id);

  return (
    <div className={`library ${libraryStatus ? "active-library" : ""} `}>
      <h2>Library</h2>

      <div className="library-tabs">
        <button
          className={!isMine ? "tab-active" : ""}
          onClick={() => setLibraryTab("search")}
        >
          검색 결과
        </button>
        <button
          className={isMine ? "tab-active" : ""}
          onClick={() => setLibraryTab("mine")}
        >
          내 라이브러리 ({myLibrary.length})
        </button>
      </div>

      {!isMine && (
        <>
          <input
            className="library-search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="곡 또는 아티스트 검색"
          />
          {loading && <p className="library-empty">검색 중...</p>}
          {error && <p className="library-empty">{error}</p>}
          <button
            className="library-add"
            disabled={alreadyAdded || currentSong.id === "empty"}
            onClick={() => addToLibrary(currentSong)}
          >
            {alreadyAdded
              ? "이미 내 라이브러리에 있음"
              : "현재 곡을 내 라이브러리에 추가"}
          </button>
        </>
      )}

      {isMine && myLibrary.length === 0 && (
        <p className="library-empty">
          비어 있습니다. 검색 결과에서 곡을 선택한 뒤 추가 버튼을 누르세요.
        </p>
      )}

      <div className="library-songs">
        {list.map((song) => (
          <LibrarySong
            songs={list}
            setSongs={(newList) => setQueue(newList, libraryTab)}
            setCurrentSong={setCurrentSong}
            song={song}
            key={song.id}
            audioRef={audioRef}
            isPlaying={isPlaying}
            mode={libraryTab}
            onUpdateMemo={updateMemo}
            onRemove={removeFromLibrary}
          />
        ))}
      </div>
    </div>
  );
};

export default Library;
