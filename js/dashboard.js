// js/dashboard.js

// ⭐️ 스마트 컨트랙트 주소 (배포 후 얻은 주소로 꼭 변경하세요!)
const SMART_CONTRACT_ADDRESS = "0x5FbDB2315678afecb367f032d93F642f64180aa3"; 

document.addEventListener("DOMContentLoaded", () => {
    loadDashboardData();

    // 로그아웃 버튼
    document.getElementById("logoutButton")?.addEventListener("click", () => {
        localStorage.removeItem("chainsaw-access-token");
        localStorage.removeItem("chainsaw-refresh-token");
        alert("로그아웃되었습니다.");
        window.location.href = "/";
    });

    // 검색창 엔터키
    document.getElementById("search-input")?.addEventListener("keypress", (e) => {
        if (e.key === "Enter") filterBrowseList();
    });
});

/**
 * ⭐️ 전체 데이터 로드 및 탭별 렌더링
 */
async function loadDashboardData() {
    const myContractsList = document.getElementById("my-completed-list");
    const subscribedList = document.getElementById("subscription-list");
    const browseList = document.getElementById("browse-list");

    try {
        const data = await fetchSecure("/api/dashboard");
        console.log("받은 데이터:", data);

        // 1. [내 계약] -> showSubscribe = false
        renderList(myContractsList, data.myContracts, "등록된 계약이 없습니다.", false);

        // 2. [구독한 약관] -> showSubscribe = false
        renderList(subscribedList, data.subscribedTerms, "구독 중인 기업이 없습니다.", false);

        // 3. [약관 살펴보기] -> showSubscribe = true (구독 버튼 표시)
        // (검색 기능을 위해 전역 변수에 저장)
        window.allBrowseData = data.browseTerms || [];
        renderList(browseList, data.browseTerms, "등록된 기업 약관이 없습니다.", true);

    } catch (error) {
        console.error("데이터 로드 실패:", error);
    }
}

function renderList(container, list, emptyMsg, showSubscribe) {
    if (!container) return;
    container.innerHTML = "";

    if (list && list.length > 0) {
        list.forEach(item => {
            container.insertAdjacentHTML('beforeend', createContractHtml(item, showSubscribe));
        });
    } else {
        container.innerHTML = `<div class="p-5 text-center text-muted">${emptyMsg}</div>`;
    }
}

/**
 * ⭐️ HTML 생성 함수 (모든 버튼 로직 포함)
 */
function createContractHtml(item, showSubscribe) {
    const dateStr = item.createdAt ? new Date(item.createdAt).toLocaleDateString() : "날짜 없음";
    const txHash = item.txHash || item.tsHash || "";
    const shortTx = txHash ? txHash.substring(0, 10) + '...' : 'N/A';

    let badge = "";
    let icon = "bi-file-earmark-text";
    if (item.type === "CORPORATE") {
        badge = '<span class="badge bg-success me-2">약관</span>';
        icon = "bi-building";
    } else {
        badge = '<span class="badge bg-primary me-2">개인</span>';
    }

    const creatorInfo = item.parties || item.creator || "정보 없음";
    const creatorEmail = item.creatorEmail || "";

    // --- 버튼 그룹 생성 ---
    let actionButtons = "";

    if (showSubscribe) {
        // [약관 살펴보기 탭] -> 구독 버튼
        const targetId = creatorEmail || item.creatorName;
        if (targetId) {
            actionButtons = `
                <button class="btn btn-sm btn-outline-success ms-2" 
                        onclick="event.preventDefault(); subscribe('${targetId}')">
                    <i class="bi bi-plus-circle me-1"></i>구독
                </button>
            `;
        }
    } else {
        // [내 계약 & 구독 탭] -> 보유자 / 이력 버튼
        const cid = item.fileUrl ? item.fileUrl.split("/ipfs/")[1] : "";
        
        let buttonsHtml = `
            <button class="btn btn-sm btn-outline-primary" 
                    onclick="event.preventDefault(); showParticipants('${cid}')">
                <i class="bi bi-people me-1"></i>보유자
            </button>
        `;

        if (item.previousContractId) {
            buttonsHtml += `
                <button class="btn btn-sm btn-outline-secondary ms-1" 
                        onclick="event.preventDefault(); showHistory(${item.contractId})">
                    <i class="bi bi-clock-history me-1"></i>이력
                </button>
            `;
        }
        actionButtons = `<div class="btn-group">${buttonsHtml}</div>`;
    }

    // --- Tx 복사 버튼 ---
    const txCopyButton = txHash ? `
        <button class="btn btn-link btn-sm p-0 ms-2 text-secondary" 
                onclick="event.preventDefault(); event.stopPropagation(); copyToClipboard('${txHash}')"
                title="트랜잭션 해시 복사">
            <i class="bi bi-files"></i>
        </button>
    ` : "";

    return `
        <a href="${item.fileUrl}" target="_blank" class="list-group-item list-group-item-action p-3">
            <div class="d-flex w-100 justify-content-between align-items-center mb-2">
                <h6 class="mb-0 fw-bold text-dark text-truncate" style="max-width: 70%;">
                    ${badge}
                    <i class="${icon} me-1 text-secondary"></i>
                    ${item.title}
                </h6>
                <small class="text-muted">${dateStr}</small>
            </div>
            
            <div class="d-flex justify-content-between align-items-end mt-2">
                <div>
                    <small class="text-muted d-block mb-1">
                        <i class="bi bi-person-circle me-1"></i>${creatorInfo} ${creatorEmail ? `(${creatorEmail})` : ''}
                    </small>
                    <div class="d-flex align-items-center">
                        <span class="badge bg-light text-secondary border">Tx: ${shortTx}</span>
                        ${txCopyButton}
                    </div>
                </div>
                <div>${actionButtons}</div>
            </div>
        </a>
    `;
}

// ==============================
//       기능 함수들
// ==============================

// 1. 구독
async function subscribe(targetEmail) {
    if (!confirm(`'${targetEmail}' 님을 구독하시겠습니까?`)) return;
    try {
        await fetchSecure("/api/subscriptions", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ targetEmail: targetEmail })
        });
        alert("구독 완료! '구독한 약관' 탭에서 확인하세요.");
        loadDashboardData(); 
    } catch (error) {
        alert("구독 실패: " + error.message);
    }
}

// 2. 보유자 확인 (모달)
async function showParticipants(cid) {
    if (!cid) return alert("파일 정보(CID)가 없습니다.");
    
    const list = document.getElementById("participants-list");
    if(list) list.innerHTML = '<li class="list-group-item text-center">로딩 중...</li>';
    
    const modalEl = document.getElementById('participantsModal');
    const modal = new bootstrap.Modal(modalEl);
    modal.show();

    try {
        const users = await fetchSecure(`/api/contracts/participants?cid=${cid}`);
        
        if(list) {
            list.innerHTML = "";
            if (!users || users.length === 0) {
                list.innerHTML = '<li class="list-group-item">다른 보유자가 없습니다.</li>';
            } else {
                users.forEach(user => {
                    list.innerHTML += `<li class="list-group-item"><i class="bi bi-person-check me-2"></i>${user}</li>`;
                });
            }
        }
    } catch (e) {
        if(list) list.innerHTML = '<li class="list-group-item text-danger">정보를 불러오지 못했습니다.</li>';
    }
}

// 3. 이력 확인 (모달)
async function showHistory(contractId) {
    const list = document.getElementById("history-list");
    if(list) list.innerHTML = '<div class="text-center p-3">로딩 중...</div>';

    const modalEl = document.getElementById('historyModal');
    const modal = new bootstrap.Modal(modalEl);
    modal.show();

    try {
        const history = await fetchSecure(`/api/contracts/${contractId}/history`);
        
        if(list) {
            list.innerHTML = "";
            if (!history || history.length === 0) {
                list.innerHTML = '<div class="p-3 text-center">연관된 계약 이력이 없습니다.</div>';
            } else {
                history.forEach((item, index) => {
                    const isActive = (item.contractId === contractId) ? "active" : "";
                    const date = new Date(item.createdAt).toLocaleDateString();
                    const arrow = (index < history.length - 1) ? '<div class="text-center fs-4 text-muted"><i class="bi bi-arrow-down"></i></div>' : '';
                    
                    const html = `
                        <div class="list-group-item list-group-item-action ${isActive}" aria-current="${isActive}">
                            <div class="d-flex w-100 justify-content-between">
                                <h6 class="mb-1">v${index + 1}. ${item.title}</h6>
                                <small>${date}</small>
                            </div>
                            <small>파일: ${item.fileName}</small>
                        </div>
                        ${arrow}
                    `;
                    list.innerHTML += html;
                });
            }
        }
    } catch (e) {
        if(list) list.innerHTML = '<div class="text-danger p-3 text-center">이력을 불러오지 못했습니다.</div>';
    }
}

// 4. 검색 필터링
function filterBrowseList() {
    const query = document.getElementById("search-input").value.toLowerCase();
    const browseList = document.getElementById("browse-list");
    
    const filtered = window.allBrowseData.filter(item => 
        item.title.toLowerCase().includes(query) || 
        (item.creatorName && item.creatorName.toLowerCase().includes(query))
    );

    renderList(browseList, filtered, "검색 결과가 없습니다.", true);
}

// 5. 클립보드 복사
function copyToClipboard(text) {
    navigator.clipboard.writeText(text)
        .then(() => alert("복사되었습니다!\n" + text))
        .catch(() => prompt("복사 실패. 직접 복사하세요:", text));
}

// 6. CA 복사
function copyContractAddress() {
    copyToClipboard(SMART_CONTRACT_ADDRESS);
}