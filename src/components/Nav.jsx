import React from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faMusic,
  faCompactDisc,
  faTimes,
} from "@fortawesome/free-solid-svg-icons";

const Nav = ({ libraryStatus, setLibraryStatus }) => {
  return (
    <nav className="site-nav container-fluid d-flex align-items-center justify-content-between">
      <h1 className="nav-title mb-0">
        Chill <FontAwesomeIcon icon={faCompactDisc} /> Choub
      </h1>

      <button
        type="button"
        className="library-toggle btn btn-outline-dark d-flex align-items-center gap-2"
        onClick={() => setLibraryStatus(!libraryStatus)}
        aria-label={libraryStatus ? "라이브러리 닫기" : "라이브러리 열기"}
        aria-expanded={libraryStatus}
      >
        {!libraryStatus && <span className="d-none d-xl-inline">Library</span>}

        <FontAwesomeIcon icon={libraryStatus ? faTimes : faMusic} />
      </button>
    </nav>
  );
};

export default Nav;
