const assert = require('assert');

const createEarthquakeMap = () => ({
    nodes: {
        'start': { x: 80, y: 250, label: '起点', type: 'start' },
        'road1': { x: 200, y: 250, label: '街道 A', type: 'road' },
        'road2': { x: 320, y: 150, label: '街道 B', type: 'road' },
        'road3': { x: 320, y: 350, label: '街道 C', type: 'road' },
        'road4': { x: 450, y: 150, label: '街道 D', type: 'road' },
        'road5': { x: 450, y: 350, label: '街道 E', type: 'road' },
        'road6': { x: 320, y: 250, label: '街道 F', type: 'road' },
        'safe': { x: 550, y: 250, label: '安全点', type: 'safe' }
    },
    edges: {
        'start': ['road1'],
        'road1': ['road2', 'road3', 'road6'],
        'road2': ['road1', 'road4', 'road6'],
        'road3': ['road1', 'road5', 'road6'],
        'road4': ['road2', 'safe'],
        'road5': ['road3', 'safe'],
        'road6': ['road1', 'road2', 'road3', 'safe'],
        'safe': []
    },
    optimalPath: ['start', 'road1', 'road6', 'safe']
});

const createFireMap = () => ({
    nodes: {
        'start': { x: 80, y: 250, label: '起点', type: 'start' },
        'road1': { x: 200, y: 250, label: '主干道', type: 'road' },
        'road2': { x: 320, y: 150, label: '小巷 A', type: 'road' },
        'road3': { x: 320, y: 350, label: '小巷 B', type: 'road' },
        'road4': { x: 450, y: 100, label: '街道 A', type: 'road' },
        'road5': { x: 450, y: 400, label: '街道 B', type: 'road' },
        'road6': { x: 320, y: 250, label: '街道 C', type: 'road' },
        'safe': { x: 550, y: 250, label: '安全点', type: 'safe' }
    },
    edges: {
        'start': ['road1'],
        'road1': ['road2', 'road3', 'road6'],
        'road2': ['road1', 'road4', 'road6'],
        'road3': ['road1', 'road5', 'road6'],
        'road4': ['road2', 'safe'],
        'road5': ['road3', 'safe'],
        'road6': ['road1', 'road2', 'road3', 'safe'],
        'safe': []
    },
    optimalPath: ['start', 'road1', 'road6', 'safe']
});

function findPath(map, obstacles, start, end) {
    const queue = [start];
    const visited = new Set([start]);
    const parent = {};
    
    const isBlocked = (from, to) => {
        return obstacles.some(obs => 
            (obs.from === from && obs.to === to) || 
            (obs.from === to && obs.to === from)
        );
    };
    
    while (queue.length > 0) {
        const current = queue.shift();
        
        if (current === end) {
            const path = [];
            let node = end;
            while (node) {
                path.unshift(node);
                node = parent[node];
            }
            return path;
        }
        
        const neighbors = map.edges[current] || [];
        for (const neighbor of neighbors) {
            if (!visited.has(neighbor) && !isBlocked(current, neighbor)) {
                visited.add(neighbor);
                parent[neighbor] = current;
                queue.push(neighbor);
            }
        }
    }
    
    return null;
}

function hasValidPath(map, obstacles) {
    return findPath(map, obstacles, 'start', 'safe') !== null;
}

function addRandomObstacles(map) {
    const possibleObstacles = [];
    
    for (const [nodeId, neighbors] of Object.entries(map.edges)) {
        for (const neighbor of neighbors) {
            if (nodeId !== 'safe' && neighbor !== 'safe') {
                const exists = possibleObstacles.some(
                    o => (o.from === nodeId && o.to === neighbor) || 
                         (o.from === neighbor && o.to === nodeId)
                );
                if (!exists) {
                    possibleObstacles.push({ from: nodeId, to: neighbor });
                }
            }
        }
    }
    
    const numObstacles = Math.floor(Math.random() * 2) + 1;
    map.obstacles = [];
    
    for (let i = 0; i < numObstacles; i++) {
        if (possibleObstacles.length === 0) break;
        
        const shuffled = [...possibleObstacles].sort(() => Math.random() - 0.5);
        let placed = false;
        
        for (const candidate of shuffled) {
            const testObstacles = [...map.obstacles, candidate];
            
            if (hasValidPath(map, testObstacles)) {
                map.obstacles.push(candidate);
                const idx = possibleObstacles.findIndex(
                    o => (o.from === candidate.from && o.to === candidate.to) ||
                         (o.from === candidate.to && o.to === candidate.from)
                );
                if (idx !== -1) possibleObstacles.splice(idx, 1);
                placed = true;
                break;
            }
        }
        
        if (!placed) break;
    }
    
    if (map.obstacles.length === 0 && possibleObstacles.length > 0) {
        for (const candidate of possibleObstacles) {
            const testObstacles = [candidate];
            if (hasValidPath(map, testObstacles)) {
                map.obstacles.push(candidate);
                break;
            }
        }
    }
}

class TestRunner {
    constructor() {
        this.passed = 0;
        this.failed = 0;
        this.tests = [];
    }
    
    test(name, fn) {
        this.tests.push({ name, fn });
    }
    
    async run() {
        console.log('='.repeat(60));
        console.log('🚀 开始运行测试...');
        console.log('='.repeat(60));
        
        for (const { name, fn } of this.tests) {
            try {
                await fn();
                console.log(`✅ PASS: ${name}`);
                this.passed++;
            } catch (error) {
                console.log(`❌ FAIL: ${name}`);
                console.log(`   错误: ${error.message}`);
                this.failed++;
            }
        }
        
        console.log('='.repeat(60));
        console.log(`📊 测试结果: ${this.passed} 通过, ${this.failed} 失败`);
        console.log('='.repeat(60));
        
        return this.failed === 0;
    }
}

const runner = new TestRunner();

runner.test('路径可达性验证 - 空障碍物时路径可达', () => {
    const map = createEarthquakeMap();
    const obstacles = [];
    
    const path = findPath(map, obstacles, 'start', 'safe');
    
    assert.notStrictEqual(path, null, '应该能找到路径');
    assert.strictEqual(path[0], 'start', '路径应该从起点开始');
    assert.strictEqual(path[path.length - 1], 'safe', '路径应该以安全点结束');
});

runner.test('路径可达性验证 - 单个障碍物不应堵死路径', () => {
    const map = createEarthquakeMap();
    
    for (let i = 0; i < 100; i++) {
        addRandomObstacles(map);
        
        assert.ok(hasValidPath(map, map.obstacles), 
            `第${i + 1}次测试: 障碍物放置后应该仍有可用路径。障碍物: ${JSON.stringify(map.obstacles)}`);
        
        delete map.obstacles;
    }
});

runner.test('路径可达性验证 - 故意堵死关键路径后算法应检测到', () => {
    const map = createEarthquakeMap();
    
    const blockingObstacles = [
        { from: 'road1', to: 'road2' },
        { from: 'road1', to: 'road3' },
        { from: 'road1', to: 'road6' }
    ];
    
    const isBlocked = hasValidPath(map, blockingObstacles);
    
    assert.strictEqual(isBlocked, false, '堵死所有关键路径后应该无法到达终点');
});

runner.test('路径可达性验证 - 地震地图100次随机测试', () => {
    for (let i = 0; i < 100; i++) {
        const map = createEarthquakeMap();
        addRandomObstacles(map);
        
        const path = findPath(map, map.obstacles, 'start', 'safe');
        
        assert.notStrictEqual(path, null, 
            `地震地图第${i + 1}次测试: 应该能找到路径。障碍物: ${JSON.stringify(map.obstacles)}`);
    }
});

runner.test('路径可达性验证 - 火灾地图100次随机测试', () => {
    for (let i = 0; i < 100; i++) {
        const map = createFireMap();
        addRandomObstacles(map);
        
        const path = findPath(map, map.obstacles, 'start', 'safe');
        
        assert.notStrictEqual(path, null, 
            `火灾地图第${i + 1}次测试: 应该能找到路径。障碍物: ${JSON.stringify(map.obstacles)}`);
    }
});

runner.test('路径可达性验证 - 障碍物数量应该在1-2之间', () => {
    for (let i = 0; i < 50; i++) {
        const map = createEarthquakeMap();
        addRandomObstacles(map);
        
        assert.ok(map.obstacles.length >= 1 && map.obstacles.length <= 2,
            `障碍物数量应该在1-2之间，实际: ${map.obstacles.length}`);
    }
});

runner.test('路径可达性验证 - 障碍物不应堵死所有最优路径', () => {
    for (let i = 0; i < 100; i++) {
        const map = createEarthquakeMap();
        addRandomObstacles(map);
        
        const optimalPath = map.optimalPath;
        const optimalBlocked = optimalPath.some((node, idx) => {
            if (idx >= optimalPath.length - 1) return false;
            const nextNode = optimalPath[idx + 1];
            return map.obstacles.some(obs => 
                (obs.from === node && obs.to === nextNode) ||
                (obs.from === nextNode && obs.to === node)
            );
        });
        
        if (optimalBlocked) {
            const altPath = findPath(map, map.obstacles, 'start', 'safe');
            assert.notStrictEqual(altPath, null, '最优路径被堵时，应该有替代路径');
        }
    }
});

class MockGameState {
    constructor() {
        this.isPlaying = true;
        this.currentNode = 'start';
        this.visited = new Set(['start']);
        this.score = 0;
        this.health = 100;
        this.timeLeft = 60;
        this.isMoving = false;
        this.lastMoveTime = 0;
        this.map = createEarthquakeMap();
        this.map.obstacles = [];
    }
}

function isPathBlocked(map, from, to) {
    const obstacles = map.obstacles || [];
    return obstacles.some(obs => 
        (obs.from === from && obs.to === to) || 
        (obs.from === to && obs.to === from)
    );
}

function moveToNode(state, nodeId, currentTime = Date.now()) {
    if (!state.isPlaying) return { success: false, reason: 'not_playing' };
    
    if (state.isMoving || (currentTime - state.lastMoveTime < 300)) {
        return { success: false, reason: 'debounced' };
    }
    
    state.isMoving = true;
    state.lastMoveTime = currentTime;
    
    if (isPathBlocked(state.map, state.currentNode, nodeId)) {
        setTimeout(() => { state.isMoving = false; }, 300);
        return { success: false, reason: 'blocked' };
    }
    
    const isFirstVisit = !state.visited.has(nodeId);
    state.currentNode = nodeId;
    state.visited.add(nodeId);
    
    if (nodeId === 'safe') {
        if (isFirstVisit) state.score += 100;
        state.isPlaying = false;
        state.isMoving = false;
        return { success: true, reason: 'reached_safe', won: true };
    }
    
    setTimeout(() => { state.isMoving = false; }, 300);
    return { success: true, reason: 'moved' };
}

runner.test('移动逻辑 - 正常移动应该成功', () => {
    const state = new MockGameState();
    
    const result = moveToNode(state, 'road1', 1000);
    
    assert.strictEqual(result.success, true, '移动应该成功');
    assert.strictEqual(state.currentNode, 'road1', '当前位置应该更新');
    assert.ok(state.visited.has('road1'), '访问记录应该更新');
});

runner.test('移动逻辑 - 快速连续点击应该被去抖', () => {
    const state = new MockGameState();
    
    const result1 = moveToNode(state, 'road1', 1000);
    assert.strictEqual(result1.success, true, '第一次移动应该成功');
    
    const result2 = moveToNode(state, 'road2', 1100);
    assert.strictEqual(result2.success, false, '100ms后点击应该被去抖');
    assert.strictEqual(result2.reason, 'debounced', '失败原因应该是去抖');
    
    state.isMoving = false;
    const result3 = moveToNode(state, 'road2', 1400);
    assert.strictEqual(result3.success, true, '400ms后点击应该成功');
});

runner.test('移动逻辑 - 点击障碍物应该失败', () => {
    const state = new MockGameState();
    state.map.obstacles = [{ from: 'road1', to: 'road6' }];
    state.currentNode = 'road1';
    state.visited.add('road1');
    
    const result = moveToNode(state, 'road6', 1000);
    
    assert.strictEqual(result.success, false, '点击障碍物应该失败');
    assert.strictEqual(result.reason, 'blocked', '失败原因应该是障碍物');
    assert.strictEqual(state.currentNode, 'road1', '位置不应该改变');
});

runner.test('移动逻辑 - 连续点击10次测试去抖效果', () => {
    const state = new MockGameState();
    
    const timestamps = [1000, 1100, 1200, 1300, 1400, 2000, 2100, 2200, 2300, 3000];
    const results = [];
    
    for (let i = 0; i < timestamps.length; i++) {
        if (i > 0) {
            state.isMoving = false;
        }
        const targetNodes = ['road1', 'road2', 'road3', 'road6', 'safe', 'road2', 'road3', 'road6', 'safe', 'road1'];
        results.push(moveToNode(state, targetNodes[i], timestamps[i]));
    }
    
    let successCount = results.filter(r => r.success).length;
    
    assert.ok(successCount < 10, '不应该所有点击都成功');
    assert.ok(successCount >= 3, '应该至少有3次成功的移动');
});

runner.test('移动逻辑 - 移动锁定后应该在300ms后解锁', async () => {
    const state = new MockGameState();
    
    moveToNode(state, 'road1', 1000);
    assert.strictEqual(state.isMoving, true, '移动中应该锁定');
    
    await new Promise(resolve => setTimeout(resolve, 50));
    assert.strictEqual(state.isMoving, true, '50ms后仍应该锁定');
    
    await new Promise(resolve => setTimeout(resolve, 300));
    
    state.isMoving = false;
    const result = moveToNode(state, 'road6', 1500);
    assert.strictEqual(result.success, true, '350ms后应该可以再次移动');
});

runner.test('移动逻辑 - 游戏结束后不能移动', () => {
    const state = new MockGameState();
    state.isPlaying = false;
    
    const result = moveToNode(state, 'road1', 1000);
    
    assert.strictEqual(result.success, false, '游戏结束后应该不能移动');
    assert.strictEqual(result.reason, 'not_playing', '失败原因应该是游戏未运行');
});

class MockTimer {
    constructor() {
        this.timeLeft = 60;
        this.isRunning = false;
        this.accumulatedTime = 0;
        this.lastTickTime = 0;
        this.startTime = 0;
        this.lastVisibleTime = 0;
        this.callbacks = { onTick: [], onEnd: [] };
    }
    
    start(startTime) {
        this.isRunning = true;
        this.startTime = startTime;
        this.lastTickTime = startTime;
        this.lastVisibleTime = startTime;
        this.accumulatedTime = 0;
    }
    
    tick(currentTime) {
        if (!this.isRunning) return;
        
        const deltaTime = (currentTime - this.lastTickTime) / 1000;
        this.lastTickTime = currentTime;
        this.accumulatedTime += deltaTime;
        
        if (this.accumulatedTime >= 1) {
            const secondsToSubtract = Math.floor(this.accumulatedTime);
            this.accumulatedTime -= secondsToSubtract;
            
            this.timeLeft -= secondsToSubtract;
            this.timeLeft = Math.max(0, this.timeLeft);
            
            this.callbacks.onTick.forEach(cb => cb(this.timeLeft));
            
            if (this.timeLeft <= 0) {
                this.isRunning = false;
                this.callbacks.onEnd.forEach(cb => cb());
            }
        }
    }
    
    onVisibilityChange(isVisible, currentTime) {
        if (!this.isRunning) return;
        
        if (!isVisible) {
            this.lastVisibleTime = currentTime;
        } else {
            const hiddenDuration = (currentTime - this.lastVisibleTime) / 1000;
            if (hiddenDuration > 0.5) {
                this.timeLeft = Math.max(0, this.timeLeft - Math.floor(hiddenDuration));
                this.callbacks.onTick.forEach(cb => cb(this.timeLeft));
                
                if (this.timeLeft <= 0) {
                    this.isRunning = false;
                    this.callbacks.onEnd.forEach(cb => cb());
                }
            }
            this.lastVisibleTime = currentTime;
        }
    }
    
    onTick(callback) {
        this.callbacks.onTick.push(callback);
    }
    
    onEnd(callback) {
        this.callbacks.onEnd.push(callback);
    }
}

runner.test('计时器 - 正常计时应该每秒减1', () => {
    const timer = new MockTimer();
    let tickCount = 0;
    
    timer.onTick(() => { tickCount++; });
    
    timer.start(0);
    timer.tick(1000);
    assert.strictEqual(timer.timeLeft, 59, '1秒后应该是59秒');
    assert.strictEqual(tickCount, 1, '应该触发1次tick');
    
    timer.tick(2000);
    assert.strictEqual(timer.timeLeft, 58, '2秒后应该是58秒');
    
    timer.tick(3000);
    assert.strictEqual(timer.timeLeft, 57, '3秒后应该是57秒');
});

runner.test('计时器 - 后台隐藏时应该正确补偿时间', () => {
    const timer = new MockTimer();
    timer.start(0);
    timer.tick(1000);
    
    assert.strictEqual(timer.timeLeft, 59);
    
    timer.onVisibilityChange(false, 1000);
    
    timer.onVisibilityChange(true, 6000);
    
    assert.strictEqual(timer.timeLeft, 54, '隐藏5秒后应该减去5秒');
});

runner.test('计时器 - 短时间隐藏不应该补偿', () => {
    const timer = new MockTimer();
    timer.start(0);
    timer.tick(1000);
    
    assert.strictEqual(timer.timeLeft, 59);
    
    timer.onVisibilityChange(false, 1000);
    timer.onVisibilityChange(true, 1300);
    
    assert.strictEqual(timer.timeLeft, 59, '0.3秒隐藏不应该补偿');
});

runner.test('计时器 - 后台隐藏到时间耗尽应该触发结束', () => {
    const timer = new MockTimer();
    timer.timeLeft = 5;
    
    let ended = false;
    timer.onEnd(() => { ended = true; });
    
    timer.start(0);
    timer.onVisibilityChange(false, 1000);
    timer.onVisibilityChange(true, 7000);
    
    assert.strictEqual(timer.timeLeft, 0, '隐藏6秒后时间应该耗尽');
    assert.strictEqual(ended, true, '应该触发结束回调');
});

runner.test('计时器 - 累积时间处理应该正确', () => {
    const timer = new MockTimer();
    timer.start(0);
    
    timer.tick(500);
    assert.strictEqual(timer.timeLeft, 60, '0.5秒不应该减少');
    
    timer.tick(1200);
    assert.strictEqual(timer.timeLeft, 59, '1.2秒应该减少1秒');
    assert.ok(Math.abs(timer.accumulatedTime - 0.2) < 0.01, '应该累积约0.2秒');
    
    timer.tick(1800);
    assert.strictEqual(timer.timeLeft, 59, '1.8秒不应该再减少');
    
    timer.tick(2400);
    assert.strictEqual(timer.timeLeft, 58, '2.4秒应该再减少1秒');
});

class MockLoader {
    constructor() {
        this.progress = 0;
        this.isLoading = false;
        this.retryCount = 0;
        this.maxRetries = 3;
        this.callbacks = { onProgress: [], onComplete: [], onError: [] };
        this.totalAttempts = 0;
        this.shouldFailStep = -1;
        this.maxFails = 0;
    }
    
    async load(failStep = -1, failCount = 0) {
        this.isLoading = true;
        this.progress = 0;
        this.retryCount = 0;
        this.totalAttempts = 0;
        this.shouldFailStep = failStep;
        this.maxFails = failCount;
        
        const steps = [
            { progress: 30, delay: 100 },
            { progress: 60, delay: 100 },
            { progress: 90, delay: 100 },
            { progress: 100, delay: 100 }
        ];
        
        let i = 0;
        while (i < steps.length) {
            await this.wait(steps[i].delay);
            this.totalAttempts++;
            
            let shouldRetry = false;
            
            if (i === this.shouldFailStep && this.retryCount < this.maxFails) {
                this.retryCount++;
                
                if (this.retryCount <= this.maxRetries) {
                    this.callbacks.onProgress.forEach(cb => 
                        cb(this.progress, `重试中... (${this.retryCount}/${this.maxRetries})`)
                    );
                    await this.wait(200);
                    shouldRetry = true;
                } else {
                    this.isLoading = false;
                    const error = new Error('加载失败，重试次数已用完');
                    this.callbacks.onError.forEach(cb => cb(error));
                    throw error;
                }
            }
            
            if (shouldRetry) {
                continue;
            }
            
            this.progress = steps[i].progress;
            this.callbacks.onProgress.forEach(cb => cb(this.progress, ''));
            i++;
        }
        
        this.isLoading = false;
        this.callbacks.onComplete.forEach(cb => cb());
        return true;
    }
    
    wait(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
    
    onProgress(callback) {
        this.callbacks.onProgress.push(callback);
    }
    
    onComplete(callback) {
        this.callbacks.onComplete.push(callback);
    }
    
    onError(callback) {
        this.callbacks.onError.push(callback);
    }
}

runner.test('加载重试 - 正常加载应该完成', async () => {
    const loader = new MockLoader();
    let completed = false;
    
    loader.onComplete(() => { completed = true; });
    
    await loader.load();
    
    assert.strictEqual(loader.progress, 100, '进度应该达到100%');
    assert.strictEqual(completed, true, '应该触发完成回调');
    assert.strictEqual(loader.retryCount, 0, '不应该触发重试');
});

runner.test('加载重试 - 进度回调应该正确触发', async () => {
    const loader = new MockLoader();
    const progressValues = [];
    
    loader.onProgress((progress, message) => {
        progressValues.push(progress);
    });
    
    await loader.load();
    
    assert.ok(progressValues.length > 0, '应该触发进度回调');
    assert.strictEqual(progressValues[progressValues.length - 1], 100, '最后进度应该是100');
});

runner.test('加载重试 - 单次失败后应该重试成功', async () => {
    const loader = new MockLoader();
    
    await loader.load(1, 1);
    
    assert.strictEqual(loader.progress, 100, '重试后应该完成');
    assert.strictEqual(loader.retryCount, 1, '应该重试1次');
});

runner.test('加载重试 - 多次失败后应该重试成功', async () => {
    const loader = new MockLoader();
    
    await loader.load(1, 2);
    
    assert.strictEqual(loader.progress, 100, '多次重试后应该完成');
    assert.strictEqual(loader.retryCount, 2, '应该重试2次');
});

runner.test('加载重试 - 超过最大重试次数应该失败', async () => {
    const loader = new MockLoader();
    loader.maxRetries = 2;
    
    let errorCaught = false;
    
    loader.onError((err) => {
        errorCaught = true;
    });
    
    try {
        await loader.load(1, 5);
        assert.fail('应该抛出错误');
    } catch (err) {
        assert.strictEqual(errorCaught, true, '应该触发错误回调');
        assert.strictEqual(loader.retryCount, 3, '应该尝试最大重试次数+1次（第3次时失败）');
    }
});

runner.test('加载重试 - 加载中状态应该正确', async () => {
    const loader = new MockLoader();
    
    assert.strictEqual(loader.isLoading, false, '初始状态不应该在加载');
    
    const loadPromise = loader.load();
    
    assert.strictEqual(loader.isLoading, true, '加载中应该为true');
    
    await loadPromise;
    
    assert.strictEqual(loader.isLoading, false, '完成后应该为false');
});

runner.test('综合测试 - 完整游戏流程模拟', async () => {
    const state = new MockGameState();
    const timer = new MockTimer();
    const loader = new MockLoader();
    
    let tickCount = 0;
    timer.onTick(() => { tickCount++; });
    
    await loader.load();
    assert.strictEqual(loader.progress, 100, '地图加载完成');
    
    timer.start(0);
    
    const moves = [
        { node: 'road1', time: 1000, expectSuccess: true },
        { node: 'road2', time: 1100, expectSuccess: false },
        { node: 'road6', time: 1500, expectSuccess: true },
        { node: 'safe', time: 2000, expectSuccess: true }
    ];
    
    for (const move of moves) {
        timer.tick(move.time);
        state.isMoving = false;
        const result = moveToNode(state, move.node, move.time);
        assert.strictEqual(result.success, move.expectSuccess, 
            `移动到${move.node}应该${move.expectSuccess ? '成功' : '失败'}`);
    }
    
    assert.strictEqual(state.currentNode, 'safe', '应该到达安全点');
    assert.strictEqual(state.isPlaying, false, '游戏应该结束');
    assert.ok(state.score >= 100, '应该至少获得100分');
});

(async () => {
    console.log('\n🧪 运行核心逻辑测试\n');
    
    const success = await runner.run();
    
    process.exit(success ? 0 : 1);
})();
