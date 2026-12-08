import React, { useState } from "react";

const LibrarySong = ({
  song,
  songs,
  setCurrentSong,
  audioRef,
  isPlaying,
  setSongs,
  mode,
  onUpdateMemo,
  onRemove,
}) => {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");

  const songSelectHandler = async () => {
    await setCurrentSong(song);
    const newSongs = songs.map((newSong) => {
      if (newSong.id === song.id) {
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
    if (isPlaying) audioRef.current.play();
  };

  const stop = (e) => e.stopPropagation();

  const startEdit = (e) => {
    stop(e);
    setDraft(song.memo || "");
    setEditing(true);
  };
  const saveMemo = (e) => {
    stop(e);
    onUpdateMemo(song.id, draft.trim());
    setEditing(false);
  };
  const cancelEdit = (e) => {
    stop(e);
    setEditing(false);
  };

  return (
    <div
      onClick={songSelectHandler}
      className={`library-song ${song.active ? "selected" : ""}`}
    >
      <img alt={song.name} src={song.cover}></img>
      <div className="song-description">
        <h3>{song.name}</h3>
        <h4>{song.artist}</h4>
        {mode === "mine" && !editing && song.memo && (
          <p className="song-memo">메모: {song.memo}</p>
        )}
        {mode === "mine" && editing && (
          <div className="memo-edit" onClick={stop}>
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && saveMemo(e)}
              placeholder="메모 입력"
              maxLength={50}
              autoFocus
            />
            <button onClick={saveMemo}>저장</button>
            <button onClick={cancelEdit}>취소</button>
          </div>
        )}
        {mode === "mine" && !editing && (
          <div className="song-actions">
            <button onClick={startEdit}>메모 수정</button>
            <button
              onClick={(e) => {
                stop(e);
                onRemove(song.id);
              }}
            >
              삭제
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default LibrarySong;
