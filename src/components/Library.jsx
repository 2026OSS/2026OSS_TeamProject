import React, { useState } from "react";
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
  playlists,
  selectedPlaylistId,
  setSelectedPlaylistId,
  createPlaylist,
  renamePlaylist,
  deletePlaylist,
}) => {
  // 플리 생성과 플리 이름 변경과 관련된 hook
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newPlaylistName, setNewPlaylistName] = useState("");
  const [isRenaming, setIsRenaming] = useState(false);
  const [renameDraft, setRenameDraft] = useState("");

  // 현재 선택된 플레이리스트 - app.jsx에서는 id만 찾기 때문에 여기서 해당 플리를 찾는다.
  const selectedPlaylist = playlists.find(
    (playlist) => playlist.id === selectedPlaylistId,
  );

  // 기존 검색 결과 / 내 라이브러리 택
  const isMine = libraryTab === "mine";

  // 탭에 따라 보여줄 목록을 고르고, 현재 재생 중인 곡은 id로 선택 표시
  const list = (isMine ? myLibrary : searchResults).map((song) => ({
    ...song,
    active: song.id === currentSong.id,
  }));

  const alreadyAdded = myLibrary.some(
    (song) => String(song.id) === String(currentSong.id),
  );

  // 플레이리스트 선택
  const openPlaylist = (id) => {
    setSelectedPlaylistId(id);
    setLibraryTab("search");
  };

  // 플레이리스트 목록으로 돌아가기
  const goBack = () => {
    setSelectedPlaylistId(null);
    setIsRenaming(false);
  };

  // 플레이리스트 생성
  const handleCreate = (e) => {
    e.preventDefault();

    if (!newPlaylistName.trim()) return;

    createPlaylist(newPlaylistName);
    setNewPlaylistName("");
    setShowCreateForm(false);
  };

  // 이름 변경 시작
  const startRename = () => {
    setRenameDraft(selectedPlaylist.name);
    setIsRenaming(true);
  };

  // 이름 변경 저장
  const handleRename = (e) => {
    e.preventDefault();

    if (!renameDraft.trim()) return;

    renamePlaylist(selectedPlaylist.id, renameDraft);
    setIsRenaming(false);
  };

  // 플레이리스트 삭제
  const handleDelete = () => {
    if (!selectedPlaylist) return;

    const confirmed = window.confirm(
      `"${selectedPlaylist.name}" 플레이리스트를 삭제하시겠습니까?`,
    );

    if (!confirmed) return;

    deletePlaylist(selectedPlaylist.id);
    setIsRenaming(false);
  };

  // 현재 재생 대기열의 출처 결정
  const queueSource = isMine ? `playlist:${selectedPlaylistId}` : "search";

  return (
    <div className={`library ${libraryStatus ? "active-library" : ""}`}>
      {/* 1. 플레이리스트 목록 화면 */}
      {!selectedPlaylist ? (
        <>
          <div className="playlist-header">
            <h2>Library</h2>

            <button
              type="button"
              onClick={() => setShowCreateForm(!showCreateForm)}
            >
              + 생성
            </button>
          </div>

          {showCreateForm && (
            <form className="playlist-form" onSubmit={handleCreate}>
              <input
                value={newPlaylistName}
                onChange={(e) => setNewPlaylistName(e.target.value)}
                placeholder="플레이리스트 이름"
                maxLength={50}
              />

              <button type="submit">생성</button>
              <button type="button" onClick={() => setShowCreateForm(false)}>
                취소
              </button>
            </form>
          )}

          <div className="playlist-list">
            {playlists.map((playlist) => (
              <button
                type="button"
                className="playlist-item"
                key={playlist.id}
                onClick={() => openPlaylist(playlist.id)}
              >
                <span>♫</span>
                <strong>{playlist.name}</strong>
                <small>{playlist.tracks.length}곡</small>
              </button>
            ))}
          </div>
        </>
      ) : (
        /* 2. 선택한 플레이리스트 상세 화면 */
        <>
          <div className="playlist-header">
            <button type="button" onClick={goBack}>
              ←
            </button>

            {isRenaming ? (
              <form className="playlist-form" onSubmit={handleRename}>
                <input
                  value={renameDraft}
                  onChange={(e) => setRenameDraft(e.target.value)}
                  maxLength={50}
                />
                <button type="submit">저장</button>
                <button type="button" onClick={() => setIsRenaming(false)}>
                  취소
                </button>
              </form>
            ) : (
              <>
                <h2>{selectedPlaylist.name}</h2>

                <div className="playlist-actions">
                  <button type="button" onClick={startRename}>
                    이름 변경
                  </button>

                  <button type="button" onClick={handleDelete}>
                    삭제
                  </button>
                </div>
              </>
            )}
          </div>

          {/* 기존 검색 결과 / 내 라이브러리 탭 재사용 */}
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
              플레이리스트 ({myLibrary.length})
            </button>
          </div>

          {/* 기존 검색 UI 재사용 */}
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
                  ? "이미 플레이리스트에 있음"
                  : `현재 곡을 ${selectedPlaylist.name}에 추가`}
              </button>
            </>
          )}

          {/* 선택한 플레이리스트가 비어 있을 때 */}
          {isMine && myLibrary.length === 0 && (
            <p className="library-empty">
              비어 있습니다. 검색 결과에서 곡을 선택한 뒤 추가 버튼을 누르세요.
            </p>
          )}

          {/* 기존 LibrarySong 컴포넌트 재사용 */}
          <div className="library-songs">
            {list.map((song) => (
              <LibrarySong
                key={song.id}
                song={song}
                songs={list}
                setSongs={(newList) => setQueue(newList, queueSource)}
                setCurrentSong={setCurrentSong}
                audioRef={audioRef}
                isPlaying={isPlaying}
                mode={libraryTab}
                onUpdateMemo={updateMemo}
                onRemove={removeFromLibrary}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default Library;
