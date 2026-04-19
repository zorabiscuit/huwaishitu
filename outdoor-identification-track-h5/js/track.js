// 轨迹记录模块
document.addEventListener('DOMContentLoaded', function() {
    initializeTrackPage();
});

function initializeTrackPage() {
    // 元素引用
    const btnStartPause = document.getElementById('btn-start-pause');
    const btnEnd = document.getElementById('btn-end');
    const btnCheckin = document.getElementById('btn-checkin');
    const btnZoomIn = document.getElementById('btn-zoom-in');
    const btnZoomOut = document.getElementById('btn-zoom-out');
    const btnLocate = document.getElementById('btn-locate');
    const btnMapType = document.getElementById('btn-map-type');
    const trackDetail = document.getElementById('track-detail');
    const btnCloseDetail = document.getElementById('btn-close-detail');
    const btnDiscard = document.getElementById('btn-discard');
    const btnSaveTrack = document.getElementById('btn-save-track');
    const statusIcon = document.getElementById('status-icon');
    const statusText = document.getElementById('status-text');
    const gpsPrompt = document.getElementById('gps-prompt');
    const dataPanel = document.getElementById('data-panel');

    // 轨迹状态
    let isTracking = false;
    let trackInterval = null;
    let trackStartTime = null;
    let trackPoints = [];
    let map = null;
    let trackPolyline = null;
    let currentMarker = null;

    // 轨迹数据
    let trackData = {
        distance: 0, // 公里
        duration: 0, // 秒
        altitude: 0, // 米
        prevAltitude: 0, // 前一次海拔
        elevationGain: 0, // 米
        maxAltitude: 0 // 米
    };

    // 初始化地图
    function initMap() {
        // 使用高德地图
        map = new AMap.Map('map', {
            zoom: 14,
            center: [120.1551, 30.2741], // [经度, 纬度]
            mapStyle: 'amap://styles/normal'
        });

        // 添加缩放控件
        map.addControl(new AMap.ToolBar({
            position: 'RB'
        }));

        // 初始化轨迹线
        trackPolyline = new AMap.Polyline({
            path: [],
            strokeColor: '#2e7d32',
            strokeWeight: 4,
            strokeOpacity: 0.8,
            lineJoin: 'round'
        });
        map.add(trackPolyline);

        // 初始化当前位置标记
        currentMarker = null;
    }

    // 更新当前位置
    function updateCurrentLocation() {
        return new Promise((resolve, reject) => {
            AMap.plugin('AMap.Geolocation', function() {
                const geolocation = new AMap.Geolocation({
                    enableHighAccuracy: true,
                    timeout: 10000,
                    showButton: false
                });

                geolocation.getCurrentPosition(function(status, result) {
                    if (status === 'complete') {
                        const location = {
                            latitude: result.position.lat,
                            longitude: result.position.lng,
                            altitude: result.altitude || 0,
                            accuracy: result.accuracy
                        };

                        // 高德地图使用 [经度, 纬度] 顺序
                        const lnglat = [location.longitude, location.latitude];

                        // 更新轨迹点
                        trackPoints.push(lnglat);
                        trackPolyline.setPath(trackPoints);

                        // 更新标记
                        if (currentMarker) {
                            map.remove(currentMarker);
                        }

                        currentMarker = new AMap.Marker({
                            position: lnglat,
                            offset: new AMap.Pixel(-15, -15),
                            content: '<div class="current-location-marker"><div class="location-pulse"></div><div class="location-center"></div></div>'
                        });
                        map.add(currentMarker);

                        // 更新数据
                        trackData.altitude = Math.round(location.altitude);
                        if (trackData.altitude > trackData.maxAltitude) {
                            trackData.maxAltitude = trackData.altitude;
                        }

                        // 更新海拔爬升（简化计算）
                        if (trackPoints.length > 1) {
                            const prevAlt = trackData.prevAltitude;
                            if (trackData.altitude > prevAlt) {
                                trackData.elevationGain += Math.round(trackData.altitude - prevAlt);
                            }
                        }
                        // 更新前一次海拔
                        trackData.prevAltitude = trackData.altitude;

                        // 更新距离（简化计算）
                        if (trackPoints.length > 1) {
                            const prevPoint = trackPoints[trackPoints.length - 2];
                            // 注意：trackPoints存储的是[lng, lat]，计算距离需要[lat, lng]
                            const distance = calculateDistance(prevPoint[1], prevPoint[0], location.latitude, location.longitude);
                            trackData.distance += distance;
                        }

                        // 更新UI
                        updateDataDisplay();

                        // 移动地图视图到当前位置
                        if (isTracking) {
                            map.setCenter(lnglat);
                        }

                        resolve(location);
                    } else {
                        console.error('定位失败:', result);
                        showToast('获取位置失败，请检查GPS设置');
                        reject(result);
                    }
                });
            });
        });
    }

    // 计算两点间距离（简化版，使用Haversine公式）
    function calculateDistance(lat1, lon1, lat2, lon2) {
        const R = 6371; // 地球半径，公里
        const dLat = (lat2 - lat1) * Math.PI / 180;
        const dLon = (lon2 - lon1) * Math.PI / 180;
        const a =
            Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLon/2) * Math.sin(dLon/2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
        return R * c; // 返回公里
    }

    // 更新数据显示
    function updateDataDisplay() {
        document.getElementById('distance').textContent = trackData.distance.toFixed(2);
        document.getElementById('duration').textContent = formatDuration(trackData.duration);
        document.getElementById('altitude').textContent = trackData.altitude;
        document.getElementById('elevation-gain').textContent = trackData.elevationGain;
    }

    // 格式化持续时间
    function formatDuration(seconds) {
        const hrs = Math.floor(seconds / 3600);
        const mins = Math.floor((seconds % 3600) / 60);
        const secs = Math.floor(seconds % 60);

        if (hrs > 0) {
            return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
        } else {
            return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
        }
    }

    // 开始/暂停轨迹记录
    btnStartPause.addEventListener('click', function() {
        if (!isTracking) {
            startTracking();
        } else {
            pauseTracking();
        }
    });

    // 开始记录
    function startTracking() {
        isTracking = true;
        trackStartTime = Date.now();

        // 更新按钮状态
        document.getElementById('start-pause-icon').className = 'fas fa-pause';
        btnStartPause.style.backgroundColor = '#ff9800';

        // 更新状态指示器
        statusIcon.classList.add('active');
        statusText.textContent = '记录中';
        statusIcon.style.color = '#4caf50';

        // 隐藏GPS提示
        gpsPrompt.style.display = 'none';
        dataPanel.style.display = 'grid';

        // 开始定时更新位置
        trackInterval = setInterval(() => {
            if (isTracking) {
                trackData.duration = Math.floor((Date.now() - trackStartTime) / 1000);
                updateCurrentLocation().catch(error => console.error('定位失败:', error));
                updateDataDisplay();
            }
        }, 3000); // 每3秒更新一次位置（模拟）

        showToast('轨迹记录已开始');
    }

    // 暂停记录
    function pauseTracking() {
        isTracking = false;
        clearInterval(trackInterval);

        // 更新按钮状态
        document.getElementById('start-pause-icon').className = 'fas fa-play';
        btnStartPause.style.backgroundColor = '#2e7d32';

        // 更新状态指示器
        statusIcon.classList.remove('active');
        statusText.textContent = '已暂停';
        statusIcon.style.color = '#ff9800';

        showToast('轨迹记录已暂停');
    }

    // 结束记录
    btnEnd.addEventListener('click', function() {
        if (trackPoints.length === 0) {
            showToast('尚未开始记录轨迹');
            return;
        }

        if (isTracking) {
            pauseTracking();
        }

        // 显示轨迹详情
        showTrackDetail();
    });

    // 显示轨迹详情
    function showTrackDetail() {
        // 锁定body，防止滚动和缩放
        document.body.classList.add('track-detail-open');

        // 更新详情数据
        document.getElementById('detail-distance').textContent = `${trackData.distance.toFixed(2)} km`;
        document.getElementById('detail-duration').textContent = formatDuration(trackData.duration);
        document.getElementById('detail-pace').textContent = trackData.distance > 0
            ? `${Math.floor(trackData.duration / 60 / trackData.distance)}:${Math.floor((trackData.duration / trackData.distance) % 60).toString().padStart(2, '0')} /km`
            : '--:-- /km';
        document.getElementById('detail-max-altitude').textContent = `${trackData.maxAltitude} m`;
        document.getElementById('detail-elevation-gain').textContent = `${trackData.elevationGain} m`;

        // 初始化详情地图
        let detailMap = window.detailMap; // 全局缓存
        if (!detailMap) {
            detailMap = new AMap.Map('detail-map', {
                zoom: 13,
                center: [120.1551, 30.2741],
                mapStyle: 'amap://styles/normal'
            });
            window.detailMap = detailMap;
        }

        // 清除之前的轨迹线
        if (window.detailPolyline) {
            detailMap.remove(window.detailPolyline);
        }

        // 添加轨迹线
        if (trackPoints.length > 0) {
            window.detailPolyline = new AMap.Polyline({
                path: trackPoints,
                strokeColor: '#2e7d32',
                strokeWeight: 4,
                strokeOpacity: 0.8,
                lineJoin: 'round'
            });
            detailMap.add(window.detailPolyline);

            // 适配边界
            detailMap.setFitView([window.detailPolyline]);
        }

        trackDetail.style.display = 'block';
    }

    // 隐藏轨迹详情
    function hideTrackDetail() {
        trackDetail.style.display = 'none';
        document.body.classList.remove('track-detail-open');
    }

    // 关闭详情
    btnCloseDetail.addEventListener('click', function() {
        hideTrackDetail();
    });

    // 放弃轨迹
    btnDiscard.addEventListener('click', function() {
        if (confirm('确定要放弃当前轨迹吗？')) {
            resetTracking();
            hideTrackDetail();
            showToast('轨迹已放弃');
        }
    });

    // 保存轨迹
    btnSaveTrack.addEventListener('click', function() {
        const trackName = document.getElementById('track-name').value || '我的徒步轨迹';

        const newTrack = {
            id: Date.now(),
            name: trackName,
            date: new Date().toISOString().split('T')[0],
            distance: trackData.distance.toFixed(2),
            duration: formatDuration(trackData.duration),
            elevationGain: trackData.elevationGain,
            maxAltitude: trackData.maxAltitude,
            avgPace: trackData.distance > 0
                ? `${Math.floor(trackData.duration / 60 / trackData.distance)}:${Math.floor((trackData.duration / trackData.distance) % 60).toString().padStart(2, '0')}`
                : '--:--',
            imageUrl: `https://via.placeholder.com/300x150/2e7d32/FFFFFF?text=${encodeURIComponent(trackName)}`
        };

        AppState.tracks.unshift(newTrack);
        saveTracks();

        hideTrackDetail();
        resetTracking();

        showToast('轨迹已保存到个人中心');
        setTimeout(() => {
            window.location.href = 'profile.html';
        }, 1500);
    });

    // 重置轨迹记录
    function resetTracking() {
        isTracking = false;
        clearInterval(trackInterval);
        trackStartTime = null;
        trackPoints = [];
        trackData = {
            distance: 0,
            duration: 0,
            altitude: 0,
            prevAltitude: 0,
            elevationGain: 0,
            maxAltitude: 0
        };

        // 重置UI
        document.getElementById('start-pause-icon').className = 'fas fa-play';
        document.getElementById('start-pause-text').textContent = '开始';
        btnStartPause.style.backgroundColor = '#2e7d32';

        statusIcon.classList.remove('active');
        statusText.textContent = '准备中';
        statusIcon.style.color = '#aaa';

        gpsPrompt.style.display = 'flex';
        dataPanel.style.display = 'none';

        updateDataDisplay();

        // 清除地图上的轨迹线
        if (trackPolyline) {
            trackPolyline.setPath([]);
        }

        if (currentMarker) {
            map.remove(currentMarker);
            currentMarker = null;
        }
    }

    // 打卡按钮
    btnCheckin.addEventListener('click', function() {
        if (!isTracking) {
            showToast('请先开始轨迹记录');
            return;
        }

        showToast('打卡功能开发中...');
        // 实际实现中可以打开相机拍照并关联当前位置
    });

    // 地图控制按钮
    btnZoomIn.addEventListener('click', function() {
        map.zoomIn();
    });

    btnZoomOut.addEventListener('click', function() {
        map.zoomOut();
    });

    btnLocate.addEventListener('click', function() {
        if (trackPoints.length > 0) {
            // 使用最后一个轨迹点居中
            map.setCenter(trackPoints[trackPoints.length - 1]);
        } else {
            // 获取当前位置并居中
            AMap.plugin('AMap.Geolocation', function() {
                const geolocation = new AMap.Geolocation({
                    enableHighAccuracy: true,
                    timeout: 10000,
                    showButton: false
                });
                geolocation.getCurrentPosition(function(status, result) {
                    if (status === 'complete') {
                        map.setCenter([result.position.lng, result.position.lat]);
                    } else {
                        showToast('定位失败，请检查GPS设置');
                    }
                });
            });
        }
    });

    btnMapType.addEventListener('click', function() {
        const currentStyle = map.getMapStyle();
        let newStyle = 'amap://styles/normal';
        if (currentStyle.includes('normal')) {
            newStyle = 'amap://styles/dark';
        } else if (currentStyle.includes('dark')) {
            newStyle = 'amap://styles/light';
        } else {
            newStyle = 'amap://styles/normal';
        }
        map.setMapStyle(newStyle);
        showToast('已切换地图样式');
    });

    // 返回按钮
    document.querySelector('.btn-back').addEventListener('click', function() {
        if (isTracking) {
            if (confirm('轨迹记录正在进行中，确定要返回吗？')) {
                window.location.href = 'index.html';
            }
        } else {
            window.location.href = 'index.html';
        }
    });

    // 页面加载完成后初始化地图
    setTimeout(() => {
        initMap();

        // 模拟GPS定位
        setTimeout(() => {
            gpsPrompt.innerHTML = '<i class="fas fa-check-circle"></i><span>GPS已就绪，可以开始记录</span>';
            gpsPrompt.style.backgroundColor = '#e8f5e9';
            gpsPrompt.style.color = '#2e7d32';
        }, 1000);
    }, 500);
}