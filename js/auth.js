// js/auth.js

(function() {
    const params = new URLSearchParams(window.location.search);
    
    const accessToken = params.get("accessToken");
    const refreshToken = params.get("refreshToken");

    if (accessToken && refreshToken) {
        console.log("새로운 인증 정보를 받았습니다. 기존 정보를 삭제하고 갱신합니다.");
        
        // ⭐️ [핵심 추가] 기존에 남아있던 찌꺼기 토큰들을 확실하게 삭제합니다.
        localStorage.removeItem("chainsaw-access-token");
        localStorage.removeItem("chainsaw-refresh-token");

        // ⭐️ 그 다음, 새로운 토큰을 저장합니다.
        localStorage.setItem("chainsaw-access-token", accessToken);
        localStorage.setItem("chainsaw-refresh-token", refreshToken);
        
        // 대시보드로 이동
        window.location.replace("/dashboard.html");
    } else {
        console.error("토큰 획득 실패. 다시 로그인해주세요.");
        // 실패 시에도 혹시 모를 잔여 토큰 삭제
        localStorage.removeItem("chainsaw-access-token");
        localStorage.removeItem("chainsaw-refresh-token");
        
        window.location.replace("/");
    }
})();