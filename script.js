let match = {
    type: 'double',
    scoreA: 0, scoreB: 0,
    serverTeam: 'A',
    swappedSides: false,
    isFinished: false,
    names: { a1: '', a2: '', b1: '', b2: '' },
    logicPos: { a_odd: '', a_even: '', b_odd: '', b_even: '' },
    history: []
};

function toggleInputs() {
    let isSingle = document.getElementById('typeSingle').checked;
    document.getElementById('pA2').disabled = isSingle;
    document.getElementById('pB2').disabled = isSingle;
    if (isSingle) { document.getElementById('pA2').value = ''; document.getElementById('pB2').value = ''; }
}

function getShortName(fullName) {
    if (!fullName) return "";
    let parts = fullName.trim().split(' ');
    return parts[parts.length - 1];
}

function getTeamDisplayName(p1, p2, type) {
    let n1 = getShortName(p1);
    if (type === 'single') return n1;

    let n2 = getShortName(p2);
    return `${n1} & ${n2}`;
}

function startGame() {
    match.type = document.querySelector('input[name="matchType"]:checked').value;
    match.names.a1 = document.getElementById('pA1').value || 'A1';
    match.names.a2 = document.getElementById('pA2').value || 'A2';
    match.names.b1 = document.getElementById('pB1').value || 'B1';
    match.names.b2 = document.getElementById('pB2').value || 'B2';
    if (match.type === 'single') { match.names.a2 = ''; match.names.b2 = ''; }

    executeRestart(false);
    document.getElementById('setup-screen').classList.add('d-none');
    document.getElementById('game-screen').classList.remove('d-none');
}

function handleScoreClick(side) {
    if (match.isFinished) return;
    let teamToAdd = (!match.swappedSides) ? ((side === 'left') ? 'A' : 'B') : ((side === 'left') ? 'B' : 'A');
    addPoint(teamToAdd);
}

function addPoint(team) {
    if (match.type === 'double' && team === match.serverTeam) swapLogicPositions(team);
    if (team === 'A') match.scoreA++; else match.scoreB++;

    let winnerName = (team === 'A') ? getTeamDisplayName(match.names.a1, match.names.a2, match.type) : getTeamDisplayName(match.names.b1, match.names.b2, match.type);
    let now = new Date().toLocaleTimeString('vi-VN', { hour12: false });
    match.history.unshift({ time: now, score: `${match.scoreA} - ${match.scoreB}`, winner: winnerName });

    match.serverTeam = team;
    renderUI();
    checkWinner();
}

function checkWinner() {
    let maxScore = 30;
    let winScore = 21;
    let winnerTeamCode = null;

    if (match.scoreA === maxScore || (match.scoreA >= winScore && match.scoreA - match.scoreB >= 2)) {
        winnerTeamCode = 'A';
    } else if (match.scoreB === maxScore || (match.scoreB >= winScore && match.scoreB - match.scoreA >= 2)) {
        winnerTeamCode = 'B';
    }

    if (winnerTeamCode) {
        match.isFinished = true;
        let displayName = (winnerTeamCode === 'A') ?
            getTeamDisplayName(match.names.a1, match.names.a2, match.type) :
            getTeamDisplayName(match.names.b1, match.names.b2, match.type);

        document.getElementById('winner-name').innerText = displayName;
        document.getElementById('winner-score').innerText = `${match.scoreA} - ${match.scoreB}`;
        var winModal = new bootstrap.Modal(document.getElementById('winnerModal'));
        winModal.show();
    }
}

function swapLogicPositions(team) {
    if (team === 'A') [match.logicPos.a_odd, match.logicPos.a_even] = [match.logicPos.a_even, match.logicPos.a_odd];
    else[match.logicPos.b_odd, match.logicPos.b_even] = [match.logicPos.b_even, match.logicPos.b_odd];
}

function renderUI() {
    if (match.type === 'single') {
        let serverScore = (match.serverTeam === 'A') ? match.scoreA : match.scoreB;
        let isEven = serverScore % 2 === 0;
        if (isEven) {
            match.logicPos.a_even = match.names.a1; match.logicPos.a_odd = '';
            match.logicPos.b_even = match.names.b1; match.logicPos.b_odd = '';
        } else {
            match.logicPos.a_odd = match.names.a1; match.logicPos.a_even = '';
            match.logicPos.b_odd = match.names.b1; match.logicPos.b_even = '';
        }
    }

    let nameA = getTeamDisplayName(match.names.a1, match.names.a2, match.type);
    let nameB = getTeamDisplayName(match.names.b1, match.names.b2, match.type);

    let domContent = { leftOdd: '', leftEven: '', rightOdd: '', rightEven: '' };

    if (!match.swappedSides) {
        document.getElementById('lbl-left').innerText = nameA;
        document.getElementById('lbl-right').innerText = nameB;
        document.getElementById('score-left').innerText = match.scoreA;
        document.getElementById('score-right').innerText = match.scoreB;

        domContent.leftOdd = getShortName(match.logicPos.a_odd);
        domContent.leftEven = getShortName(match.logicPos.a_even);
        domContent.rightOdd = getShortName(match.logicPos.b_odd);
        domContent.rightEven = getShortName(match.logicPos.b_even);
    } else {
        document.getElementById('lbl-left').innerText = nameB;
        document.getElementById('lbl-right').innerText = nameA;
        document.getElementById('score-left').innerText = match.scoreB;
        document.getElementById('score-right').innerText = match.scoreA;

        domContent.leftOdd = getShortName(match.logicPos.b_odd);
        domContent.leftEven = getShortName(match.logicPos.b_even);
        domContent.rightOdd = getShortName(match.logicPos.a_odd);
        domContent.rightEven = getShortName(match.logicPos.a_even);
    }

    updateBadge('dom-left-odd', domContent.leftOdd); updateBadge('dom-left-even', domContent.leftEven);
    updateBadge('dom-right-odd', domContent.rightOdd); updateBadge('dom-right-even', domContent.rightEven);

    resetBadges();
    let serverScore = match.serverTeam === 'A' ? match.scoreA : match.scoreB;
    let isEven = serverScore % 2 === 0;
    let serverTeam = match.serverTeam;
    let serverPos = isEven ? 'even' : 'odd';
    let receiverPos = serverPos;

    let serverDomId = getDomId(serverTeam, serverPos);
    let receiverDomId = getDomId(serverTeam === 'A' ? 'B' : 'A', receiverPos);

    if (document.getElementById(serverDomId)) document.getElementById(serverDomId).classList.add('is-server');
    if (document.getElementById(receiverDomId)) document.getElementById(receiverDomId).classList.add('is-receiver');
}

function getDomId(team, pos) {
    let isLeftSide = (!match.swappedSides) ? (team === 'A') : (team === 'B');
    if (isLeftSide) return pos === 'odd' ? 'dom-left-odd' : 'dom-left-even';
    else return pos === 'even' ? 'dom-right-even' : 'dom-right-odd';
}

function updateBadge(id, name) {
    let el = document.getElementById(id);
    if (name) { el.innerText = name; el.style.display = 'block'; }
    else { el.style.display = 'none'; }
}

function resetBadges() { document.querySelectorAll('.player-badge').forEach(b => b.classList.remove('is-server', 'is-receiver')); }

function executeRestart(swap) {
    match.scoreA = 0; match.scoreB = 0; match.serverTeam = 'A'; match.history = []; match.isFinished = false;
    if (swap) match.swappedSides = !match.swappedSides;
    match.logicPos = { a_odd: match.names.a2, a_even: match.names.a1, b_odd: match.names.b2, b_even: match.names.b1 };
    renderUI();
    let modalEl = document.getElementById('restartModal');
    let modalInstance = bootstrap.Modal.getInstance(modalEl);
    if (modalInstance) modalInstance.hide();
}

function newMatch() { location.reload(); }

function showHistory() {
    let tbody = document.getElementById('history-body'); tbody.innerHTML = '';
    match.history.forEach(h => {
        tbody.innerHTML += `<tr><td>${h.time}</td><td class="fw-bold">${h.score}</td><td class="${h.winner.includes(getShortName(match.names.a1)) || h.winner.includes(getShortName(match.names.a2)) ? 'text-primary' : 'text-danger'} fw-bold">${h.winner}</td></tr>`;
    });
    new bootstrap.Modal(document.getElementById('historyModal')).show();
}