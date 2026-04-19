// 全局状态
const AppState = {
    currentPage: 'home',
    isTracking: false,
    trackData: null,
    userProfile: {
        name: '户外爱好者',
        avatar: 'default'
    },
    collections: [],
    tracks: []
};

// DOM 加载完成后初始化
document.addEventListener('DOMContentLoaded', function() {
    initializeHomePage();
    initializeModals();
    initializeNavigation();

    // 模拟加载用户数据
    loadUserData();
});

// 初始化首页交互
function initializeHomePage() {
    const btnIdentification = document.getElementById('btn-identification');
    const btnTrack = document.getElementById('btn-track');
    const btnOfflineMap = document.getElementById('btn-offline-map');

    if (btnIdentification) {
        btnIdentification.addEventListener('click', function() {
            window.location.href = 'identification.html';
        });
    }

    if (btnTrack) {
        btnTrack.addEventListener('click', function() {
            window.location.href = 'track.html';
        });
    }

    if (btnOfflineMap) {
        btnOfflineMap.addEventListener('click', function(e) {
            e.preventDefault();
            showToast('离线地图下载功能开发中...');
        });
    }
}

// 初始化模态框
function initializeModals() {
    const btnHelp = document.getElementById('btn-help');
    const helpModal = document.getElementById('help-modal');
    const closeHelpModal = document.getElementById('close-help-modal');

    if (btnHelp && helpModal) {
        btnHelp.addEventListener('click', function() {
            helpModal.style.display = 'flex';
        });
    }

    if (closeHelpModal && helpModal) {
        closeHelpModal.addEventListener('click', function() {
            helpModal.style.display = 'none';
        });
    }

    // 点击模态框外部关闭
    window.addEventListener('click', function(event) {
        if (event.target === helpModal) {
            helpModal.style.display = 'none';
        }
    });
}

// 初始化导航
function initializeNavigation() {
    // 处理页面返回按钮（如果存在）
    const backButtons = document.querySelectorAll('.btn-back');
    backButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            window.history.back();
        });
    });
}

// 加载用户数据（模拟）
function loadUserData() {
    // 模拟从本地存储加载
    const savedCollections = localStorage.getItem('outdoor_collections');
    const savedTracks = localStorage.getItem('outdoor_tracks');
    const savedProfile = localStorage.getItem('outdoor_profile');

    if (savedCollections) {
        try {
            AppState.collections = JSON.parse(savedCollections);
        } catch(e) {
            AppState.collections = [];
        }
    }

    if (savedTracks) {
        try {
            AppState.tracks = JSON.parse(savedTracks);
        } catch(e) {
            AppState.tracks = [];
        }
    }

    if (savedProfile) {
        try {
            AppState.userProfile = JSON.parse(savedProfile);
        } catch(e) {
            // 保持默认
        }
    }

    // 如果没有数据，添加一些示例数据
    if (AppState.collections.length === 0) {
        AppState.collections = [
            {
                id: 1,
                type: 'plant',
                name: '银杏',
                scientificName: 'Ginkgo biloba',
                description: '银杏科银杏属植物，落叶乔木，叶子扇形，秋季变黄，被称为"活化石"。',
                imageUrl: 'https://via.placeholder.com/150x150/4CAF50/FFFFFF?text=银杏',
                date: '2023-10-15'
            },
            {
                id: 2,
                type: 'mountain',
                name: '黄山',
                altitude: '1864.8米',
                description: '位于安徽省南部，以奇松、怪石、云海、温泉四绝著称，世界文化与自然双重遗产。',
                imageUrl: 'https://via.placeholder.com/150x150/2196F3/FFFFFF?text=黄山',
                date: '2023-11-20'
            }
        ];
        saveCollections();
    }

    if (AppState.tracks.length === 0) {
        AppState.tracks = [
            {
                id: 1,
                name: '西湖环湖徒步',
                date: '2023-10-10',
                distance: '8.5',
                duration: '2小时15分',
                elevationGain: '120',
                maxAltitude: '45',
                avgPace: '15:52',
                imageUrl: 'https://via.placeholder.com/300x150/4CAF50/FFFFFF?text=西湖轨迹'
            },
            {
                id: 2,
                name: '紫金山徒步',
                date: '2023-10-25',
                distance: '12.3',
                duration: '3小时40分',
                elevationGain: '450',
                maxAltitude: '448.9',
                avgPace: '17:56',
                imageUrl: 'https://via.placeholder.com/300x150/2196F3/FFFFFF?text=紫金山轨迹'
            }
        ];
        saveTracks();
    }
}

// 保存收藏数据到本地存储
function saveCollections() {
    localStorage.setItem('outdoor_collections', JSON.stringify(AppState.collections));
}

// 保存轨迹数据到本地存储
function saveTracks() {
    localStorage.setItem('outdoor_tracks', JSON.stringify(AppState.tracks));
}

// 保存用户资料到本地存储
function saveProfile() {
    localStorage.setItem('outdoor_profile', JSON.stringify(AppState.userProfile));
}

// 显示Toast消息
function showToast(message, duration = 3000) {
    // 移除已有的toast
    const existingToast = document.querySelector('.toast');
    if (existingToast) {
        existingToast.remove();
    }

    // 创建toast元素
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    toast.style.cssText = `
        position: fixed;
        top: 20px;
        left: 50%;
        transform: translateX(-50%);
        background-color: #323232;
        color: white;
        padding: 12px 24px;
        border-radius: 4px;
        z-index: 10000;
        font-size: 14px;
        opacity: 0;
        transition: opacity 0.3s;
    `;

    document.body.appendChild(toast);

    // 显示toast
    setTimeout(() => {
        toast.style.opacity = '1';
    }, 10);

    // 隐藏并移除toast
    setTimeout(() => {
        toast.style.opacity = '0';
        setTimeout(() => {
            if (toast.parentNode) {
                toast.remove();
            }
        }, 300);
    }, duration);
}

// 获取当前位置（优先使用高德地图定位，失败或未加载时使用模拟）
function getCurrentLocation() {
    return new Promise((resolve, reject) => {
        // 如果高德地图API已加载，使用真实定位
        if (typeof AMap !== 'undefined' && AMap.plugin) {
            AMap.plugin('AMap.Geolocation', function() {
                const geolocation = new AMap.Geolocation({
                    enableHighAccuracy: true,
                    timeout: 10000,
                    showButton: false
                });
                geolocation.getCurrentPosition(function(status, result) {
                    if (status === 'complete') {
                        resolve({
                            latitude: result.position.lat,
                            longitude: result.position.lng,
                            altitude: result.altitude || 0,
                            accuracy: result.accuracy
                        });
                    } else {
                        // 定位失败，回退到模拟定位
                        fallbackToSimulation(resolve);
                    }
                });
            });
        } else {
            // 高德地图API未加载，使用模拟定位
            fallbackToSimulation(resolve);
        }
    });

    function fallbackToSimulation(resolve) {
        // 模拟GPS获取
        setTimeout(() => {
            resolve({
                latitude: 30.2741 + (Math.random() - 0.5) * 0.01,
                longitude: 120.1551 + (Math.random() - 0.5) * 0.01,
                altitude: 50 + Math.random() * 100,
                accuracy: 10 + Math.random() * 20
            });
        }, 500);
    }
}

// 模拟识别植物/山峰
function simulateIdentification(imageFile, type = 'plant') {
    return new Promise((resolve) => {
        setTimeout(() => {
            if (type === 'plant') {
                const plants = [
                    {
                        name: '银杏',
                        scientificName: 'Ginkgo biloba',
                        family: '银杏科',
                        description: '银杏是银杏科、银杏属植物，乔木，高达40米，胸径可达4米。叶扇形，有长柄，淡绿色，秋季变黄。',
                        isToxic: false,
                        habitat: '喜光，耐寒，适应性强',
                        imageUrl: 'https://via.placeholder.com/300x200/4CAF50/FFFFFF?text=银杏'
                    },
                    {
                        name: '樱花',
                        scientificName: 'Prunus serrulata',
                        family: '蔷薇科',
                        description: '樱花是蔷薇科樱属几种植物的统称，花每枝3到5朵，成伞状花序，花瓣先端缺刻，花色多为白色、粉红色。',
                        isToxic: false,
                        habitat: '喜阳光，温暖湿润气候',
                        imageUrl: 'https://via.placeholder.com/300x200/E91E63/FFFFFF?text=樱花'
                    },
                    {
                        name: '枫树',
                        scientificName: 'Acer',
                        family: '槭树科',
                        description: '枫树是槭树科槭属树种的泛称，其中一些种类俗称为枫树。秋季叶片变红，极具观赏价值。',
                        isToxic: false,
                        habitat: '温带和热带地区',
                        imageUrl: 'https://via.placeholder.com/300x200/FF9800/FFFFFF?text=枫树'
                    }
                ];
                resolve(plants[Math.floor(Math.random() * plants.length)]);
            } else {
                const mountains = [
                    {
                        name: '黄山',
                        altitude: '1864.8米',
                        location: '安徽省黄山市',
                        description: '黄山，古称黟山，位于安徽省黄山市境内，有"天下第一奇山"之称。以奇松、怪石、云海、温泉四绝著称。',
                        difficulty: '中等',
                        imageUrl: 'https://via.placeholder.com/300x200/2196F3/FFFFFF?text=黄山'
                    },
                    {
                        name: '泰山',
                        altitude: '1545米',
                        location: '山东省泰安市',
                        description: '泰山，又名岱山、岱宗、岱岳、东岳、泰岳，为五岳之一，有"五岳之首"、"天下第一山"之称。',
                        difficulty: '中等',
                        imageUrl: 'https://via.placeholder.com/300x200/795548/FFFFFF?text=泰山'
                    },
                    {
                        name: '华山',
                        altitude: '2154.9米',
                        location: '陕西省华阴市',
                        description: '华山，古称"西岳"，雅称"太华山"，为五岳之一，以险峻著称，有"奇险天下第一山"之说。',
                        difficulty: '高',
                        imageUrl: 'https://via.placeholder.com/300x200/607D8B/FFFFFF?text=华山'
                    }
                ];
                resolve(mountains[Math.floor(Math.random() * mountains.length)]);
            }
        }, 2000); // 模拟2秒识别时间
    });
}

// 百度AI配置
const BAIDU_AI_CONFIG = {
    apiKey: 'wGa4o8x8sXZcI7GInK55hM0g',
    secretKey: 'o72BcKrPQ7r2w28nazU7X8U2SjnLMQhJ',
    tokenStorageKey: 'baidu_ai_access_token',
    tokenExpiryKey: 'baidu_ai_token_expiry'
};

// 获取百度AI Access Token
async function getBaiduAccessToken() {
    // 检查本地是否有未过期的token
    const storedToken = localStorage.getItem(BAIDU_AI_CONFIG.tokenStorageKey);
    const storedExpiry = localStorage.getItem(BAIDU_AI_CONFIG.tokenExpiryKey);

    if (storedToken && storedExpiry && Date.now() < parseInt(storedExpiry)) {
        return storedToken;
    }

    // 获取新的token
    try {
        const response = await fetch(
            `https://aip.baidubce.com/oauth/2.0/token?grant_type=client_credentials&client_id=${BAIDU_AI_CONFIG.apiKey}&client_secret=${BAIDU_AI_CONFIG.secretKey}`,
            { method: 'POST' }
        );

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();

        if (data.error) {
            throw new Error(`百度API错误: ${data.error_description}`);
        }

        if (!data.access_token) {
            throw new Error('未收到Access Token');
        }

        // 缓存token（有效期减去1小时作为缓冲）
        const expiryTime = Date.now() + (data.expires_in * 1000) - (60 * 60 * 1000);
        localStorage.setItem(BAIDU_AI_CONFIG.tokenStorageKey, data.access_token);
        localStorage.setItem(BAIDU_AI_CONFIG.tokenExpiryKey, expiryTime.toString());

        console.log('百度AI Access Token获取成功');
        return data.access_token;
    } catch (error) {
        console.error('获取百度AI Access Token失败:', error);
        throw error;
    }
}

// 百度AI识别函数
async function baiduIdentification(imageData, type = 'plant') {
    try {
        // 获取Access Token
        const accessToken = await getBaiduAccessToken();

        // 准备请求数据
        const base64Data = imageData.replace(/^data:image\/\w+;base64,/, '');
        let apiUrl = '';
        let requestData = {};

        if (type === 'plant') {
            // 植物识别API
            apiUrl = 'https://aip.baidubce.com/rest/2.0/image-classify/v1/plant';
            requestData = {
                image: base64Data,
                baike_num: 3 // 返回百科信息数量
            };
        } else {
            // 通用物体识别API（用于山峰识别）
            apiUrl = 'https://aip.baidubce.com/rest/2.0/image-classify/v2/advanced_general';
            requestData = {
                image: base64Data,
                baike_num: 3
            };
        }

        // 调用百度AI API
        const response = await fetch(`${apiUrl}?access_token=${accessToken}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded'
            },
            body: new URLSearchParams(requestData)
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();

        if (data.error_code) {
            // API返回错误
            if (data.error_code === 216202) {
                // 图片尺寸错误，可能是图片太小或太大
                console.warn('图片尺寸错误，回退到模拟识别');
                return simulateIdentification(null, type);
            } else if (data.error_code === 110 || data.error_code === 111) {
                // Access Token无效或过期，清除缓存并重试
                console.warn('Access Token无效，清除缓存并重试');
                localStorage.removeItem(BAIDU_AI_CONFIG.tokenStorageKey);
                localStorage.removeItem(BAIDU_AI_CONFIG.tokenExpiryKey);
                // 重新获取token并重试（这里简单回退到模拟识别）
                return simulateIdentification(null, type);
            } else {
                // 其他API错误
                throw new Error(`百度API错误: ${data.error_msg} (错误码: ${data.error_code})`);
            }
        }

        // 解析API响应
        return parseBaiduResponse(data, type);

    } catch (error) {
        console.error('百度AI识别失败:', error);
        // 回退到模拟识别
        return simulateIdentification(null, type);
    }
}

// 解析百度API响应
function parseBaiduResponse(data, type) {
    if (type === 'plant') {
        // 解析植物识别响应
        const plant = data.result && data.result.length > 0 ? data.result[0] : null;

        if (!plant) {
            return {
                name: '未知植物',
                scientificName: '',
                family: '',
                description: '未能识别该植物，请尝试拍摄更清晰的图片。',
                isToxic: false,
                habitat: '未知环境',
                imageUrl: 'https://via.placeholder.com/300x200/4CAF50/FFFFFF?text=未知植物'
            };
        }

        return {
            name: plant.name || '未知植物',
            scientificName: plant.baike_info ? (plant.baike_info.description || '').split('。')[0] : '',
            family: plant.baike_info ? (plant.baike_info.description || '').split('科')[0] + '科' : '',
            description: plant.baike_info ? plant.baike_info.description || '暂无详细描述' : `识别为${plant.name}，置信度${(plant.score * 100).toFixed(1)}%`,
            isToxic: false, // 百度API不返回毒性信息
            habitat: plant.baike_info ? (plant.baike_info.description || '').includes('生长') ? '多种环境' : '未知环境' : '未知环境',
            imageUrl: plant.baike_info && plant.baike_info.image_url ? plant.baike_info.image_url : 'https://via.placeholder.com/300x200/4CAF50/FFFFFF?text=' + encodeURIComponent(plant.name || '植物')
        };
    } else {
        // 解析通用物体识别响应
        const object = data.result && data.result.length > 0 ? data.result[0] : null;

        if (!object) {
            return {
                name: '未知物体',
                altitude: '未知海拔',
                location: '未知位置',
                description: '未能识别，请尝试拍摄更清晰的图片。',
                difficulty: '未知',
                imageUrl: 'https://via.placeholder.com/300x200/795548/FFFFFF?text=未知山峰'
            };
        }

        // 判断是否是山峰
        const isMountain = object.keyword && (
            object.keyword.includes('山') ||
            object.keyword.includes('峰') ||
            object.keyword.includes('mountain') ||
            object.keyword.includes('hill') ||
            object.keyword.includes('peak')
        );

        if (isMountain) {
            return {
                name: object.keyword || '未知山峰',
                altitude: '未知海拔',
                location: '未知位置',
                description: object.baike_info ? object.baike_info.description || `识别为${object.keyword}，置信度${(object.score * 100).toFixed(1)}%` : `识别为${object.keyword}，置信度${(object.score * 100).toFixed(1)}%`,
                difficulty: '未知',
                imageUrl: object.baike_info && object.baike_info.image_url ? object.baike_info.image_url : 'https://via.placeholder.com/300x200/795548/FFFFFF?text=' + encodeURIComponent(object.keyword || '山峰')
            };
        } else {
            // 如果不是山峰，返回通用结果
            return {
                name: object.keyword || '未知物体',
                altitude: '不适用',
                location: '不适用',
                description: object.baike_info ? object.baike_info.description || `识别为${object.keyword}，置信度${(object.score * 100).toFixed(1)}%` : `识别为${object.keyword}，置信度${(object.score * 100).toFixed(1)}%`,
                difficulty: '不适用',
                imageUrl: object.baike_info && object.baike_info.image_url ? object.baike_info.image_url : 'https://via.placeholder.com/300x200/607D8B/FFFFFF?text=' + encodeURIComponent(object.keyword || '物体')
            };
        }
    }
}

// 导出全局函数供其他页面使用
window.AppState = AppState;
window.showToast = showToast;
window.getCurrentLocation = getCurrentLocation;
window.simulateIdentification = simulateIdentification;
window.saveCollections = saveCollections;
window.saveTracks = saveTracks;
window.saveProfile = saveProfile;
window.baiduIdentification = baiduIdentification;