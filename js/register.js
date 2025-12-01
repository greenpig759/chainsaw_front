// js/register.js

document.addEventListener("DOMContentLoaded", () => {
    
    const formHeader = document.getElementById("form-header");
    const submitButton = document.getElementById("submit-button");
    const titleInput = document.getElementById("title");
    const form = document.getElementById("register-form");
    
    const loadingSpinner = document.getElementById("loading-spinner");
    const loadingText = document.getElementById("loading-text");

    // ⭐️ 이전 계약 그룹은 이제 항상 보입니다 (변수 필요 없음)

    // --- 1. 라디오 버튼 변경 감지 (UI 토글) ---
    const radioButtons = document.querySelectorAll('input[name="contractType"]');
    
    radioButtons.forEach(radio => {
        radio.addEventListener("change", (e) => {
            if (e.target.value === "PERSONAL") {
                // [개인 계약 모드]
                formHeader.className = "card-header bg-primary text-white";
                titleInput.placeholder = "예: 부동산 임대차 계약서";
                
                submitButton.className = "btn btn-primary btn-lg";
                submitButton.innerHTML = '<i class="bi bi-cloud-arrow-up-fill me-2"></i>개인 계약 저장하기';
            } else {
                // [기업 약관 모드]
                formHeader.className = "card-header bg-success text-white";
                titleInput.placeholder = "예: 서비스 이용약관 v1.2";
                
                submitButton.className = "btn btn-success btn-lg";
                submitButton.innerHTML = '<i class="bi bi-megaphone-fill me-2"></i>약관 공지 등록하기';
            }
            // ⭐️ 중요: 여기서 previous-contract-group을 숨기는 코드를 삭제했습니다.
        });
    });

    // --- 2. 폼 제출 (데이터 전송) ---
    form.addEventListener("submit", async (event) => {
        event.preventDefault();

        // UI 잠금
        submitButton.disabled = true;
        loadingSpinner.style.display = "block";

        // 값 가져오기
        const type = document.querySelector('input[name="contractType"]:checked').value;
        const title = document.getElementById("title").value;
        const file = document.getElementById("contract-file").files[0];
        const previousId = document.getElementById("previous-contract-id").value;

        // 로딩 텍스트
        loadingText.textContent = "IPFS 업로드 및 블록체인 기록 중입니다...";

        // FormData 생성
        const formData = new FormData();
        formData.append("type", type);
        formData.append("title", title);
        formData.append("file", file);

        // ⭐️ (핵심 수정) 개인/기업 상관없이 값이 있으면 무조건 보냅니다.
        if (previousId) {
            formData.append("previousContractId", previousId);
        }

        try {
            // 백엔드 전송
            const response = await fetchSecure("/api/contracts", {
                method: "POST",
                body: formData
            });

            // 성공 알림
            const shortHash = response.txHash ? response.txHash.substring(0, 15) + "..." : "N/A";
            
            if (type === "PERSONAL") {
                alert(`✅ 개인 계약이 저장되었습니다!\n(Tx: ${shortHash})`);
            } else {
                alert(`✅ 기업 약관이 공지되었습니다!\n(Tx: ${shortHash})`);
            }

            window.location.href = "/dashboard.html";

        } catch (error) {
            console.error("등록 실패:", error);
            alert("등록 실패: " + error.message);
            
            // UI 복구
            submitButton.disabled = false;
            loadingSpinner.style.display = "none";
        }
    });
});