/* ==========================================================================
   NavAid - Accessible Commercial Indoor Navigation & Interactive Map Engine
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    // ----------------------------------------------------------------------
    // 1. COMMERCIAL BUILDING GRAPH NODES & STRICT 90-DEGREE ORTHOGONAL GRID
    // ----------------------------------------------------------------------
    const SCALE_PX_TO_METERS = 0.06;
    const WALKING_SPEED_MPS = 1.2;

    // Commercial Building Node Coordinates
    const MAP_NODES = {
        'N_ENTRANCE':      { id: 'N_ENTRANCE',      x: 160, y: 495, name: 'Main Entrance', type: 'entrance' },
        'N_ENT_DOOR':      { id: 'N_ENT_DOOR',      x: 270, y: 495, name: 'Entrance Hallway' },
        'N_WEST_CORRIDOR': { id: 'N_WEST_CORRIDOR', x: 270, y: 315, name: 'West Corridor' },
        'N_RECEPTION':     { id: 'N_RECEPTION',     x: 160, y: 315, name: 'Reception Desk', type: 'room' },
        'N_STAIRS_DOOR':   { id: 'N_STAIRS_DOOR',   x: 270, y: 135, name: 'Staircase Hallway' },
        'N_STAIRS':        { id: 'N_STAIRS',        x: 160, y: 135, name: 'Staircase Exit', type: 'stairs' },

        // Main Corridor Center Horizontal Axis (y = 315)
        'N_LOBBY_CTR':     { id: 'N_LOBBY_CTR',     x: 370, y: 315, name: 'Main Lobby', type: 'lobby' },
        'N_CORRIDOR_M1':   { id: 'N_CORRIDOR_M1',   x: 575, y: 315, name: 'Main Corridor West' },
        'N_CORRIDOR_M2':   { id: 'N_CORRIDOR_M2',   x: 750, y: 315, name: 'Main Corridor Mid' },
        'N_CORRIDOR_M3':   { id: 'N_CORRIDOR_M3',   x: 820, y: 315, name: 'Main Corridor East' },
        'N_RESTROOM_ENT':  { id: 'N_RESTROOM_ENT',  x: 885, y: 315, name: 'Restroom Corridor' },
        'N_CORRIDOR_EAST': { id: 'N_CORRIDOR_EAST', x: 935, y: 315, name: 'East Corridor' },

        // Top Row Room Doors & Inside Nodes
        'N_R201_DOOR':     { id: 'N_R201_DOOR',     x: 575, y: 220, name: 'Room 201 Entrance' },
        'N_R201':          { id: 'N_R201',          x: 575, y: 135, name: 'Room 201 (Research Lab)', type: 'room' },
        'N_R202_DOOR':     { id: 'N_R202_DOOR',     x: 750, y: 220, name: 'Room 202 Entrance' },
        'N_R202':          { id: 'N_R202',          x: 750, y: 135, name: 'Room 202 (Conference Hall)', type: 'room' },
        'N_RESTROOM_DOOR': { id: 'N_RESTROOM_DOOR', x: 885, y: 220, name: 'Restroom Entrance' },
        'N_RESTROOM':      { id: 'N_RESTROOM',      x: 885, y: 135, name: 'Restroom (Accessible)', type: 'room' },

        // Bottom Row Room Doors & Inside Nodes
        'N_R203_DOOR':     { id: 'N_R203_DOOR',     x: 575, y: 410, name: 'Room 203 Entrance' },
        'N_R203':          { id: 'N_R203',          x: 575, y: 495, name: 'Room 203 (Technology Center)', type: 'room' },
        'N_R204_DOOR':     { id: 'N_R204_DOOR',     x: 820, y: 410, name: 'Room 204 Entrance' },
        'N_R204':          { id: 'N_R204',          x: 820, y: 495, name: 'Room 204 (Faculty Office)', type: 'room' },

        // South Bypass Corridor Nodes (y = 615 along bottom passage)
        'N_BYPASS_WEST':   { id: 'N_BYPASS_WEST',   x: 270, y: 615, name: 'South Bypass West' },
        'N_BYPASS_M1':     { id: 'N_BYPASS_M1',     x: 575, y: 615, name: 'South Bypass Center' },
        'N_BYPASS_M2':     { id: 'N_BYPASS_M2',     x: 820, y: 615, name: 'South Bypass East' },
        'N_BYPASS_EAST':   { id: 'N_BYPASS_EAST',   x: 935, y: 615, name: 'South Bypass End' }
    };

    // Graph Edges (Strictly 90-Degree Horizontal or Vertical Lines Only):
    const GRAPH_EDGES = [
        // West Left Corridor
        { u: 'N_ENTRANCE', v: 'N_ENT_DOOR', mult: 1.0 },
        { u: 'N_ENT_DOOR', v: 'N_WEST_CORRIDOR', mult: 1.0 },
        { u: 'N_WEST_CORRIDOR', v: 'N_RECEPTION', mult: 1.0 },
        { u: 'N_WEST_CORRIDOR', v: 'N_STAIRS_DOOR', mult: 1.0 },
        { u: 'N_STAIRS_DOOR', v: 'N_STAIRS', mult: 1.0 },

        // Central Main Corridor (y = 315)
        { u: 'N_WEST_CORRIDOR', v: 'N_LOBBY_CTR', mult: 1.0 },
        { u: 'N_LOBBY_CTR', v: 'N_CORRIDOR_M1', mult: 1.0 },
        { u: 'N_CORRIDOR_M1', v: 'N_CORRIDOR_M2', mult: 1.0 },
        { u: 'N_CORRIDOR_M2', v: 'N_CORRIDOR_M3', mult: 1.0 },
        { u: 'N_CORRIDOR_M3', v: 'N_RESTROOM_ENT', mult: 1.0 },
        { u: 'N_RESTROOM_ENT', v: 'N_CORRIDOR_EAST', mult: 1.0 },

        // Top Row Room Connections (Strict Vertical x-axis alignments)
        { u: 'N_CORRIDOR_M1', v: 'N_R201_DOOR', mult: 1.0 },
        { u: 'N_R201_DOOR', v: 'N_R201', mult: 1.0 },
        { u: 'N_CORRIDOR_M2', v: 'N_R202_DOOR', mult: 1.0 },
        { u: 'N_R202_DOOR', v: 'N_R202', mult: 1.0 },
        { u: 'N_RESTROOM_ENT', v: 'N_RESTROOM_DOOR', mult: 1.0 },
        { u: 'N_RESTROOM_DOOR', v: 'N_RESTROOM', mult: 1.0 },

        // Bottom Row Room Connections (Strict Vertical x-axis alignments)
        { u: 'N_CORRIDOR_M1', v: 'N_R203_DOOR', mult: 1.0 },
        { u: 'N_R203_DOOR', v: 'N_R203', mult: 1.0 },
        { u: 'N_CORRIDOR_M3', v: 'N_R204_DOOR', mult: 1.0 },
        { u: 'N_R204_DOOR', v: 'N_R204', mult: 1.0 },

        // South & East Bypass Detour Loop (y = 615, x = 935)
        { u: 'N_ENT_DOOR', v: 'N_BYPASS_WEST', mult: 1.4 },
        { u: 'N_BYPASS_WEST', v: 'N_BYPASS_M1', mult: 1.4 },
        { u: 'N_BYPASS_M1', v: 'N_BYPASS_M2', mult: 1.4 },
        { u: 'N_BYPASS_M2', v: 'N_BYPASS_EAST', mult: 1.4 },
        { u: 'N_BYPASS_M1', v: 'N_R203', mult: 1.4 },
        { u: 'N_BYPASS_M2', v: 'N_R204', mult: 1.4 },
        { u: 'N_BYPASS_EAST', v: 'N_CORRIDOR_EAST', mult: 1.4 }
    ];

    // Build Adjacency List
    const adjacencyGraph = {};
    Object.keys(MAP_NODES).forEach(nodeId => { adjacencyGraph[nodeId] = []; });
    GRAPH_EDGES.forEach(({ u, v, mult }) => {
        const dist = Math.hypot(MAP_NODES[u].x - MAP_NODES[v].x, MAP_NODES[u].y - MAP_NODES[v].y) * mult;
        adjacencyGraph[u].push({ neighbor: v, weight: dist });
        adjacencyGraph[v].push({ neighbor: u, weight: dist });
    });

    // ----------------------------------------------------------------------
    // 2. SYSTEM STATE
    // ----------------------------------------------------------------------
    const state = {
        currentLocationId: 'N_ENTRANCE',
        destinationId: 'N_R203',
        navState: 'IDLE',
        calculatedPath: [],
        currentStepIndex: 0,
        currentPos: { x: MAP_NODES['N_ENTRANCE'].x, y: MAP_NODES['N_ENTRANCE'].y },
        blockedNodeIds: [],        // Full Blockades (Triggers A* Rerouting)
        minorObstacleNodeId: null, // Minor Obstacle (Shifts to right lane of wide corridor)
        animationReqId: null,
        isDemoRunning: false,
        voiceEnabled: true,
        speechRate: 1.0,
        highContrast: false,
        headingAngle: -90
    };

    // ----------------------------------------------------------------------
    // 3. DOM ELEMENTS SELECTION
    // ----------------------------------------------------------------------
    const elRouteLineBg = document.getElementById('route-line-bg');
    const elRouteLine = document.getElementById('route-line');
    const elObstaclesLayer = document.getElementById('obstacles-layer');
    const elUserMarker = document.getElementById('user-marker');
    const elDestMarker = document.getElementById('dest-marker');
    const elUserHeading = document.getElementById('user-heading-cone');

    const selStart = document.getElementById('start-location-select');
    const selDest = document.getElementById('dest-location-select');
    const btnStart = document.getElementById('btn-start-nav');
    const btnPause = document.getElementById('btn-pause-nav');
    const btnStop = document.getElementById('btn-stop-nav');
    const btnReset = document.getElementById('btn-reset-nav');
    const btnMinorObstacle = document.getElementById('btn-minor-obstacle');
    const btnFullBlockade = document.getElementById('btn-full-blockade');
    const btnDemoMode = document.getElementById('btn-demo-mode');
    const btnEmergencyHelp = document.getElementById('btn-emergency-help');
    const btnMicInput = document.getElementById('btn-mic-input');

    const valDistance = document.getElementById('val-distance');
    const valEta = document.getElementById('val-eta');
    const liveInstructionText = document.getElementById('live-instruction-text');
    const bannerDirectionIcon = document.getElementById('banner-direction-icon');
    const bannerStepLabel = document.getElementById('banner-step-label');
    const bannerSubtext = document.getElementById('banner-subtext');

    const btnHighContrast = document.getElementById('btn-high-contrast');
    const btnVoiceToggle = document.getElementById('btn-voice-toggle');
    const voiceBtnIcon = document.getElementById('voice-btn-icon');
    const voiceBtnLabel = document.getElementById('voice-btn-label');
    const sliderSpeechRate = document.getElementById('speech-rate-slider');
    const valSpeechRate = document.getElementById('speech-rate-val');
    const srAnnouncements = document.getElementById('sr-announcements');

    function safeUpdateStartSelect(nodeId) {
        const option = selStart.querySelector(`option[value="${nodeId}"]`);
        if (option) {
            selStart.value = nodeId;
        }
    }

    // ----------------------------------------------------------------------
    // 4. A* PATHFINDING ALGORITHM
    // ----------------------------------------------------------------------
    function runAStarAlgorithm(startId, goalId, blockedNodes = []) {
        if (!MAP_NODES[startId] || !MAP_NODES[goalId]) return [];
        if (startId === goalId) return [startId];

        const openSet = [startId];
        const cameFrom = {};
        const gScore = {};
        const fScore = {};

        Object.keys(MAP_NODES).forEach(id => {
            gScore[id] = Infinity;
            fScore[id] = Infinity;
        });

        gScore[startId] = 0;
        fScore[startId] = Math.hypot(MAP_NODES[startId].x - MAP_NODES[goalId].x, MAP_NODES[startId].y - MAP_NODES[goalId].y);

        while (openSet.length > 0) {
            openSet.sort((a, b) => fScore[a] - fScore[b]);
            const current = openSet.shift();

            if (current === goalId) {
                const totalPath = [current];
                let currNode = current;
                while (cameFrom[currNode]) {
                    currNode = cameFrom[currNode];
                    totalPath.unshift(currNode);
                }
                return totalPath;
            }

            const neighbors = adjacencyGraph[current] || [];
            for (let edge of neighbors) {
                const neighbor = edge.neighbor;
                if (blockedNodes.includes(neighbor) && neighbor !== startId && neighbor !== goalId) continue;

                const tentativeGScore = gScore[current] + edge.weight;
                if (tentativeGScore < gScore[neighbor]) {
                    cameFrom[neighbor] = current;
                    gScore[neighbor] = tentativeGScore;
                    fScore[neighbor] = gScore[neighbor] + Math.hypot(MAP_NODES[neighbor].x - MAP_NODES[goalId].x, MAP_NODES[neighbor].y - MAP_NODES[goalId].y);

                    if (!openSet.includes(neighbor)) openSet.push(neighbor);
                }
            }
        }
        return [];
    }

    function calculateTotalPathDistance(pathArray) {
        if (!pathArray || pathArray.length < 2) return 0;
        let totalPx = 0;
        for (let i = 0; i < pathArray.length - 1; i++) {
            const a = MAP_NODES[pathArray[i]];
            const b = MAP_NODES[pathArray[i + 1]];
            totalPx += Math.hypot(a.x - b.x, a.y - b.y);
        }
        return totalPx * SCALE_PX_TO_METERS;
    }

    // ----------------------------------------------------------------------
    // 5. ACCESSIBLE VOICE GUIDANCE & SPEECH CONTROL
    // ----------------------------------------------------------------------
    function speakVoiceGuidance(text, priority = false) {
        if (srAnnouncements) srAnnouncements.textContent = text;
        liveInstructionText.textContent = text;

        if (!state.voiceEnabled || !('speechSynthesis' in window)) return;
        if (priority) window.speechSynthesis.cancel();

        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = state.speechRate;
        utterance.pitch = 1.0;
        window.speechSynthesis.speak(utterance);
    }

    function updateDirectionBanner(iconHtml, mainText, subText, stepLabel = "NEXT INSTRUCTION") {
        bannerDirectionIcon.innerHTML = iconHtml;
        liveInstructionText.textContent = mainText;
        if (bannerSubtext) bannerSubtext.textContent = subText;
        if (bannerStepLabel) bannerStepLabel.textContent = stepLabel;
    }

    // ----------------------------------------------------------------------
    // 6. RENDER MAP & INTERACTIVE CLICKABLE ROOMS
    // ----------------------------------------------------------------------
    function updateDestinationMarkerPosition() {
        const destNode = MAP_NODES[state.destinationId];
        if (destNode) {
            elDestMarker.setAttribute('transform', `translate(${destNode.x}, ${destNode.y})`);
        }

        // Highlight selected room on map
        document.querySelectorAll('.interactive-room .room-rect').forEach(rect => {
            rect.classList.remove('dest-room-highlight');
        });
        const selectedGroup = document.querySelector(`.interactive-room[data-node-id="${state.destinationId}"]`);
        if (selectedGroup) {
            const rect = selectedGroup.querySelector('.room-rect');
            if (rect) rect.classList.add('dest-room-highlight');
        }
    }

    function updateUserMarkerPosition(x, y, angleDeg) {
        elUserMarker.setAttribute('transform', `translate(${x}, ${y})`);
        elUserHeading.setAttribute('transform', `rotate(${angleDeg})`);
    }

    function renderRoutePolyline() {
        if (!state.calculatedPath || state.calculatedPath.length < 2) {
            if (elRouteLineBg) elRouteLineBg.setAttribute('points', '');
            elRouteLine.setAttribute('points', '');
            return;
        }

        // 1. Render Wide Hallway Ribbon Band ('|||') along corridor centers
        const ribbonCoords = state.calculatedPath
            .map(id => `${MAP_NODES[id].x},${MAP_NODES[id].y}`)
            .join(' ');
        if (elRouteLineBg) elRouteLineBg.setAttribute('points', ribbonCoords);

        // 2. Render Active Core Navigation Line (shifts clean parallel to right lane if Minor Obstacle present)
        const laneCoords = [];

        for (let i = 0; i < state.calculatedPath.length; i++) {
            const nodeId = state.calculatedPath[i];
            const node = MAP_NODES[nodeId];

            if (state.minorObstacleNodeId === nodeId) {
                const prevNode = MAP_NODES[state.calculatedPath[i - 1]] || node;
                const isHorizontal = Math.abs(node.y - prevNode.y) < 20;

                if (isHorizontal) {
                    laneCoords.push(`${node.x},${node.y + 18}`);
                } else {
                    laneCoords.push(`${node.x + 18},${node.y}`);
                }
            } else {
                laneCoords.push(`${node.x},${node.y}`);
            }
        }

        elRouteLine.setAttribute('points', laneCoords.join(' '));

        if (state.blockedNodeIds.length > 0) {
            elRouteLine.classList.add('rerouted');
        } else {
            elRouteLine.classList.remove('rerouted');
        }
    }

    function renderObstaclesOnMap() {
        elObstaclesLayer.innerHTML = '';

        // Render Minor Obstacles (Yellow Warning Icons)
        if (state.minorObstacleNodeId) {
            const node = MAP_NODES[state.minorObstacleNodeId];
            if (node) {
                const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
                g.setAttribute('transform', `translate(${node.x}, ${node.y})`);

                const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
                circle.setAttribute('cx', 0);
                circle.setAttribute('cy', 0);
                circle.setAttribute('r', 16);
                circle.setAttribute('fill', '#d97706');
                circle.setAttribute('stroke', '#ffffff');
                circle.setAttribute('stroke-width', 2);

                const icon = document.createElementNS('http://www.w3.org/2000/svg', 'text');
                icon.setAttribute('x', 0);
                icon.setAttribute('y', 5);
                icon.setAttribute('text-anchor', 'middle');
                icon.setAttribute('fill', '#ffffff');
                icon.setAttribute('font-size', '12');
                icon.setAttribute('font-weight', 'bold');
                icon.textContent = '⚠️';

                g.appendChild(circle);
                g.appendChild(icon);
                elObstaclesLayer.appendChild(g);
            }
        }

        // Render Full Blockades (Red Ban Icons)
        state.blockedNodeIds.forEach(nodeId => {
            const node = MAP_NODES[nodeId];
            if (!node) return;

            const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
            g.setAttribute('transform', `translate(${node.x}, ${node.y})`);

            const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
            circle.setAttribute('cx', 0);
            circle.setAttribute('cy', 0);
            circle.setAttribute('r', 18);
            circle.setAttribute('fill', '#dc2626');
            circle.setAttribute('stroke', '#ffffff');
            circle.setAttribute('stroke-width', 3);

            const icon = document.createElementNS('http://www.w3.org/2000/svg', 'text');
            icon.setAttribute('x', 0);
            icon.setAttribute('y', 5);
            icon.setAttribute('text-anchor', 'middle');
            icon.setAttribute('fill', '#ffffff');
            icon.setAttribute('font-size', '13');
            icon.setAttribute('font-weight', 'bold');
            icon.textContent = '⛔';

            g.appendChild(circle);
            g.appendChild(icon);
            elObstaclesLayer.appendChild(g);
        });
    }

    // ----------------------------------------------------------------------
    // 7. INTERACTIVE MAP CLICK HANDLERS (CLICK ANY ROOM ON MAP)
    // ----------------------------------------------------------------------
    function initInteractiveMapClicks() {
        document.querySelectorAll('.interactive-room').forEach(roomElem => {
            roomElem.addEventListener('click', () => {
                const nodeId = roomElem.getAttribute('data-node-id');
                if (nodeId && MAP_NODES[nodeId]) {
                    state.destinationId = nodeId;
                    selDest.value = nodeId;

                    state.blockedNodeIds = [];
                    state.minorObstacleNodeId = null;

                    renderObstaclesOnMap();
                    updateDestinationMarkerPosition();
                    calculateRouteAndPrepare();

                    const roomName = MAP_NODES[nodeId].name;
                    speakVoiceGuidance(`Destination set to ${roomName}. Click Start Navigation to begin.`);
                }
            });
        });
    }

    // ----------------------------------------------------------------------
    // 8. NAVIGATION CONTROLLER & ANIMATION LOOP
    // ----------------------------------------------------------------------
    function calculateRouteAndPrepare() {
        state.calculatedPath = runAStarAlgorithm(state.currentLocationId, state.destinationId, state.blockedNodeIds);
        state.currentStepIndex = 0;

        renderRoutePolyline();
        updateNavigationMetrics();

        if (state.calculatedPath.length === 0) {
            updateDirectionBanner(
                '<i class="fa-solid fa-triangle-exclamation"></i>',
                "No path available to destination.",
                "Pathway blocked by blockade",
                "PATHWAY BLOCKED"
            );
            speakVoiceGuidance("No path available to destination.", true);
        }
    }

    function startNavigation() {
        if (!state.calculatedPath || state.calculatedPath.length < 2) {
            calculateRouteAndPrepare();
        }

        if (state.calculatedPath.length < 2) return;

        state.navState = 'NAVIGATING';
        btnStart.disabled = true;
        btnPause.disabled = false;
        btnStop.disabled = false;

        const destName = MAP_NODES[state.destinationId]?.name || 'destination';
        const nextNode = MAP_NODES[state.calculatedPath[1]];

        updateDirectionBanner(
            '<i class="fa-solid fa-arrow-up"></i>',
            `Continue straight towards ${nextNode.name}.`,
            `Target: ${destName}`
        );

        speakVoiceGuidance(`Navigation started. Proceed straight towards ${nextNode.name}.`, true);
        
        animateUserStep();
    }

    function animateUserStep() {
        if (state.navState !== 'NAVIGATING') return;

        const path = state.calculatedPath;
        if (state.currentStepIndex >= path.length - 1) {
            onDestinationReached();
            return;
        }

        const currNode = MAP_NODES[path[state.currentStepIndex]];
        const nextNode = MAP_NODES[path[state.currentStepIndex + 1]];

        let targetX = nextNode.x;
        let targetY = nextNode.y;

        if (state.minorObstacleNodeId === nextNode.id) {
            const isHorizontal = Math.abs(nextNode.y - currNode.y) < 20;
            if (isHorizontal) targetY += 18;
            else targetX += 18;
        }

        const dx = targetX - state.currentPos.x;
        const dy = targetY - state.currentPos.y;
        const dist = Math.hypot(dx, dy);

        const angleRad = Math.atan2(dy, dx);
        state.headingAngle = (angleRad * 180 / Math.PI) + 90;

        const stepPx = 1.6;

        if (dist <= stepPx) {
            state.currentPos.x = targetX;
            state.currentPos.y = targetY;
            state.currentStepIndex++;
            state.currentLocationId = nextNode.id;
            safeUpdateStartSelect(nextNode.id);

            updateUserMarkerPosition(state.currentPos.x, state.currentPos.y, state.headingAngle);
            updateNavigationMetrics();

            if (state.currentStepIndex < path.length - 1) {
                const upcomingNode = MAP_NODES[path[state.currentStepIndex + 1]];
                const instructionInfo = generateNaturalInstruction(currNode, nextNode, upcomingNode);
                
                updateDirectionBanner(
                    instructionInfo.iconHtml,
                    instructionInfo.text,
                    `Heading to ${MAP_NODES[state.destinationId]?.name}`
                );
                speakVoiceGuidance(instructionInfo.text);
            }

            state.animationReqId = requestAnimationFrame(animateUserStep);
        } else {
            state.currentPos.x += (dx / dist) * stepPx;
            state.currentPos.y += (dy / dist) * stepPx;

            updateUserMarkerPosition(state.currentPos.x, state.currentPos.y, state.headingAngle);
            updateNavigationMetrics();

            state.animationReqId = requestAnimationFrame(animateUserStep);
        }
    }

    function generateNaturalInstruction(prevNode, currentNode, nextNode) {
        if (!prevNode || !currentNode || !nextNode) {
            return {
                iconHtml: '<i class="fa-solid fa-arrow-up"></i>',
                text: `Continue straight towards ${currentNode.name}.`
            };
        }

        const v1x = currentNode.x - prevNode.x;
        const v1y = currentNode.y - prevNode.y;
        const v2x = nextNode.x - currentNode.x;
        const v2y = nextNode.y - currentNode.y;

        const crossProduct = v1x * v2y - v1y * v2x;
        const dotProduct = v1x * v2x + v1y * v2y;
        const angle = Math.atan2(crossProduct, dotProduct) * (180 / Math.PI);

        if (angle > 30) {
            return {
                iconHtml: '<i class="fa-solid fa-turn-right"></i>',
                text: `Turn right towards ${nextNode.name}.`
            };
        } else if (angle < -30) {
            return {
                iconHtml: '<i class="fa-solid fa-turn-left"></i>',
                text: `Turn left towards ${nextNode.name}.`
            };
        } else {
            return {
                iconHtml: '<i class="fa-solid fa-arrow-up"></i>',
                text: `Continue straight towards ${nextNode.name}.`
            };
        }
    }

    function pauseNavigation() {
        state.navState = 'PAUSED';
        if (state.animationReqId) cancelAnimationFrame(state.animationReqId);
        btnStart.disabled = false;
        btnPause.disabled = true;
        updateDirectionBanner('<i class="fa-solid fa-pause"></i>', "Navigation paused.", "Click Start to resume");
        speakVoiceGuidance("Navigation paused.");
    }

    function stopNavigation() {
        state.navState = 'IDLE';
        if (state.animationReqId) cancelAnimationFrame(state.animationReqId);
        btnStart.disabled = false;
        btnPause.disabled = true;
        btnStop.disabled = true;
        updateDirectionBanner('<i class="fa-solid fa-compass"></i>', "Select a destination to start navigation.", "Main Floor • Building Complex");
        speakVoiceGuidance("Navigation stopped.");
    }

    function resetNavigation() {
        if (state.animationReqId) cancelAnimationFrame(state.animationReqId);
        state.navState = 'IDLE';
        state.blockedNodeIds = [];
        state.minorObstacleNodeId = null;
        state.currentLocationId = selStart.value || 'N_ENTRANCE';
        state.destinationId = selDest.value || 'N_R203';
        
        const startNode = MAP_NODES[state.currentLocationId];
        state.currentPos = { x: startNode.x, y: startNode.y };
        state.headingAngle = -90;

        renderObstaclesOnMap();
        updateUserMarkerPosition(state.currentPos.x, state.currentPos.y, state.headingAngle);
        updateDestinationMarkerPosition();
        calculateRouteAndPrepare();

        btnStart.disabled = false;
        btnPause.disabled = true;
        btnStop.disabled = true;

        updateDirectionBanner('<i class="fa-solid fa-compass"></i>', "System reset. Ready to navigate.", "Select destination");
        speakVoiceGuidance("Navigation system reset.");
    }

    function onDestinationReached() {
        state.navState = 'ARRIVED';
        btnStart.disabled = false;
        btnPause.disabled = true;
        btnStop.disabled = true;

        const destName = MAP_NODES[state.destinationId]?.name || 'destination';
        updateDirectionBanner(
            '<i class="fa-solid fa-flag-checkered"></i>',
            `You have arrived at ${destName}.`,
            "Destination Reached",
            "ARRIVED"
        );
        speakVoiceGuidance(`You have arrived at ${destName}.`, true);
    }

    // ----------------------------------------------------------------------
    // 9. MULTI-BARRIER SYSTEM
    // ----------------------------------------------------------------------

    function triggerSimulateMinorObstacle() {
        let targetNode = null;
        if (state.calculatedPath && state.calculatedPath.length > 1) {
            const nextIdx = state.currentStepIndex + 1;
            if (nextIdx < state.calculatedPath.length) {
                targetNode = state.calculatedPath[nextIdx];
            }
        }
        if (!targetNode) targetNode = 'N_CORRIDOR_M1';

        state.minorObstacleNodeId = targetNode;
        renderRoutePolyline();
        renderObstaclesOnMap();

        const nodeName = MAP_NODES[targetNode]?.name || 'Corridor';

        updateDirectionBanner(
            '<i class="fa-solid fa-triangle-exclamation"></i>',
            `Minor obstacle ahead at ${nodeName}. Shifting to right lane of corridor.`,
            "Parallel right lane active",
            "MINOR OBSTACLE AHEAD"
        );

        speakVoiceGuidance(`Caution: Minor obstacle ahead at ${nodeName}. Shifting to right lane of corridor.`, true);
    }

    function triggerSimulateFullBlockade() {
        if (state.animationReqId) cancelAnimationFrame(state.animationReqId);

        let targetBlockNode = null;
        if (state.calculatedPath && state.calculatedPath.length > 1) {
            const nextIdx = state.currentStepIndex + 1;
            if (nextIdx < state.calculatedPath.length) {
                const candidate = state.calculatedPath[nextIdx];
                if (candidate !== state.destinationId && candidate !== state.currentLocationId) {
                    targetBlockNode = candidate;
                } else if (nextIdx + 1 < state.calculatedPath.length) {
                    targetBlockNode = state.calculatedPath[nextIdx + 1];
                }
            }
        }

        if (!targetBlockNode) targetBlockNode = 'N_CORRIDOR_M1';

        state.blockedNodeIds = [targetBlockNode];
        renderObstaclesOnMap();

        const nodeName = MAP_NODES[targetBlockNode]?.name || 'Main Corridor';

        updateDirectionBanner(
            '<i class="fa-solid fa-ban"></i>',
            `Full blockade detected at ${nodeName}. Recalculating detour...`,
            "Finding alternative A* pathway",
            "FULL BLOCKADE DETECTED"
        );

        speakVoiceGuidance(`Full blockade detected ahead at ${nodeName}. Finding alternative detour route...`, true);

        setTimeout(() => {
            const newPath = runAStarAlgorithm(state.currentLocationId, state.destinationId, state.blockedNodeIds);

            if (newPath && newPath.length > 0) {
                state.calculatedPath = newPath;
                state.currentStepIndex = 0;
                state.navState = 'REROUTING';

                renderRoutePolyline();
                updateNavigationMetrics();

                const viaNodeName = MAP_NODES[newPath[1]]?.name || 'Bypass Corridor';

                updateDirectionBanner(
                    '<i class="fa-solid fa-route"></i>',
                    `Alternative detour route active via ${viaNodeName}.`,
                    `Target: ${MAP_NODES[state.destinationId]?.name}`,
                    "DETOUR ROUTE ACTIVE"
                );

                speakVoiceGuidance(`Alternative detour route active. Proceed towards ${viaNodeName}.`, true);

                setTimeout(() => {
                    state.navState = 'NAVIGATING';
                    animateUserStep();
                }, 1600);
            } else {
                updateDirectionBanner(
                    '<i class="fa-solid fa-xmark"></i>',
                    "Path completely blocked. Please request staff assistance.",
                    "No detour available",
                    "NAVIGATION BLOCKED"
                );
                speakVoiceGuidance("Path completely blocked. Please request staff assistance.", true);
            }
        }, 1200);
    }

    function updateNavigationMetrics() {
        const remainingPath = state.calculatedPath.slice(state.currentStepIndex);
        const distMeters = calculateTotalPathDistance(remainingPath);
        const etaSeconds = Math.round(distMeters / WALKING_SPEED_MPS);

        valDistance.textContent = `${distMeters.toFixed(1)} m`;
        valEta.textContent = `${etaSeconds} sec`;
    }

    // ----------------------------------------------------------------------
    // 10. AUTOMATED DEMO TOUR
    // ----------------------------------------------------------------------
    function runQuickDemoTour() {
        if (state.isDemoRunning) return;
        state.isDemoRunning = true;
        btnDemoMode.disabled = true;

        selStart.value = 'N_ENTRANCE';
        selDest.value = 'N_R203';
        resetNavigation();

        speakVoiceGuidance("Starting accessible navigation tour from Main Entrance to Room 203.", true);

        setTimeout(() => {
            startNavigation();
        }, 2500);

        setTimeout(() => {
            if (state.navState === 'NAVIGATING' || state.navState === 'IDLE') {
                triggerSimulateFullBlockade();
            }
        }, 8500);

        setTimeout(() => {
            state.isDemoRunning = false;
            btnDemoMode.disabled = false;
        }, 35000);
    }

    // ----------------------------------------------------------------------
    // 11. SPEECH RECOGNITION (VOICE INPUT)
    // ----------------------------------------------------------------------
    function initSpeechRecognition() {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRecognition) return;

        const recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.lang = 'en-US';

        btnMicInput.addEventListener('click', () => {
            btnMicInput.classList.add('listening');
            speakVoiceGuidance("Listening for destination...", true);
            try {
                recognition.start();
            } catch (err) {
                btnMicInput.classList.remove('listening');
            }
        });

        recognition.onresult = (event) => {
            btnMicInput.classList.remove('listening');
            const transcript = event.results[0][0].transcript.toLowerCase();

            if (transcript.includes('203') || transcript.includes('tech')) selDest.value = 'N_R203';
            else if (transcript.includes('201') || transcript.includes('lab')) selDest.value = 'N_R201';
            else if (transcript.includes('202') || transcript.includes('conf')) selDest.value = 'N_R202';
            else if (transcript.includes('204') || transcript.includes('office')) selDest.value = 'N_R204';
            else if (transcript.includes('reception')) selDest.value = 'N_RECEPTION';
            else if (transcript.includes('restroom') || transcript.includes('washroom')) selDest.value = 'N_RESTROOM';
            else if (transcript.includes('stair') || transcript.includes('exit')) selDest.value = 'N_STAIRS';
            else if (transcript.includes('entrance')) selDest.value = 'N_ENTRANCE';

            state.destinationId = selDest.value;
            state.blockedNodeIds = [];
            state.minorObstacleNodeId = null;
            renderObstaclesOnMap();
            updateDestinationMarkerPosition();
            calculateRouteAndPrepare();
            speakVoiceGuidance(`Destination set to ${MAP_NODES[state.destinationId]?.name}`);
        };

        recognition.onerror = () => { btnMicInput.classList.remove('listening'); };
        recognition.onend = () => { btnMicInput.classList.remove('listening'); };
    }

    // ----------------------------------------------------------------------
    // 12. EVENT LISTENERS & INITIALIZATION
    // ----------------------------------------------------------------------
    selStart.addEventListener('change', (e) => {
        state.currentLocationId = e.target.value;
        state.blockedNodeIds = [];
        state.minorObstacleNodeId = null;
        renderObstaclesOnMap();
        const node = MAP_NODES[state.currentLocationId];
        state.currentPos = { x: node.x, y: node.y };
        updateUserMarkerPosition(state.currentPos.x, state.currentPos.y, state.headingAngle);
        calculateRouteAndPrepare();
    });

    selDest.addEventListener('change', (e) => {
        state.destinationId = e.target.value;
        state.blockedNodeIds = [];
        state.minorObstacleNodeId = null;
        renderObstaclesOnMap();
        updateDestinationMarkerPosition();
        calculateRouteAndPrepare();
    });

    btnStart.addEventListener('click', startNavigation);
    btnPause.addEventListener('click', pauseNavigation);
    btnStop.addEventListener('click', stopNavigation);
    btnReset.addEventListener('click', resetNavigation);
    btnMinorObstacle.addEventListener('click', triggerSimulateMinorObstacle);
    btnFullBlockade.addEventListener('click', triggerSimulateFullBlockade);
    btnDemoMode.addEventListener('click', runQuickDemoTour);

    btnEmergencyHelp.addEventListener('click', () => {
        const currNodeName = MAP_NODES[state.currentLocationId]?.name || 'Main Hall';
        speakVoiceGuidance(`Assistance requested. Your location is ${currNodeName}. Staff has been notified.`, true);
        alert(`ASSISTANCE REQUESTED\n\nLocation: ${currNodeName}\nStaff broadcast sent.`);
    });

    btnHighContrast.addEventListener('click', () => {
        state.highContrast = !state.highContrast;
        document.body.classList.toggle('high-contrast', state.highContrast);
        btnHighContrast.classList.toggle('active', state.highContrast);
    });

    btnVoiceToggle.addEventListener('click', () => {
        state.voiceEnabled = !state.voiceEnabled;
        if (state.voiceEnabled) {
            btnVoiceToggle.classList.add('active');
            btnVoiceToggle.classList.remove('muted');
            voiceBtnIcon.className = 'fa-solid fa-volume-high';
            voiceBtnLabel.textContent = 'Voice Guidance';
            speakVoiceGuidance("Voice guidance enabled.", true);
        } else {
            btnVoiceToggle.classList.remove('active');
            btnVoiceToggle.classList.add('muted');
            voiceBtnIcon.className = 'fa-solid fa-volume-xmark';
            voiceBtnLabel.textContent = 'Voice Muted';
            if ('speechSynthesis' in window) {
                window.speechSynthesis.cancel();
            }
        }
    });

    sliderSpeechRate.addEventListener('input', (e) => {
        state.speechRate = parseFloat(e.target.value);
        valSpeechRate.textContent = `${state.speechRate.toFixed(1)}x`;
    });

    // Initial setup
    initInteractiveMapClicks();
    updateDestinationMarkerPosition();
    updateUserMarkerPosition(state.currentPos.x, state.currentPos.y, state.headingAngle);
    calculateRouteAndPrepare();
    initSpeechRecognition();

    console.log("NavAid Interactive Commercial Floor Plan Engine Initialized.");
});
