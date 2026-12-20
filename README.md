# 한동 뮤직 플레이 리스트
## 프로젝트 소개
itunes Search API를 이용한 음악 검색 및 30초 미리듣기, 플레이리스트 관리, 음악 재생 가능한 웹 프로그램입니다. 별도의 회원가입과 음악 검색 없이 음악을 검색과 플레이리스트 관리를 통해 유료 음악 스트리밍 구독 전 자신의 취향을 미리 탐색할 수 있습니다.

## 주요 기능 및 차별성
### 주요기능
- 음악 검색 - itunes Search API를 이용한 곡명과 아티스트 검색 및 음악 미리듣기
- 음악 재생 제어 - 재생, 일시정지, 전곡 다음곡 이동, 셔플, 반복, 볼퓸 조절 및 음소거
- 플레이리스트 관리 - 플레이리스트 생성, 조회, 수정, 삭제
- 곡 관리 및 메모 - 플레이리스트에 곡 추가 및 삭제 곡별 메모 기능
- 데이터 유지 - local Storage를 이용한 브라우저별 음악 관리

### 차별성(기존 오픈소스 대비)
- 음악 API를 이용한 폭 넓은 음악 검색
- 셔플 반복 볼륨 조절 등 재생 기능 확장
- 개인 플레이스트 관리

## 사용 기술 및 CSS Fraomework
### Frontend
- React
- JavaScript

### 개발 빌드
- Vite

### 외부 API
iTunes Search API

### 데이터 저장
- localStorage

### CSS Framework
- Bootstrap 5.3

### Style
- SCSS

### 배포
- Vercel

## 설치 및 실행 방법
사전
- Node.js 및 npm 설치

실행
1. Repository 복제
git clone https://github.com/2026OSS/2026OSS_TeamProject.git

2. 프로젝트 폴더 이동
cd 2026OSS_TeamProject

3. 의존성 설치
npm install

4. 개발 서버 실행
npm run dev

## 원본 오픈소스 URL 및 License
https://github.com/choubari/React-LoFi-Music-App

명시된 license 없음

## Vercel 배포 URL
### 배포 사이트
https://2026-oss-team-project.vercel.app/

### github repository
https://github.com/2026OSS/2026OSS_TeamProject

## 팀원별 담당 기능
> 명수호
- 	재생 기능 확장(반복, 셔플, 볼륨 조절 음소거), 플레이리스트 CRUD

> 박동민
- 	음악 검색 및 API 연동, 플레이리스트 내 곡 관리
