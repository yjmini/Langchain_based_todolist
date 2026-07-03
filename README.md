# LangChain Based Todo List

LangChain과 Ollama 로컬 LLM을 연결해 자연어 명령으로 할 일을 관리하는 웹 기반 Todo List 프로젝트입니다.

## 프로젝트 개요

Express 서버가 LangChain을 통해 Ollama 모델(`qwen3:14b`)과 통신하고, Vanilla JavaScript 클라이언트가 채팅 UI와 Todo List UI를 함께 제공합니다. 사용자는 터미널 명령처럼 자연어를 입력하고, 응답을 확인하면서 작업 목록을 관리할 수 있습니다.

## 주요 기능

- LangChain `initChatModel` 기반 로컬 LLM 호출
- Ollama 서버 연동
- `/api/v1/chat` REST API 제공
- Tactical UI 스타일의 채팅/할 일 화면
- Todo 추가, 완료 체크, 삭제, 상세 항목 표시
- 클라이언트와 서버 분리 구조

## 기술 스택

- **AI**: LangChain, Ollama, Qwen3
- **Backend**: Node.js, Express, Morgan, CORS
- **Frontend**: HTML, CSS, Vanilla JavaScript
- **API**: REST JSON API

## 프로젝트 구조

```text
.
├── server/
│   ├── index.mjs          # Express + LangChain API 서버
│   └── package.json
└── client/
    ├── index.html         # Todo/Chat UI
    ├── app.js             # Todo state 및 API 호출
    └── style.css
```

## 핵심 구현 내용

### 1. 로컬 LLM API 래핑
서버에서 Ollama 기반 `qwen3:14b` 모델을 초기화하고, 클라이언트의 메시지를 `/api/v1/chat` 엔드포인트로 받아 LLM 응답을 반환합니다.

### 2. 입력 검증 처리
`messages` 값이 문자열 또는 배열인지 확인하고, 빈 입력이나 잘못된 타입은 400 응답으로 처리해 API 오류를 명확히 구분합니다.

### 3. Todo UI 상태 관리
클라이언트는 배열 기반 상태로 todo를 관리하며 완료 체크, 삭제, 상세 내용 표시를 브라우저에서 즉시 반영합니다.

## 실행 방법

```bash
# Ollama 모델 준비
ollama pull qwen3:14b
ollama serve
```

```bash
# 서버 실행
cd server
npm install
node index.mjs
```

`client/index.html`을 브라우저에서 열면 `http://localhost:8000/api/v1/chat` 서버와 통신합니다.

---
LangChain과 로컬 LLM을 Todo UI에 연결한 웹 실습 프로젝트입니다.
