// 设置页面模块
document.addEventListener('DOMContentLoaded', function() {
    initializeSettingsPage();
});

function initializeSettingsPage() {
    // 元素引用
    const btnBack = document.querySelector('.btn-back');
    const btnProfile = document.getElementById('btn-profile');
    const btnPassword = document.getElementById('btn-password');
    const btnAuthorization = document.getElementById('btn-authorization');
    const btnCheckUpdate = document.getElementById('btn-check-update');
    const btnClearCache = document.getElementById('btn-clear-cache');
    const btnAbout = document.getElementById('btn-about');
    const btnHelpFeedback = document.getElementById('btn-help-feedback');
    const btnPrivacy = document.getElementById('btn-privacy');
    const btnLogout = document.getElementById('btn-logout');
    const updateStatus = document.getElementById('update-status');
    const cacheSize = document.getElementById('cache-size');

    // 初始化缓存大小显示
    updateCacheSizeDisplay();

    // 返回按钮
    btnBack.addEventListener('click', function() {
        window.history.back();
    });

    // 个人资料
    btnProfile.addEventListener('click', function(e) {
        e.preventDefault();
        showToast('个人资料页面开发中...');
    });

    // 密码设置
    btnPassword.addEventListener('click', function(e) {
        e.preventDefault();
        showToast('密码设置页面开发中...');
    });

    // 授权管理
    btnAuthorization.addEventListener('click', function(e) {
        e.preventDefault();
        showToast('授权管理页面开发中...');
    });

    // 检查更新
    btnCheckUpdate.addEventListener('click', function(e) {
        e.preventDefault();
        checkForUpdates();
    });

    // 清除缓存
    btnClearCache.addEventListener('click', function(e) {
        e.preventDefault();
        if (confirm('确定要清除所有缓存数据吗？此操作不可恢复。')) {
            localStorage.clear();
            AppState.collections = [];
            AppState.tracks = [];
            AppState.userProfile = {
                name: '户外爱好者',
                avatar: 'default'
            };

            // 更新缓存大小显示
            updateCacheSizeDisplay();
            showToast('缓存已清除');
        }
    });

    // 关于我们
    btnAbout.addEventListener('click', function(e) {
        e.preventDefault();
        showToast('关于我们页面开发中...');
    });

    // 帮助与反馈
    btnHelpFeedback.addEventListener('click', function(e) {
        e.preventDefault();
        showToast('帮助与反馈页面开发中...');
    });

    // 隐私政策
    btnPrivacy.addEventListener('click', function(e) {
        e.preventDefault();
        showToast('隐私政策页面开发中...');
    });

    // 退出登录
    btnLogout.addEventListener('click', function(e) {
        e.preventDefault();
        if (confirm('确定要退出登录吗？')) {
            showToast('已退出登录');
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 1000);
        }
    });

    // 检查更新函数
    function checkForUpdates() {
        if (updateStatus) {
            updateStatus.textContent = '检查更新中...';
            updateStatus.style.color = '#ff9800';
        }

        // 模拟网络请求延迟
        setTimeout(() => {
            const isUpdateAvailable = Math.random() > 0.8; // 20%几率有更新

            if (isUpdateAvailable) {
                if (updateStatus) {
                    updateStatus.textContent = '有新版本可用';
                    updateStatus.style.color = '#ff5722';
                }
                showToast('发现新版本 v1.1.0，请前往应用商店更新');
            } else {
                if (updateStatus) {
                    updateStatus.textContent = '已是最新版本';
                    updateStatus.style.color = '#2e7d32';
                }
                showToast('当前已是最新版本');
            }
        }, 1500);
    }

    // 更新缓存大小显示
    function updateCacheSizeDisplay() {
        if (!cacheSize) return;

        // 模拟计算缓存大小
        let totalSize = 0;

        // 计算localStorage大小
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            const value = localStorage.getItem(key);
            totalSize += (key.length + value.length) * 2; // 近似字节数
        }

        // 添加模拟数据大小
        totalSize += AppState.collections.length * 5000; // 每个收藏约5KB
        totalSize += AppState.tracks.length * 15000; // 每个轨迹约15KB

        // 转换为MB
        const sizeInMB = (totalSize / (1024 * 1024)).toFixed(1);
        cacheSize.textContent = `${sizeInMB} MB`;
    }
}