const SERVER_URL = "http://localhost:8000/api/v1/chat";

const userInput = document.getElementById("user-input");
const sendBtn = document.getElementById("send-btn");
const chatHistory = document.getElementById("chat-history");
const todoListEl = document.getElementById("todo-list");

// 초기 상태 데이터
let todos = [
  { 
    id: 1, 
    text: "정찰 로봇 1호기 메인보드 펌웨어 업데이트", 
    completed: false,
    details: ["현재 버전: v2.1.0 확인", "업데이트 파일 다운로드 및 무결성 검사", "재부팅 후 센서 캘리브레이션 진행"]
  },
  { 
    id: 2, 
    text: "방어구역 B섹터 열화상 카메라 점검", 
    completed: false,
    details: ["렌즈 오염도 체크", "야간 모드 전환 테스트"]
  }
];
let nextId = 3;

// 1. 화면 렌더링 (삭제 버튼 추가)
function renderTodos() {
  todoListEl.innerHTML = "";
  todos.forEach(todo => {
    const li = document.createElement("li");
    li.className = `todo-item ${todo.completed ? "completed" : ""}`;

    const mainDiv = document.createElement("div");
    mainDiv.className = "todo-main";

    // 체크박스
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "todo-checkbox";
    checkbox.checked = todo.completed;
    checkbox.addEventListener("change", (e) => {
      todo.completed = e.target.checked;
      renderTodos();
    });
    checkbox.addEventListener("click", (e) => e.stopPropagation());

    // 텍스트와 ID
    const idSpan = document.createElement("span");
    idSpan.className = "todo-id";
    idSpan.textContent = `[TASK-${todo.id}]`;

    const textSpan = document.createElement("span");
    textSpan.className = "todo-text";
    textSpan.textContent = todo.text;

    // 💡 [추가됨] 삭제 버튼
    const deleteBtn = document.createElement("button");
    deleteBtn.className = "todo-delete-btn";
    deleteBtn.textContent = "DEL";
    
    // 삭제 버튼 클릭 이벤트
    deleteBtn.addEventListener("click", (e) => {
      e.stopPropagation(); // 아코디언 열림 방지
      todos = todos.filter(t => t.id !== todo.id); // 배열에서 해당 id 삭제
      renderTodos(); // 화면 갱신
    });

    // 메인 컨테이너에 요소들 조립
    mainDiv.appendChild(checkbox);
    mainDiv.appendChild(idSpan);
    mainDiv.appendChild(textSpan);
    mainDiv.appendChild(deleteBtn); // 삭제 버튼 맨 끝에 배치

    // 세부 일정 영역 (아코디언)
    const detailsDiv = document.createElement("div");
    detailsDiv.className = "todo-details";
    if (todo.details && todo.details.length > 0) {
      const ul = document.createElement("ul");
      todo.details.forEach(detail => {
        const detailLi = document.createElement("li");
        detailLi.textContent = detail;
        ul.appendChild(detailLi);
      });
      detailsDiv.appendChild(ul);
    } else {
      detailsDiv.innerHTML = "<span style='color: #8b949e;'>등록된 세부 일정이 없습니다.</span>";
    }

    // 메인 영역 클릭 시 아코디언 토글
    mainDiv.addEventListener("click", () => {
      const isHidden = detailsDiv.style.display === "none" || detailsDiv.style.display === "";
      detailsDiv.style.display = isHidden ? "block" : "none";
    });

    li.appendChild(mainDiv);
    li.appendChild(detailsDiv);
    todoListEl.appendChild(li);
  });
}

// 2. 채팅 말풍선 렌더링
function appendMessage(sender, message) {
  const msgDiv = document.createElement("div");
  msgDiv.className = `message ${sender}`;
  msgDiv.textContent = message;
  chatHistory.appendChild(msgDiv);
  chatHistory.scrollTop = chatHistory.scrollHeight;
}

// 3. 백엔드 통신 및 스마트 제어 로직
async function getChatResponse(userMessage) {
  try {
    // 1) 백엔드로 메시지 전송 (RAG 기반 답변 도출용)
    const response = await axios.post(SERVER_URL, {
      messages: [
        { role: "system", content: "너는 사용자의 명령을 분석해 To-Do 리스트를 관리하는 시스템이야." },
        { role: "user", content: userMessage }
      ]
    });
    
    // 2) 서버의 순수 답변 화면에 출력 (백엔드가 켜져있을 경우)
    const botReply = response.data;
    const replyText = typeof botReply === 'string' ? botReply : botReply.content || botReply.message || JSON.stringify(botReply);
    appendMessage("bot", replyText);

  } catch (error) {
    console.warn("서버 응답 없음. 로컬 시스템 제어로 전환합니다.");
  }

  // 💡 [개선됨] 프론트엔드 자체 명령어 분석 (NLP 시뮬레이션)
  // 문장에서 숫자(Task ID)를 추출합니다. 예: "1번 완료해" -> 1 추출
  const matchId = userMessage.match(/\d+/);
  const targetId = matchId ? parseInt(matchId[0]) : null;

  setTimeout(() => {
    if (userMessage.includes("삭제") || userMessage.includes("지워")) {
      if (targetId) {
        todos = todos.filter(t => t.id !== targetId);
        appendMessage("bot", `[SYSTEM] TASK-${targetId} 항목이 데이터베이스에서 삭제되었습니다.`);
        renderTodos();
      } else {
        appendMessage("bot", `[SYSTEM] 오류: 삭제할 TASK 번호를 명시해주십시오. (예: "2번 지워줘")`);
      }
    } 
    else if (userMessage.includes("완료") || userMessage.includes("끝내")) {
      if (targetId) {
        const task = todos.find(t => t.id === targetId);
        if (task) {
          task.completed = true;
          appendMessage("bot", `[SYSTEM] TASK-${targetId} 항목이 완료 처리되었습니다.`);
          renderTodos();
        } else {
          appendMessage("bot", `[SYSTEM] 오류: TASK-${targetId} 항목을 찾을 수 없습니다.`);
        }
      } else {
        appendMessage("bot", `[SYSTEM] 오류: 완료할 TASK 번호를 명시해주십시오.`);
      }
    } 
    else if (userMessage.includes("추가") || userMessage.includes("등록")) {
      // '추가해줘', '등록해' 등의 불필요한 서술어를 제거하고 제목만 추출
      let newText = userMessage.replace(/(추가해줘|추가해|등록해줘|등록해|추가|등록)/g, "").trim();
      if(newText === "") newText = "새로운 임무"; // 빈칸 방지
      
      todos.push({ 
        id: nextId++, 
        text: newText,
        completed: false, 
        details: ["음성/텍스트 명령으로 등록된 임무"] 
      });
      appendMessage("bot", `[SYSTEM] 신규 임무가 시스템에 등록되었습니다.`);
      renderTodos();
    }
  }, 300); // 챗봇 응답 후 약간의 딜레이를 주어 자연스럽게 연출
}

// 이벤트 리스너
sendBtn.addEventListener("click", () => {
  const text = userInput.value.trim();
  if (!text) return;
  appendMessage("user", `> ${text}`);
  userInput.value = "";
  getChatResponse(text);
});

userInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") sendBtn.click();
});

// 초기화
renderTodos();