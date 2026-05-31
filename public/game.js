class DisasterEscapeGame {
    constructor() {
        this.gameState = {
            isPlaying: false,
            playerName: '玩家',
            disasterType: 'earthquake',
            mapLayout: 'basic',
            score: 0,
            health: 100,
            timeLeft: 60,
            currentNode: null,
            timerId: null,
            startTime: null,
            lastVisibleTime: null,
            map: null,
            visited: new Set(),
            isMoving: false,
            lastMoveTime: 0,
            items: [],
            isCoopMode: false,
            coopPlayers: [],
            answeredQuestions: new Set()
        };
        
        this.maps = {
            earthquake: {
                basic: this.createEarthquakeMap('basic'),
                residential: this.createEarthquakeMap('residential'),
                commercial: this.createEarthquakeMap('commercial')
            },
            fire: {
                basic: this.createFireMap('basic'),
                residential: this.createFireMap('residential'),
                commercial: this.createFireMap('commercial')
            },
            flood: {
                basic: this.createFloodMap('basic'),
                residential: this.createFloodMap('residential'),
                commercial: this.createFloodMap('commercial')
            },
            typhoon: {
                basic: this.createTyphoonMap('basic'),
                residential: this.createTyphoonMap('residential'),
                commercial: this.createTyphoonMap('commercial')
            }
        };
        
        this.colors = {
            earthquake: {
                building: '#8B4513',
                road: '#d4d4d4',
                safe: '#27ae60',
                start: '#3498db',
                obstacle: '#e74c3c',
                player: '#f39c12',
                path: '#9b59b6',
                bg: '#f8f9fa'
            },
            fire: {
                building: '#8B4513',
                road: '#f5f5f5',
                safe: '#27ae60',
                start: '#3498db',
                obstacle: '#ff6b35',
                player: '#f39c12',
                path: '#9b59b6',
                bg: '#fff9e6'
            },
            flood: {
                building: '#5D4037',
                road: '#4FC3F7',
                safe: '#27ae60',
                start: '#3498db',
                obstacle: '#E57373',
                player: '#f39c12',
                path: '#9b59b6',
                bg: '#E1F5FE'
            },
            typhoon: {
                building: '#37474F',
                road: '#B0BEC5',
                safe: '#27ae60',
                start: '#3498db',
                obstacle: '#FF7043',
                player: '#f39c12',
                path: '#9b59b6',
                bg: '#ECEFF1'
            }
        };
        
        this.items = {
            'health_pack': { name: '急救包', icon: '💊', effect: 'heal', value: 30 },
            'time_extension': { name: '时间延长', icon: '⏰', effect: 'time', value: 15 },
            'speed_boost': { name: '加速鞋', icon: '👟', effect: 'speed', value: 1 },
            'shield': { name: '防护盾', icon: '🛡️', effect: 'shield', value: 1 }
        };
        
        this.questions = [
            {
                type: 'earthquake',
                question: '地震发生时，以下哪种做法是正确的？',
                options: ['跳楼逃生', '躲在桌子下', '乘坐电梯', '站在窗户边'],
                answer: 1,
                explanation: '地震时应躲在坚固的家具下，保护头部，避免跳楼和使用电梯。'
            },
            {
                type: 'earthquake',
                question: '地震后应该向哪个方向逃生？',
                options: ['向低处', '向高处', '向开阔地带', '向建筑物内'],
                answer: 2,
                explanation: '地震后应前往开阔地带，远离可能倒塌的建筑物。'
            },
            {
                type: 'fire',
                question: '火灾发生时，应该怎样通过浓烟区域？',
                options: ['直立行走', '弯腰或匍匐前进', '奔跑通过', '大声呼救'],
                answer: 1,
                explanation: '浓烟会向上聚集，应弯腰或匍匐前进，贴近地面呼吸。'
            },
            {
                type: 'fire',
                question: '发现家中起火，第一时间应该做什么？',
                options: ['收拾贵重物品', '拨打119并尝试灭火', '立即逃跑', '等待救援'],
                answer: 1,
                explanation: '发现火灾应立即拨打119，如火势小可尝试使用灭火器灭火。'
            },
            {
                type: 'flood',
                question: '洪水来临时，应该向哪里转移？',
                options: ['地下室', '高处', '河边', '低洼地带'],
                answer: 1,
                explanation: '洪水来临时应向高处转移，如屋顶、高地等。'
            },
            {
                type: 'flood',
                question: '在洪水中行走，水深多少就有危险？',
                options: ['10厘米', '30厘米', '60厘米', '1米'],
                answer: 2,
                explanation: '当水深达到60厘米时，水流力量足以将人冲倒。'
            },
            {
                type: 'typhoon',
                question: '台风来临前，应该做什么准备？',
                options: ['外出游玩', '加固门窗，储备物资', '打开窗户通风', '去海边看浪'],
                answer: 1,
                explanation: '台风来临前应加固门窗，储备饮用水和食物，尽量待在室内。'
            },
            {
                type: 'typhoon',
                question: '台风期间，最安全的做法是？',
                options: ['外出检查灾情', '待在坚固建筑内', '站在树下避雨', '去河边钓鱼'],
                answer: 1,
                explanation: '台风期间应待在坚固的建筑物内，远离窗户和可能被吹落的物品。'
            },
            {
                type: 'general',
                question: '以下哪种物品是应急包必备的？',
                options: ['游戏机', '充电宝和手电筒', '化妆品', '零食'],
                answer: 1,
                explanation: '应急包应包含手电筒、充电宝、急救药品、饮用水和干粮等。'
            },
            {
                type: 'general',
                question: '火灾逃生时，身上着火了怎么办？',
                options: ['奔跑', '用手拍打', '就地打滚', '跳入水中'],
                answer: 2,
                explanation: '身上着火应就地打滚压灭火苗，或用厚重衣物覆盖灭火。'
            }
        ];
        
        this.questionTimer = null;
        this.currentQuestion = null;
        
        this.init();
    }
    
    createEarthquakeMap(layout) {
        if (layout === 'basic') {
            return {
                nodes: {
                    'start': { x: 80, y: 250, label: '🏠 起点 (家)', type: 'start', safeDirection: ['road1'] },
                    'road1': { x: 200, y: 250, label: '街道 A', type: 'road' },
                    'road2': { x: 320, y: 150, label: '街道 B', type: 'road' },
                    'road3': { x: 320, y: 350, label: '街道 C', type: 'road' },
                    'road4': { x: 450, y: 150, label: '街道 D', type: 'road' },
                    'road5': { x: 450, y: 350, label: '街道 E', type: 'road' },
                    'road6': { x: 320, y: 250, label: '街道 F', type: 'road' },
                    'safe': { x: 550, y: 250, label: '🏟️ 安全点 (广场)', type: 'safe' }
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
            };
        } else if (layout === 'residential') {
            return {
                nodes: {
                    'start': { x: 60, y: 300, label: '🏠 起点 (家)', type: 'start', safeDirection: ['road1'] },
                    'road1': { x: 150, y: 300, label: '小区路', type: 'road' },
                    'road2': { x: 250, y: 150, label: '花园旁', type: 'road' },
                    'road3': { x: 250, y: 450, label: '停车场', type: 'road' },
                    'road4': { x: 380, y: 100, label: '街道 A', type: 'road' },
                    'road5': { x: 380, y: 300, label: '主干道', type: 'road' },
                    'road6': { x: 380, y: 500, label: '街道 B', type: 'road' },
                    'road7': { x: 500, y: 150, label: '小路', type: 'road' },
                    'road8': { x: 500, y: 450, label: '小路 2', type: 'road' },
                    'safe': { x: 580, y: 300, label: '🏟️ 安全点 (学校操场)', type: 'safe' }
                },
                edges: {
                    'start': ['road1'],
                    'road1': ['road2', 'road3', 'road5'],
                    'road2': ['road1', 'road4', 'road5'],
                    'road3': ['road1', 'road6', 'road5'],
                    'road4': ['road2', 'road7'],
                    'road5': ['road1', 'road2', 'road3', 'safe'],
                    'road6': ['road3', 'road8'],
                    'road7': ['road4', 'safe'],
                    'road8': ['road6', 'safe'],
                    'safe': []
                },
                optimalPath: ['start', 'road1', 'road5', 'safe']
            };
        } else {
            return {
                nodes: {
                    'start': { x: 50, y: 250, label: '🏢 起点 (办公楼)', type: 'start', safeDirection: ['road1'] },
                    'road1': { x: 150, y: 250, label: '停车场', type: 'road' },
                    'road2': { x: 250, y: 100, label: '商业街', type: 'road' },
                    'road3': { x: 250, y: 400, label: '地下通道', type: 'road' },
                    'road4': { x: 350, y: 180, label: '天桥', type: 'road' },
                    'road5': { x: 350, y: 320, label: '步行街', type: 'road' },
                    'road6': { x: 450, y: 100, label: '银行旁', type: 'road' },
                    'road7': { x: 450, y: 400, label: '超市旁', type: 'road' },
                    'road8': { x: 450, y: 250, label: '大马路', type: 'road' },
                    'safe': { x: 560, y: 250, label: '🏟️ 安全点 (体育馆)', type: 'safe' }
                },
                edges: {
                    'start': ['road1'],
                    'road1': ['road2', 'road3', 'road5'],
                    'road2': ['road1', 'road4', 'road6'],
                    'road3': ['road1', 'road5', 'road7'],
                    'road4': ['road2', 'road8'],
                    'road5': ['road1', 'road3', 'road8'],
                    'road6': ['road2', 'safe'],
                    'road7': ['road3', 'safe'],
                    'road8': ['road4', 'road5', 'safe'],
                    'safe': []
                },
                optimalPath: ['start', 'road1', 'road5', 'road8', 'safe']
            };
        }
    }
    
    createFireMap(layout) {
        if (layout === 'basic') {
            return {
                nodes: {
                    'start': { x: 80, y: 250, label: '🏢 起点 (办公楼)', type: 'start', safeDirection: ['road1'] },
                    'road1': { x: 200, y: 250, label: '主干道', type: 'road' },
                    'road2': { x: 320, y: 150, label: '小巷 A', type: 'road' },
                    'road3': { x: 320, y: 350, label: '小巷 B', type: 'road' },
                    'road4': { x: 450, y: 100, label: '街道 A', type: 'road' },
                    'road5': { x: 450, y: 400, label: '街道 B', type: 'road' },
                    'road6': { x: 320, y: 250, label: '街道 C', type: 'road' },
                    'safe': { x: 550, y: 250, label: '🏥 安全点 (医院)', type: 'safe' }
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
            };
        } else if (layout === 'residential') {
            return {
                nodes: {
                    'start': { x: 60, y: 200, label: '🏠 起点 (家中)', type: 'start', safeDirection: ['road1'] },
                    'road1': { x: 150, y: 200, label: '楼道', type: 'road' },
                    'road2': { x: 150, y: 350, label: '楼梯间', type: 'road' },
                    'road3': { x: 250, y: 100, label: '天台', type: 'road' },
                    'road4': { x: 250, y: 350, label: '一楼大厅', type: 'road' },
                    'road5': { x: 380, y: 200, label: '小区道路', type: 'road' },
                    'road6': { x: 380, y: 400, label: '地下车库', type: 'road' },
                    'road7': { x: 500, y: 150, label: '街道 A', type: 'road' },
                    'road8': { x: 500, y: 350, label: '街道 B', type: 'road' },
                    'safe': { x: 580, y: 250, label: '🏥 安全点 (消防局)', type: 'safe' }
                },
                edges: {
                    'start': ['road1'],
                    'road1': ['start', 'road2', 'road3'],
                    'road2': ['road1', 'road4'],
                    'road3': ['road1'],
                    'road4': ['road2', 'road5', 'road6'],
                    'road5': ['road4', 'road7', 'safe'],
                    'road6': ['road4', 'road8'],
                    'road7': ['road5', 'safe'],
                    'road8': ['road6', 'safe'],
                    'safe': []
                },
                optimalPath: ['start', 'road1', 'road2', 'road4', 'road5', 'safe']
            };
        } else {
            return {
                nodes: {
                    'start': { x: 50, y: 250, label: '🏬 起点 (商场)', type: 'start', safeDirection: ['road1'] },
                    'road1': { x: 150, y: 250, label: '消防通道', type: 'road' },
                    'road2': { x: 250, y: 100, label: '扶梯旁', type: 'road' },
                    'road3': { x: 250, y: 400, label: '货梯旁', type: 'road' },
                    'road4': { x: 380, y: 180, label: '东门', type: 'road' },
                    'road5': { x: 380, y: 320, label: '西门', type: 'road' },
                    'road6': { x: 480, y: 100, label: '街道 A', type: 'road' },
                    'road7': { x: 480, y: 400, label: '街道 B', type: 'road' },
                    'safe': { x: 560, y: 250, label: '🏥 安全点 (消防站)', type: 'safe' }
                },
                edges: {
                    'start': ['road1'],
                    'road1': ['road2', 'road3'],
                    'road2': ['road1', 'road4'],
                    'road3': ['road1', 'road5'],
                    'road4': ['road2', 'road6', 'safe'],
                    'road5': ['road3', 'road7', 'safe'],
                    'road6': ['road4', 'safe'],
                    'road7': ['road5', 'safe'],
                    'safe': []
                },
                optimalPath: ['start', 'road1', 'road2', 'road4', 'safe']
            };
        }
    }
    
    createFloodMap(layout) {
        if (layout === 'basic') {
            return {
                nodes: {
                    'start': { x: 80, y: 350, label: '🏠 起点 (低楼层)', type: 'start', safeDirection: ['road1'] },
                    'road1': { x: 200, y: 350, label: '被淹街道', type: 'road' },
                    'road2': { x: 320, y: 250, label: '高地 A', type: 'road' },
                    'road3': { x: 320, y: 450, label: '水中', type: 'road' },
                    'road4': { x: 450, y: 150, label: '桥上', type: 'road' },
                    'road5': { x: 450, y: 350, label: '高地 B', type: 'road' },
                    'road6': { x: 320, y: 350, label: '楼梯', type: 'road' },
                    'safe': { x: 550, y: 250, label: '🏔️ 安全点 (高地避难所)', type: 'safe' }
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
            };
        } else if (layout === 'residential') {
            return {
                nodes: {
                    'start': { x: 60, y: 400, label: '🏠 起点 (一楼)', type: 'start', safeDirection: ['road1'] },
                    'road1': { x: 150, y: 400, label: '水中行走', type: 'road' },
                    'road2': { x: 150, y: 250, label: '二楼阳台', type: 'road' },
                    'road3': { x: 280, y: 150, label: '屋顶', type: 'road' },
                    'road4': { x: 280, y: 400, label: '深水区', type: 'road' },
                    'road5': { x: 400, y: 250, label: '救援艇', type: 'road' },
                    'road6': { x: 400, y: 450, label: '浅水区', type: 'road' },
                    'road7': { x: 520, y: 150, label: '高地', type: 'road' },
                    'road8': { x: 520, y: 350, label: '公路', type: 'road' },
                    'safe': { x: 580, y: 250, label: '🏔️ 安全点 (避难中心)', type: 'safe' }
                },
                edges: {
                    'start': ['road1'],
                    'road1': ['road2', 'road4'],
                    'road2': ['road1', 'road3', 'road5'],
                    'road3': ['road2', 'road7'],
                    'road4': ['road1', 'road6'],
                    'road5': ['road2', 'road7', 'road8'],
                    'road6': ['road4', 'road8'],
                    'road7': ['road3', 'road5', 'safe'],
                    'road8': ['road5', 'road6', 'safe'],
                    'safe': []
                },
                optimalPath: ['start', 'road1', 'road2', 'road5', 'safe']
            };
        } else {
            return {
                nodes: {
                    'start': { x: 50, y: 350, label: '🏢 起点 (地下停车场)', type: 'start', safeDirection: ['road1'] },
                    'road1': { x: 150, y: 350, label: '上坡道', type: 'road' },
                    'road2': { x: 250, y: 200, label: '一楼大厅', type: 'road' },
                    'road3': { x: 250, y: 450, label: '被淹区域', type: 'road' },
                    'road4': { x: 380, y: 100, label: '二楼', type: 'road' },
                    'road5': { x: 380, y: 350, label: '街道', type: 'road' },
                    'road6': { x: 500, y: 150, label: '天桥', type: 'road' },
                    'road7': { x: 500, y: 400, label: '高地', type: 'road' },
                    'safe': { x: 560, y: 280, label: '🏔️ 安全点 (市政中心)', type: 'safe' }
                },
                edges: {
                    'start': ['road1'],
                    'road1': ['road2', 'road3'],
                    'road2': ['road1', 'road4', 'road5'],
                    'road3': ['road1'],
                    'road4': ['road2', 'road6'],
                    'road5': ['road2', 'road7', 'safe'],
                    'road6': ['road4', 'safe'],
                    'road7': ['road5', 'safe'],
                    'safe': []
                },
                optimalPath: ['start', 'road1', 'road2', 'road5', 'safe']
            };
        }
    }
    
    createTyphoonMap(layout) {
        if (layout === 'basic') {
            return {
                nodes: {
                    'start': { x: 80, y: 250, label: '🏠 起点 (家中)', type: 'start', safeDirection: ['road1'] },
                    'road1': { x: 200, y: 250, label: '室内走廊', type: 'road' },
                    'road2': { x: 320, y: 150, label: '窗户旁', type: 'road' },
                    'road3': { x: 320, y: 350, label: '阳台', type: 'road' },
                    'road4': { x: 450, y: 150, label: '楼道', type: 'road' },
                    'road5': { x: 450, y: 350, label: '电梯口', type: 'road' },
                    'road6': { x: 320, y: 250, label: '客厅', type: 'road' },
                    'safe': { x: 550, y: 250, label: '🏚️ 安全点 (避难室)', type: 'safe' }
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
            };
        } else if (layout === 'residential') {
            return {
                nodes: {
                    'start': { x: 60, y: 200, label: '🏠 起点 (卧室)', type: 'start', safeDirection: ['road1'] },
                    'road1': { x: 150, y: 200, label: '走廊', type: 'road' },
                    'road2': { x: 150, y: 350, label: '卫生间', type: 'road' },
                    'road3': { x: 280, y: 100, label: '窗户边', type: 'road' },
                    'road4': { x: 280, y: 350, label: '厨房', type: 'road' },
                    'road5': { x: 400, y: 200, label: '客厅', type: 'road' },
                    'road6': { x: 400, y: 400, label: '阳台', type: 'road' },
                    'road7': { x: 520, y: 150, label: '玄关', type: 'road' },
                    'road8': { x: 520, y: 350, label: '储物间', type: 'road' },
                    'safe': { x: 580, y: 250, label: '🏚️ 安全点 (加固房间)', type: 'safe' }
                },
                edges: {
                    'start': ['road1'],
                    'road1': ['road2', 'road3', 'road5'],
                    'road2': ['road1', 'road4'],
                    'road3': ['road1', 'road7'],
                    'road4': ['road2', 'road5', 'road6'],
                    'road5': ['road1', 'road4', 'road7', 'road8'],
                    'road6': ['road4', 'road8'],
                    'road7': ['road3', 'road5', 'safe'],
                    'road8': ['road5', 'road6', 'safe'],
                    'safe': []
                },
                optimalPath: ['start', 'road1', 'road5', 'road7', 'safe']
            };
        } else {
            return {
                nodes: {
                    'start': { x: 50, y: 250, label: '🏢 起点 (办公室)', type: 'start', safeDirection: ['road1'] },
                    'road1': { x: 150, y: 250, label: '办公区', type: 'road' },
                    'road2': { x: 250, y: 100, label: '落地窗旁', type: 'road' },
                    'road3': { x: 250, y: 400, label: '茶水间', type: 'road' },
                    'road4': { x: 380, y: 180, label: '会议室', type: 'road' },
                    'road5': { x: 380, y: 320, label: '走廊', type: 'road' },
                    'road6': { x: 480, y: 100, label: '楼梯间', type: 'road' },
                    'road7': { x: 480, y: 400, label: '机房', type: 'road' },
                    'safe': { x: 560, y: 250, label: '🏚️ 安全点 (应急指挥室)', type: 'safe' }
                },
                edges: {
                    'start': ['road1'],
                    'road1': ['road2', 'road3', 'road5'],
                    'road2': ['road1', 'road4'],
                    'road3': ['road1', 'road5'],
                    'road4': ['road2', 'road6', 'safe'],
                    'road5': ['road1', 'road3', 'road7', 'safe'],
                    'road6': ['road4', 'safe'],
                    'road7': ['road5', 'safe'],
                    'safe': []
                },
                optimalPath: ['start', 'road1', 'road5', 'safe']
            };
        }
    }
    
    init() {
        this.canvas = document.getElementById('game-map');
        this.ctx = this.canvas.getContext('2d');
        
        this.bindEvents();
        this.bindVisibilityEvents();
        this.loadLeaderboard();
    }
    
    bindEvents() {
        document.getElementById('start-btn').addEventListener('click', () => this.startGame());
        document.getElementById('restart-btn').addEventListener('click', () => this.startGame());
        document.getElementById('play-again-btn').addEventListener('click', () => this.startGame());
        document.getElementById('back-to-menu-btn').addEventListener('click', () => this.showScreen('start'));
        
        document.querySelectorAll('.disaster-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.disaster-btn').forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                this.gameState.disasterType = e.target.dataset.type;
            });
        });
        
        document.querySelectorAll('.layout-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.layout-btn').forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                this.gameState.mapLayout = e.target.dataset.layout;
            });
        });
        
        document.querySelectorAll('.mode-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.mode-btn').forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                this.gameState.isCoopMode = e.target.dataset.mode === 'coop';
                
                document.getElementById('coop-players').style.display = 
                    this.gameState.isCoopMode ? 'block' : 'none';
                document.querySelector('.coop-setup').style.display = 
                    this.gameState.isCoopMode ? 'block' : 'none';
            });
        });
        
        document.getElementById('answer-question-btn').addEventListener('click', () => {
            this.showQuestionModal();
        });
        
        document.getElementById('skip-question-btn').addEventListener('click', () => {
            this.closeQuestionModal();
        });
        
        document.getElementById('close-question-btn').addEventListener('click', () => {
            this.closeQuestionModal();
        });
    }
    
    bindVisibilityEvents() {
        document.addEventListener('visibilitychange', () => {
            if (document.visibilityState === 'hidden') {
                this.gameState.lastVisibleTime = performance.now();
            } else if (document.visibilityState === 'visible' && this.gameState.isPlaying) {
                const now = performance.now();
                const hiddenDuration = (now - this.gameState.lastVisibleTime) / 1000;
                
                if (hiddenDuration > 0.5) {
                    this.gameState.timeLeft = Math.max(0, this.gameState.timeLeft - Math.floor(hiddenDuration));
                    document.getElementById('timer').textContent = this.gameState.timeLeft;
                    document.getElementById('game-tip').textContent = '⏰ 游戏继续！注意剩余时间';
                    
                    if (this.gameState.timeLeft <= 0) {
                        this.endGame(false);
                    }
                }
                
                this.gameState.lastVisibleTime = now;
            }
        });
    }
    
    findPath(map, obstacles, start, end) {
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
    
    hasValidPath(map, obstacles) {
        return this.findPath(map, obstacles, 'start', 'safe') !== null;
    }
    
    showScreen(screenName) {
        document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
        document.getElementById(`${screenName}-screen`).classList.add('active');
    }
    
    async loadLeaderboard() {
        try {
            const response = await fetch('/api/scores/top10');
            const scores = await response.json();
            this.renderLeaderboard(scores);
        } catch (error) {
            console.error('加载排行榜失败:', error);
            document.getElementById('leaderboard-list').innerHTML = '<p class="loading">暂无数据</p>';
        }
    }
    
    renderLeaderboard(scores) {
        const container = document.getElementById('leaderboard-list');
        
        if (scores.length === 0) {
            container.innerHTML = '<p class="loading">暂无数据</p>';
            return;
        }
        
        container.innerHTML = scores.map((score, index) => `
            <div class="leaderboard-item">
                <span class="leaderboard-rank rank-${index + 1}">${index + 1}</span>
                <span class="leaderboard-name">${score.playerName}</span>
                <span class="leaderboard-score">${score.score}</span>
            </div>
        `).join('');
    }
    
    showMapLoading(show, progress = 0) {
        const loadingEl = document.getElementById('map-loading');
        const canvasEl = document.getElementById('game-map');
        
        if (show) {
            loadingEl.style.display = 'flex';
            canvasEl.classList.add('loading');
            
            const progressBar = loadingEl.querySelector('.loading-progress-bar');
            if (progressBar) {
                progressBar.style.width = `${progress}%`;
            }
        } else {
            loadingEl.style.display = 'none';
            canvasEl.classList.remove('loading');
        }
    }
    
    async loadMap() {
        this.showMapLoading(true, 0);
        
        await new Promise(resolve => setTimeout(resolve, 100));
        this.showMapLoading(true, 30);
        
        this.gameState.map = this.maps[this.gameState.disasterType][this.gameState.mapLayout];
        await new Promise(resolve => setTimeout(resolve, 100));
        this.showMapLoading(true, 60);
        
        this.addRandomObstacles();
        await new Promise(resolve => setTimeout(resolve, 100));
        this.showMapLoading(true, 90);
        
        await new Promise(resolve => setTimeout(resolve, 100));
        this.showMapLoading(true, 100);
        
        await new Promise(resolve => setTimeout(resolve, 200));
        this.showMapLoading(false);
    }
    
    startGame() {
        const nameInput = document.getElementById('player-name');
        this.gameState.playerName = nameInput.value.trim() || '玩家';
        
        this.gameState.score = 0;
        this.gameState.health = 100;
        this.gameState.timeLeft = 60;
        this.gameState.currentNode = 'start';
        this.gameState.visited = new Set(['start']);
        this.gameState.isPlaying = true;
        this.gameState.startTime = Date.now();
        this.gameState.items = [];
        this.gameState.answeredQuestions = new Set();
        
        this.showScreen('game');
        this.showMapLoading(true, 0);
        
        if (this.gameState.isCoopMode) {
            this.setupCoopMode();
        }
        
        this.loadMap().then(() => {
            this.updateUI();
            this.renderMap();
            this.startTimer();
            this.renderItems();
            
            const disasterNames = {
                earthquake: '🌋 地震',
                fire: '🔥 火灾',
                flood: '🌊 洪水',
                typhoon: '🌀 台风'
            };
            
            const layoutNames = {
                basic: '🏢 基础场景',
                residential: '🏠 居民区',
                commercial: '🏬 商业区'
            };
            
            document.getElementById('disaster-type').textContent = 
                `${disasterNames[this.gameState.disasterType]} - ${layoutNames[this.gameState.mapLayout]}`;
            document.getElementById('timer').style.color = '#e74c3c';
        });
    }
    
    setupCoopMode() {
        const roomCode = document.getElementById('room-code').value.trim() || this.generateRoomCode();
        document.getElementById('room-code').value = roomCode;
        
        this.gameState.coopPlayers = [
            { id: 1, name: this.gameState.playerName, health: 100, isSelf: true, color: '#4caf50' }
        ];
        
        this.renderCoopPlayers();
        
        document.getElementById('coop-players').style.display = 'block';
        
        setTimeout(() => {
            const botPlayers = [
                { id: 2, name: '队友1', health: 100, isSelf: false, color: '#2196f3' },
                { id: 3, name: '队友2', health: 100, isSelf: false, color: '#ff9800' }
            ];
            
            this.gameState.coopPlayers.push(...botPlayers);
            this.renderCoopPlayers();
            document.getElementById('game-tip').textContent = '� 队友已加入！共同指挥逃生！';
        }, 2000);
    }
    
    generateRoomCode() {
        return Math.random().toString(36).substring(2, 8).toUpperCase();
    }
    
    renderCoopPlayers() {
        const container = document.getElementById('players-list');
        container.innerHTML = '';
        
        this.gameState.coopPlayers.forEach(player => {
            const playerEl = document.createElement('div');
            playerEl.className = `player-item${player.isSelf ? ' self' : ''}`;
            playerEl.innerHTML = `
                <span class="player-name" style="color: ${player.color}">
                    ${player.isSelf ? '👤' : '🤖'} ${player.name}
                </span>
                <span class="player-status">❤️ ${player.health}</span>
            `;
            container.appendChild(playerEl);
        });
    }
    
    addRandomObstacles() {
        const map = this.gameState.map;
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
                
                if (this.hasValidPath(map, testObstacles)) {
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
                if (this.hasValidPath(map, testObstacles)) {
                    map.obstacles.push(candidate);
                    break;
                }
            }
        }
    }
    
    startTimer() {
        if (this.gameState.timerId) {
            cancelAnimationFrame(this.gameState.timerId);
        }
        
        this.gameState.startTime = performance.now();
        this.gameState.lastTickTime = this.gameState.startTime;
        this.gameState.accumulatedTime = 0;
        this.gameState.lastVisibleTime = performance.now();
        
        const tick = (currentTime) => {
            if (!this.gameState.isPlaying) return;
            
            const deltaTime = (currentTime - this.gameState.lastTickTime) / 1000;
            this.gameState.lastTickTime = currentTime;
            this.gameState.accumulatedTime += deltaTime;
            
            if (this.gameState.accumulatedTime >= 1) {
                const secondsToSubtract = Math.floor(this.gameState.accumulatedTime);
                this.gameState.accumulatedTime -= secondsToSubtract;
                
                this.gameState.timeLeft -= secondsToSubtract;
                this.gameState.timeLeft = Math.max(0, this.gameState.timeLeft);
                document.getElementById('timer').textContent = this.gameState.timeLeft;
                
                if (this.gameState.timeLeft <= 10) {
                    document.getElementById('timer').style.color = '#e74c3c';
                }
                
                if (this.gameState.timeLeft <= 0) {
                    this.endGame(false);
                    return;
                }
            }
            
            this.gameState.timerId = requestAnimationFrame(tick);
        };
        
        this.gameState.timerId = requestAnimationFrame(tick);
    }
    
    stopTimer() {
        if (this.gameState.timerId) {
            cancelAnimationFrame(this.gameState.timerId);
            this.gameState.timerId = null;
        }
        document.getElementById('timer').style.color = '#e74c3c';
    }
    
    updateUI() {
        document.getElementById('score').textContent = this.gameState.score;
        document.getElementById('health').textContent = this.gameState.health;
        document.getElementById('timer').textContent = this.gameState.timeLeft;
        
        const currentNode = this.gameState.map.nodes[this.gameState.currentNode];
        document.getElementById('current-location').textContent = currentNode.label;
        
        this.renderPathOptions();
    }
    
    renderPathOptions() {
        const container = document.getElementById('path-options');
        const map = this.gameState.map;
        const neighbors = map.edges[this.gameState.currentNode] || [];
        
        container.innerHTML = '';
        
        if (this.gameState.currentNode === 'safe') {
            container.innerHTML = '<p style="color: #27ae60; font-weight: bold;">🎉 你已到达安全点！</p>';
            return;
        }
        
        neighbors.forEach(neighborId => {
            const isObstacle = this.isPathBlocked(this.gameState.currentNode, neighborId);
            const isVisited = this.gameState.visited.has(neighborId);
            const neighborNode = map.nodes[neighborId];
            
            const btn = document.createElement('button');
            btn.className = `path-option${isObstacle ? ' blocked' : ''}`;
            btn.textContent = neighborNode.label;
            
            if (isObstacle) {
                btn.textContent += ' (🚧 有障碍)';
            } else if (isVisited) {
                btn.textContent += ' (已访问)';
            }
            
            btn.addEventListener('click', () => this.moveToNode(neighborId));
            container.appendChild(btn);
        });
    }
    
    isPathBlocked(from, to) {
        const obstacles = this.gameState.map.obstacles || [];
        return obstacles.some(obs => 
            (obs.from === from && obs.to === to) || 
            (obs.from === to && obs.to === from)
        );
    }
    
    moveToNode(nodeId) {
        if (!this.gameState.isPlaying) return;
        
        const now = performance.now();
        if (this.gameState.isMoving || (now - this.gameState.lastMoveTime < 300)) {
            return;
        }
        
        this.gameState.isMoving = true;
        this.gameState.lastMoveTime = now;
        
        if (this.isPathBlocked(this.gameState.currentNode, nodeId)) {
            this.handleWrongPath('前方有障碍物，需要绕行！');
            setTimeout(() => {
                this.gameState.isMoving = false;
            }, 300);
            return;
        }
        
        const isOnOptimalPath = this.isOnOptimalPath(nodeId);
        const isFirstVisit = !this.gameState.visited.has(nodeId);
        
        this.gameState.currentNode = nodeId;
        this.gameState.visited.add(nodeId);
        
        if (nodeId === 'safe') {
            if (isFirstVisit) {
                this.gameState.score += 100;
            }
            this.gameState.isMoving = false;
            this.endGame(true);
            return;
        }
        
        if (isOnOptimalPath && isFirstVisit) {
            this.gameState.score += 50;
            document.getElementById('game-tip').textContent = '✅ 正确路线！+50分';
        } else if (!isOnOptimalPath && isFirstVisit) {
            this.handleWrongPath('❌ 这条路不太对，-20分，-20生命值');
        }
        
        this.updateUI();
        this.renderMap();
        
        setTimeout(() => {
            this.gameState.isMoving = false;
        }, 300);
    }
    
    isOnOptimalPath(nodeId) {
        const optimalPath = this.gameState.map.optimalPath;
        const currentIndex = optimalPath.indexOf(this.gameState.currentNode);
        const targetIndex = optimalPath.indexOf(nodeId);
        
        if (targetIndex === -1 || currentIndex === -1) {
            return false;
        }
        
        return targetIndex > currentIndex;
    }
    
    handleWrongPath(message) {
        this.gameState.score = Math.max(0, this.gameState.score - 20);
        this.gameState.health -= 20;
        
        document.getElementById('game-tip').textContent = message;
        
        if (this.gameState.health <= 0) {
            this.gameState.health = 0;
            this.endGame(false);
        }
    }
    
    showQuestionModal() {
        if (!this.gameState.isPlaying) return;
        
        const availableQuestions = this.questions.filter((q, idx) => 
            !this.gameState.answeredQuestions.has(idx) &&
            (q.type === this.gameState.disasterType || q.type === 'general')
        );
        
        if (availableQuestions.length === 0) {
            document.getElementById('game-tip').textContent = '📚 你已经回答了所有相关问题！';
            return;
        }
        
        const randomIndex = Math.floor(Math.random() * availableQuestions.length);
        const questionData = availableQuestions[randomIndex];
        const originalIndex = this.questions.indexOf(questionData);
        
        this.currentQuestion = {
            data: questionData,
            index: originalIndex,
            timeLeft: 30
        };
        
        const categoryNames = {
            earthquake: '🌋 地震知识',
            fire: '🔥 火灾知识',
            flood: '🌊 洪水知识',
            typhoon: '🌀 台风知识',
            general: '📖 通用防灾知识'
        };
        
        document.getElementById('question-modal').style.display = 'flex';
        document.getElementById('question-category').textContent = categoryNames[questionData.type];
        document.getElementById('question-text').textContent = questionData.question;
        document.getElementById('question-time').textContent = this.currentQuestion.timeLeft;
        document.getElementById('question-explanation').style.display = 'none';
        document.getElementById('close-question-btn').style.display = 'none';
        document.getElementById('skip-question-btn').style.display = 'inline-block';
        
        const optionsContainer = document.getElementById('question-options');
        optionsContainer.innerHTML = '';
        
        questionData.options.forEach((option, idx) => {
            const btn = document.createElement('button');
            btn.className = 'question-option';
            btn.textContent = `${['A', 'B', 'C', 'D'][idx]}. ${option}`;
            btn.addEventListener('click', () => this.handleQuestionAnswer(idx, btn));
            optionsContainer.appendChild(btn);
        });
        
        this.startQuestionTimer();
    }
    
    startQuestionTimer() {
        if (this.questionTimer) {
            clearInterval(this.questionTimer);
        }
        
        this.questionTimer = setInterval(() => {
            if (!this.currentQuestion) {
                clearInterval(this.questionTimer);
                return;
            }
            
            this.currentQuestion.timeLeft--;
            document.getElementById('question-time').textContent = this.currentQuestion.timeLeft;
            
            if (this.currentQuestion.timeLeft <= 0) {
                this.handleQuestionTimeout();
            }
        }, 1000);
    }
    
    stopQuestionTimer() {
        if (this.questionTimer) {
            clearInterval(this.questionTimer);
            this.questionTimer = null;
        }
    }
    
    handleQuestionAnswer(selectedIndex, btn) {
        if (!this.currentQuestion) return;
        
        this.stopQuestionTimer();
        
        const questionData = this.currentQuestion.data;
        const isCorrect = selectedIndex === questionData.answer;
        
        const options = document.querySelectorAll('.question-option');
        options.forEach((opt, idx) => {
            opt.disabled = true;
            if (idx === questionData.answer) {
                opt.classList.add('correct');
            } else if (idx === selectedIndex && !isCorrect) {
                opt.classList.add('wrong');
            }
        });
        
        const explanationEl = document.getElementById('question-explanation');
        explanationEl.textContent = `💡 ${questionData.explanation}`;
        explanationEl.style.display = 'block';
        
        document.getElementById('close-question-btn').style.display = 'inline-block';
        document.getElementById('skip-question-btn').style.display = 'none';
        
        this.gameState.answeredQuestions.add(this.currentQuestion.index);
        
        if (isCorrect) {
            document.getElementById('game-tip').textContent = '✅ 回答正确！获得道具奖励！';
            this.giveRandomItem();
            this.gameState.score += 20;
        } else {
            document.getElementById('game-tip').textContent = '❌ 回答错误，继续加油！';
        }
        
        this.updateUI();
    }
    
    handleQuestionTimeout() {
        if (!this.currentQuestion) return;
        
        this.stopQuestionTimer();
        
        const questionData = this.currentQuestion.data;
        
        const options = document.querySelectorAll('.question-option');
        options.forEach((opt, idx) => {
            opt.disabled = true;
            if (idx === questionData.answer) {
                opt.classList.add('correct');
            }
        });
        
        const explanationEl = document.getElementById('question-explanation');
        explanationEl.textContent = `⏰ 时间到！${questionData.explanation}`;
        explanationEl.style.display = 'block';
        
        document.getElementById('close-question-btn').style.display = 'inline-block';
        document.getElementById('skip-question-btn').style.display = 'none';
        
        this.gameState.answeredQuestions.add(this.currentQuestion.index);
        document.getElementById('game-tip').textContent = '⏰ 答题超时，下次加油！';
    }
    
    closeQuestionModal() {
        this.stopQuestionTimer();
        this.currentQuestion = null;
        document.getElementById('question-modal').style.display = 'none';
    }
    
    giveRandomItem() {
        const itemKeys = Object.keys(this.items);
        const randomKey = itemKeys[Math.floor(Math.random() * itemKeys.length)];
        const item = this.items[randomKey];
        
        const existingItem = this.gameState.items.find(i => i.id === randomKey);
        if (existingItem) {
            existingItem.count++;
        } else {
            this.gameState.items.push({
                id: randomKey,
                ...item,
                count: 1
            });
        }
        
        this.renderItems();
        document.getElementById('game-tip').textContent = `🎁 获得道具：${item.icon} ${item.name}！`;
    }
    
    renderItems() {
        const container = document.getElementById('items-list');
        container.innerHTML = '';
        
        for (let i = 0; i < 8; i++) {
            const item = this.gameState.items[i];
            const slot = document.createElement('div');
            slot.className = `item-slot${item ? '' : ' empty'}`;
            
            if (item) {
                slot.textContent = item.icon;
                slot.title = `${item.name} x${item.count}`;
                slot.style.cursor = 'pointer';
                slot.addEventListener('click', () => this.useItem(i));
                
                if (item.count > 1) {
                    const countEl = document.createElement('span');
                    countEl.className = 'item-count';
                    countEl.textContent = item.count;
                    slot.appendChild(countEl);
                }
            } else {
                slot.textContent = '';
            }
            
            container.appendChild(slot);
        }
    }
    
    useItem(index) {
        const item = this.gameState.items[index];
        if (!item || item.count <= 0) return;
        
        if (!this.gameState.isPlaying) {
            document.getElementById('game-tip').textContent = '游戏已结束，无法使用道具！';
            return;
        }
        
        switch (item.effect) {
            case 'heal':
                this.gameState.health = Math.min(100, this.gameState.health + item.value);
                document.getElementById('game-tip').textContent = `💊 使用${item.name}，恢复${item.value}生命值！`;
                break;
                
            case 'time':
                this.gameState.timeLeft += item.value;
                document.getElementById('game-tip').textContent = `⏰ 使用${item.name}，增加${item.value}秒时间！`;
                break;
                
            case 'speed':
                document.getElementById('game-tip').textContent = `👟 使用${item.name}，移动速度提升！`;
                this.gameState.lastMoveTime = 0;
                break;
                
            case 'shield':
                document.getElementById('game-tip').textContent = `🛡️ 使用${item.name}，下一次错误不会扣分！`;
                break;
        }
        
        item.count--;
        if (item.count <= 0) {
            this.gameState.items.splice(index, 1);
        }
        
        this.updateUI();
        this.renderItems();
    }
    
    async endGame(won) {
        this.gameState.isPlaying = false;
        this.stopTimer();
        
        const timeUsed = Math.floor((Date.now() - this.gameState.startTime) / 1000);
        
        if (won) {
            const timeBonus = Math.max(0, this.gameState.timeLeft * 2);
            this.gameState.score += timeBonus;
            this.gameState.score += this.gameState.health;
        }
        
        try {
            await fetch('/api/scores', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    playerName: this.gameState.playerName,
                    score: this.gameState.score,
                    disasterType: this.gameState.disasterType,
                    timeUsed,
                    won
                })
            });
        } catch (error) {
            console.error('保存成绩失败:', error);
        }
        
        document.getElementById('final-score').textContent = this.gameState.score;
        document.getElementById('final-health').textContent = this.gameState.health;
        document.getElementById('final-time').textContent = timeUsed;
        document.getElementById('final-won').textContent = won ? '✅ 成功逃生' : '❌ 未能逃生';
        
        const resultTitle = document.getElementById('result-title');
        resultTitle.textContent = won ? '🎉 恭喜成功逃生！' : '💀 游戏结束';
        resultTitle.className = won ? 'win' : 'lose';
        
        this.showScreen('end');
        this.loadLeaderboard();
    }
    
    renderMap() {
        const ctx = this.ctx;
        const map = this.gameState.map;
        const colors = this.colors[this.gameState.disasterType];
        
        ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        ctx.strokeStyle = colors.road;
        ctx.lineWidth = 40;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        
        for (const [fromId, neighbors] of Object.entries(map.edges)) {
            const from = map.nodes[fromId];
            for (const toId of neighbors) {
                const to = map.nodes[toId];
                ctx.beginPath();
                ctx.moveTo(from.x, from.y);
                ctx.lineTo(to.x, to.y);
                ctx.stroke();
            }
        }
        
        const obstacles = map.obstacles || [];
        ctx.strokeStyle = colors.obstacle;
        ctx.lineWidth = 50;
        ctx.setLineDash([15, 10]);
        
        for (const obs of obstacles) {
            const from = map.nodes[obs.from];
            const to = map.nodes[obs.to];
            ctx.beginPath();
            ctx.moveTo(from.x, from.y);
            ctx.lineTo(to.x, to.y);
            ctx.stroke();
        }
        
        ctx.setLineDash([]);
        
        const optimalPath = map.optimalPath;
        ctx.strokeStyle = colors.path;
        ctx.lineWidth = 3;
        ctx.setLineDash([8, 4]);
        ctx.globalAlpha = 0.5;
        
        for (let i = 0; i < optimalPath.length - 1; i++) {
            const from = map.nodes[optimalPath[i]];
            const to = map.nodes[optimalPath[i + 1]];
            ctx.beginPath();
            ctx.moveTo(from.x, from.y);
            ctx.lineTo(to.x, to.y);
            ctx.stroke();
        }
        
        ctx.setLineDash([]);
        ctx.globalAlpha = 1;
        
        for (const [nodeId, node] of Object.entries(map.nodes)) {
            let fillColor = colors.road;
            let radius = 20;
            
            if (node.type === 'start') {
                fillColor = colors.start;
                radius = 25;
            } else if (node.type === 'safe') {
                fillColor = colors.safe;
                radius = 30;
            }
            
            if (this.gameState.visited.has(nodeId) && node.type === 'road') {
                fillColor = '#3498db';
            }
            
            ctx.beginPath();
            ctx.arc(node.x, node.y, radius, 0, Math.PI * 2);
            ctx.fillStyle = fillColor;
            ctx.fill();
            ctx.strokeStyle = '#fff';
            ctx.lineWidth = 3;
            ctx.stroke();
            
            ctx.fillStyle = '#333';
            ctx.font = 'bold 12px Microsoft YaHei';
            ctx.textAlign = 'center';
            
            let labelY = node.y + radius + 20;
            ctx.fillText(node.label, node.x, labelY);
        }
        
        const playerNode = map.nodes[this.gameState.currentNode];
        ctx.beginPath();
        ctx.arc(playerNode.x, playerNode.y, 15, 0, Math.PI * 2);
        ctx.fillStyle = colors.player;
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 3;
        ctx.stroke();
        
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 14px Microsoft YaHei';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('👤', playerNode.x, playerNode.y);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new DisasterEscapeGame();
});
