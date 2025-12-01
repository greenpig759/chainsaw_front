// js/api.js

// ⭐️ 백엔드 서버 주소 상수 정의 (매우 중요!)
// (스프링부트가 실행 중인 포트여야 합니다. application.yml의 server.port 확인)
const BACKEND_URL = "https://irish-unfurnitured-firstly.ngrok-free.dev";

/**
 * ⭐️ 보안 API를 호출하는 공통 함수
 */
async function fetchSecure(url, options = {}) {
    
    // 1. 토큰 가져오기 (이름 확인 필수!)
    const token = localStorage.getItem("chainsaw-access-token");

    if (!token) {
        alert("로그인이 필요합니다.");
        window.location.href = "/";
        throw new Error("No token found");
    }

    // 2. 기본 헤더 설정 (Authorization만 먼저 넣음)
    const headers = {
        ...options.headers,
        'Authorization': `Bearer ${token}`
    };

    // 3. Body가 FormData가 "아닐 때만" JSON 헤더를 추가
    // (FormData일 때는 브라우저가 알아서 boundary를 붙여야 하므로 건드리면 안 됨)
    if (!(options.body instanceof FormData)) {
        headers['Content-Type'] = 'application/json';
    }

    try {
        // 4. ⭐️ (핵심 수정) URL 앞에 백엔드 주소를 붙여서 "절대 경로"로 만듭니다.
        // 예: "/api/contracts" -> "http://localhost:8081/api/contracts"
        const fullUrl = BACKEND_URL + url;

        // 5. 요청 전송
        const response = await fetch(fullUrl, { ...options, headers });

        // 6. 401 (토큰 만료) 처리
        if (response.status === 401) {
            console.error("액세스 토큰 만료됨.");
            alert("세션이 만료되었습니다. 다시 로그인해 주세요.");
            
            localStorage.removeItem("chainsaw-access-token");
            localStorage.removeItem("chainsaw-refresh-token");
            window.location.href = "/";
            throw new Error("Unauthorized (401)");
        }
        
        // 7. 기타 에러 처리
        if (!response.ok) {
            // 백엔드에서 보낸 에러 메시지가 있다면 읽어옴
            const errorText = await response.text(); 
            throw new Error(`API 요청 실패 (${response.status}): ${errorText}`);
        }

        // 8. 성공 시 JSON 파싱 (응답이 비어있지 않다면)
        const text = await response.text();
        return text ? JSON.parse(text) : {};

    } catch (error) {
        console.error("API 호출 중 오류:", error);
        throw error;
    }
}