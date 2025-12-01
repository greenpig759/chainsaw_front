// js/main.js

document.addEventListener("DOMContentLoaded", function() {
    
    const googleLoginButton = document.getElementById("googleLoginBtn");

    if (googleLoginButton) {
        googleLoginButton.addEventListener("click", function() {
            
            console.log("백엔드로 구글 로그인을 요청합니다.");

            // 1. 백엔드(localhost:8080)가 열어둔 구글 로그인 시작점으로 이동시킵니다.
            // 2. "/oauth2/authorization/google" 은 Spring Security OAuth2가
            //    자동으로 만들어주는 '약속된' 주소입니다.
            window.location.href = 'https://irish-unfurnitured-firstly.ngrok-free.dev/oauth2/authorization/google';
        });
    } else {
        console.error("오류: 'googleLoginBtn' ID를 가진 버튼을 찾을 수 없습니다.");
    }

});