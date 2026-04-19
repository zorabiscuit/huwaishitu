// 实景识别模块
document.addEventListener('DOMContentLoaded', function() {
    initializeIdentificationPage();
});

function initializeIdentificationPage() {
    // 元素引用
    const typeButtons = document.querySelectorAll('.type-btn');
    const guideText = document.getElementById('guide-text');
    const viewfinderText = document.getElementById('viewfinder-text');
    const btnCapture = document.getElementById('btn-capture');
    const btnGallery = document.getElementById('btn-gallery');
    const btnFlash = document.getElementById('btn-flash');
    const fileInput = document.getElementById('file-input');
    const cameraView = document.getElementById('camera-view');
    const cameraVideo = document.getElementById('camera-video');
    const previewImage = document.getElementById('preview-image');
    const identificationResult = document.getElementById('identification-result');
    const resultLoading = document.getElementById('result-loading');
    const resultContent = document.getElementById('result-content');

    let currentType = 'plant';
    let isFlashOn = false;
    let currentImage = null;
    let cameraStream = null;
    let isCameraReady = false;

    // 切换识别类型
    typeButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            typeButtons.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            currentType = this.dataset.type;

            // 更新引导文本
            if (currentType === 'plant') {
                guideText.innerHTML = '<i class="fas fa-leaf"></i><span>对准植物拍摄，清晰识别</span>';
                viewfinderText.textContent = '将植物放入框内';
            } else {
                guideText.innerHTML = '<i class="fas fa-mountain"></i><span>对准山体拍摄，结合定位更精准</span>';
                viewfinderText.textContent = '将山峰放入框内';
            }
        });
    });

    // 初始化摄像头
    function initCamera() {
        // 检查浏览器是否支持摄像头
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            console.warn('摄像头API不支持');
            showToast('您的浏览器不支持摄像头功能');
            showCameraNotAvailable();
            return;
        }

        // 请求摄像头权限
        navigator.mediaDevices.getUserMedia({
            video: {
                facingMode: 'environment', // 优先使用后置摄像头
                width: { ideal: 1280 },
                height: { ideal: 720 }
            },
            audio: false
        })
        .then(function(stream) {
            cameraStream = stream;
            cameraVideo.srcObject = stream;
            cameraVideo.style.display = 'block';
            isCameraReady = true;

            // 调整视频尺寸以适应容器
            cameraVideo.onloadedmetadata = function() {
                // 视频已加载，现在可以显示
                console.log('摄像头已就绪，视频尺寸:', cameraVideo.videoWidth, 'x', cameraVideo.videoHeight);
                // 尝试播放视频
                cameraVideo.play().catch(e => {
                    console.warn('视频自动播放失败:', e);
                });
            };

            // 监听视频播放事件
            cameraVideo.addEventListener('playing', function() {
                console.log('摄像头视频正在播放');
                // 确保视频显示
                cameraVideo.style.opacity = '1';
            });

            // 更新提示
            viewfinderText.textContent = '点击拍照按钮拍摄';
        })
        .catch(function(error) {
            console.error('摄像头访问失败:', error);
            isCameraReady = false;
            showCameraNotAvailable();

            if (error.name === 'NotAllowedError') {
                showToast('请允许摄像头权限以使用拍摄功能');
            } else if (error.name === 'NotFoundError') {
                showToast('未找到摄像头设备');
            } else if (error.name === 'NotSupportedError') {
                showToast('当前环境不支持摄像头');
            } else {
                showToast('摄像头初始化失败: ' + error.message);
            }

            // 更新提示
            viewfinderText.textContent = '摄像头不可用，请使用相册功能';
        });
    }

    // 停止摄像头
    function stopCamera() {
        if (cameraStream) {
            cameraStream.getTracks().forEach(track => track.stop());
            cameraStream = null;
        }
        if (cameraVideo) {
            cameraVideo.srcObject = null;
            cameraVideo.style.display = 'none';
        }
        isCameraReady = false;
    }

    // 显示摄像头不可用状态
    function showCameraNotAvailable() {
        // 可以在取景框中显示一个占位图标或消息
        const cameraView = document.getElementById('camera-view');
        if (cameraView) {
            // 添加一个类来显示备用样式
            cameraView.classList.add('camera-unavailable');
        }
        console.log('摄像头不可用，显示备用UI');
    }

    // 页面加载后初始化摄像头
    setTimeout(() => {
        initCamera();
    }, 500);

    // 拍照按钮
    btnCapture.addEventListener('click', function() {
        captureImage();
    });

    // 相册按钮
    btnGallery.addEventListener('click', function() {
        fileInput.click();
    });

    // 文件选择
    fileInput.addEventListener('change', function(e) {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            processImageFile(file);
        }
    });

    // 闪光灯按钮
    btnFlash.addEventListener('click', function() {
        isFlashOn = !isFlashOn;
        if (isFlashOn) {
            btnFlash.innerHTML = '<i class="fas fa-bolt"></i><span>关闭</span>';
            btnFlash.style.color = '#ff9800';
        } else {
            btnFlash.innerHTML = '<i class="fas fa-bolt"></i><span>闪光灯</span>';
            btnFlash.style.color = '';
        }
    });

    // 返回按钮
    document.querySelector('.btn-back').addEventListener('click', function() {
        // 停止摄像头释放资源
        stopCamera();
        window.location.href = 'index.html';
    });

    // 模拟拍照
    function captureImage() {
        if (!isCameraReady) {
            showToast('摄像头未就绪，请检查权限或使用相册功能');
            return;
        }

        // 拍照效果：闪白
        cameraView.style.backgroundColor = '#fff';
        setTimeout(() => {
            cameraView.style.backgroundColor = '#000';

            // 创建canvas从视频捕获图片
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');

            // 设置canvas尺寸与视频一致
            canvas.width = cameraVideo.videoWidth || 640;
            canvas.height = cameraVideo.videoHeight || 480;

            // 绘制当前视频帧到canvas
            try {
                ctx.drawImage(cameraVideo, 0, 0, canvas.width, canvas.height);

                // 转换为data URL（高质量）
                const imageDataUrl = canvas.toDataURL('image/jpeg', 0.9);

                // 显示预览图片
                previewImage.style.backgroundImage = `url("${imageDataUrl}")`;
                previewImage.style.display = 'block';

                // 开始识别
                setTimeout(() => {
                    startIdentification(imageDataUrl);
                }, 500);

            } catch (error) {
                console.error('图片捕获失败:', error);
                showToast('拍照失败，请重试');

                // 回退到模拟图片
                fallbackToMockImage();
            }
        }, 200);
    }

    // 回退到模拟图片（摄像头失败时使用）
    function fallbackToMockImage() {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        canvas.width = 200;
        canvas.height = 200;

        if (currentType === 'plant') {
            // 绿色背景，模拟植物
            ctx.fillStyle = '#4CAF50';
            ctx.fillRect(0, 0, 200, 200);
            ctx.fillStyle = '#2E7D32';
            // 画一个简单的叶子形状
            ctx.beginPath();
            ctx.ellipse(100, 100, 60, 40, 0, 0, Math.PI * 2);
            ctx.fill();
        } else {
            // 棕色背景，模拟山峰
            ctx.fillStyle = '#795548';
            ctx.fillRect(0, 0, 200, 200);
            ctx.fillStyle = '#5D4037';
            // 画一个简单的三角形山峰
            ctx.beginPath();
            ctx.moveTo(100, 50);
            ctx.lineTo(50, 150);
            ctx.lineTo(150, 150);
            ctx.closePath();
            ctx.fill();
        }

        const imageDataUrl = canvas.toDataURL('image/jpeg', 0.9);
        previewImage.style.backgroundImage = `url("${imageDataUrl}")`;
        previewImage.style.display = 'block';

        setTimeout(() => {
            startIdentification(imageDataUrl);
        }, 500);
    }

    // 图片压缩函数
    function compressImage(file) {
        return new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = function(e) {
                const img = new Image();
                img.onload = function() {
                    const canvas = document.createElement('canvas');
                    const ctx = canvas.getContext('2d');

                    // 计算压缩尺寸
                    let width = img.width;
                    let height = img.height;
                    const MAX_DIMENSION = 1024;
                    const MAX_SIZE = 2 * 1024 * 1024; // 2MB

                    // 如果图片尺寸太大，按比例缩小
                    if (width > MAX_DIMENSION || height > MAX_DIMENSION) {
                        if (width > height) {
                            height = (height * MAX_DIMENSION) / width;
                            width = MAX_DIMENSION;
                        } else {
                            width = (width * MAX_DIMENSION) / height;
                            height = MAX_DIMENSION;
                        }
                    }

                    canvas.width = width;
                    canvas.height = height;
                    ctx.drawImage(img, 0, 0, width, height);

                    // 转换为base64，质量0.8
                    const compressedData = canvas.toDataURL('image/jpeg', 0.8);
                    resolve(compressedData);
                };
                img.src = e.target.result;
            };
            reader.readAsDataURL(file);
        });
    }

    // 处理图片文件
    function processImageFile(file) {
        // 检查文件大小，如果太大则压缩
        const MAX_SIZE = 2 * 1024 * 1024; // 2MB
        const MAX_DIMENSION = 1024; // 最大尺寸

        if (file.size > MAX_SIZE || file.type.includes('png') || file.type.includes('gif')) {
            // 图片较大或者是PNG/GIF格式，进行压缩
            compressImage(file).then(compressedData => {
                previewImage.style.backgroundImage = `url("${compressedData}")`;
                previewImage.style.display = 'block';
                startIdentification(compressedData);
            }).catch(error => {
                console.error('图片压缩失败:', error);
                // 压缩失败，使用原始图片
                fallbackToOriginal(file);
            });
        } else {
            // 图片较小，直接使用
            const reader = new FileReader();
            reader.onload = function(e) {
                previewImage.style.backgroundImage = `url("${e.target.result}")`;
                previewImage.style.display = 'block';
                startIdentification(e.target.result);
            };
            reader.readAsDataURL(file);
        }
    }

    // 压缩失败时的回退方案
    function fallbackToOriginal(file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            previewImage.style.backgroundImage = `url("${e.target.result}")`;
            previewImage.style.display = 'block';
            startIdentification(e.target.result);
        };
        reader.readAsDataURL(file);
    }

    // 开始识别
    function startIdentification(imageSrc) {
        // 显示识别结果区域
        identificationResult.style.display = 'block';
        resultLoading.style.display = 'flex';
        resultContent.style.display = 'none';

        // 调用百度AI识别
        baiduIdentification(imageSrc, currentType).then(result => {
            displayIdentificationResult(result, imageSrc);
        }).catch(error => {
            console.error('识别失败:', error);
            showToast('识别失败，使用模拟数据');
            // 失败时回退到模拟识别
            simulateIdentification(null, currentType).then(result => {
                displayIdentificationResult(result, imageSrc);
            });
        });
    }

    // 显示识别结果
    function displayIdentificationResult(result, imageSrc) {
        resultLoading.style.display = 'none';
        resultContent.style.display = 'block';

        // 检查是否已收藏
        const isCollected = AppState.collections.some(item =>
            item.name === result.name && item.type === currentType
        );

        // 构建结果HTML
        resultContent.innerHTML = `
            <div class="result-header">
                <div>
                    <div class="result-title">${result.name}</div>
                    <div class="result-subtitle">${currentType === 'plant' ? result.scientificName : result.altitude}</div>
                </div>
                <div class="result-actions">
                    <button class="result-action-btn ${isCollected ? 'active' : ''}" id="btn-collect">
                        <i class="fas fa-star"></i>
                    </button>
                </div>
            </div>
            <div class="result-image" style="background-image: url('${imageSrc}')"></div>
            <div class="result-details">
                ${currentType === 'plant' ? `
                    <div class="detail-item">
                        <div class="detail-label">科属</div>
                        <div class="detail-value">${result.family}</div>
                    </div>
                    <div class="detail-item">
                        <div class="detail-label">是否有毒</div>
                        <div class="detail-value">${result.isToxic ? '是' : '否'}</div>
                    </div>
                    <div class="detail-item">
                        <div class="detail-label">生长环境</div>
                        <div class="detail-value">${result.habitat}</div>
                    </div>
                ` : `
                    <div class="detail-item">
                        <div class="detail-label">海拔</div>
                        <div class="detail-value">${result.altitude}</div>
                    </div>
                    <div class="detail-item">
                        <div class="detail-label">位置</div>
                        <div class="detail-value">${result.location}</div>
                    </div>
                    <div class="detail-item">
                        <div class="detail-label">难度</div>
                        <div class="detail-value">${result.difficulty}</div>
                    </div>
                `}
            </div>
            <div class="result-description">
                ${result.description}
            </div>
            <div class="result-footer">
                <button class="result-footer-btn secondary" id="btn-back-to-camera">
                    重新识别
                </button>
                <button class="result-footer-btn primary" id="btn-save-result">
                    保存结果
                </button>
            </div>
        `;

        // 添加结果页面的交互
        const btnCollect = document.getElementById('btn-collect');
        const btnBackToCamera = document.getElementById('btn-back-to-camera');
        const btnSaveResult = document.getElementById('btn-save-result');

        // 收藏按钮
        btnCollect.addEventListener('click', function() {
            toggleCollection(result, imageSrc);
            this.classList.toggle('active');
        });

        // 重新识别按钮
        btnBackToCamera.addEventListener('click', function() {
            identificationResult.style.display = 'none';
            previewImage.style.display = 'none';
        });

        // 保存结果按钮
        btnSaveResult.addEventListener('click', function() {
            saveIdentificationResult(result, imageSrc);
            showToast('识别结果已保存到个人中心');
            identificationResult.style.display = 'none';
            previewImage.style.display = 'none';
        });
    }

    // 切换收藏状态
    function toggleCollection(result, imageSrc) {
        const existingIndex = AppState.collections.findIndex(item =>
            item.name === result.name && item.type === currentType
        );

        if (existingIndex >= 0) {
            // 取消收藏
            AppState.collections.splice(existingIndex, 1);
            showToast('已取消收藏');
        } else {
            // 添加收藏
            const collectionItem = {
                id: Date.now(),
                type: currentType,
                name: result.name,
                scientificName: currentType === 'plant' ? result.scientificName : '',
                description: result.description,
                imageUrl: imageSrc,
                date: new Date().toISOString().split('T')[0],
                ...(currentType === 'plant' ? {
                    family: result.family,
                    isToxic: result.isToxic,
                    habitat: result.habitat
                } : {
                    altitude: result.altitude,
                    location: result.location,
                    difficulty: result.difficulty
                })
            };

            AppState.collections.push(collectionItem);
            showToast('已添加到收藏');
        }

        saveCollections();
    }

    // 保存识别结果
    function saveIdentificationResult(result, imageSrc) {
        // 这里可以添加将结果保存到轨迹或其他地方的逻辑
        // 目前仅收藏
        const existingIndex = AppState.collections.findIndex(item =>
            item.name === result.name && item.type === currentType
        );

        if (existingIndex === -1) {
            const collectionItem = {
                id: Date.now(),
                type: currentType,
                name: result.name,
                scientificName: currentType === 'plant' ? result.scientificName : '',
                description: result.description,
                imageUrl: imageSrc,
                date: new Date().toISOString().split('T')[0],
                ...(currentType === 'plant' ? {
                    family: result.family,
                    isToxic: result.isToxic,
                    habitat: result.habitat
                } : {
                    altitude: result.altitude,
                    location: result.location,
                    difficulty: result.difficulty
                })
            };

            AppState.collections.push(collectionItem);
            saveCollections();
        }
    }
}