// 个人中心模块
document.addEventListener('DOMContentLoaded', function() {
    initializeProfilePage();
});

function initializeProfilePage() {
    // 元素引用
    const btnEditProfile = document.getElementById('btn-edit-profile');
    const btnEditAvatar = document.getElementById('btn-edit-avatar');
    const btnClearCache = document.getElementById('btn-clear-cache');
    const btnInstruction = document.getElementById('btn-instruction');
    const btnPrivacy = document.getElementById('btn-privacy');
    const btnAbout = document.getElementById('btn-about');
    const btnLogout = document.getElementById('btn-logout');
    const btnViewAllTracks = document.getElementById('btn-view-all-tracks');
    const btnManageOfflineMaps = document.getElementById('btn-manage-offline-maps');
    const editProfileModal = document.getElementById('edit-profile-modal');
    const closeEditModal = document.getElementById('close-edit-modal');
    const btnCancelEdit = document.getElementById('btn-cancel-edit');
    const btnSaveProfile = document.getElementById('btn-save-profile');
    const editNameInput = document.getElementById('edit-name');
    const avatarOptions = document.querySelectorAll('.avatar-option');
    const tabButtons = document.querySelectorAll('.tab-btn');
    const tracksList = document.getElementById('tracks-list');
    const collectionsList = document.getElementById('collections-list');

    let currentCollectionType = 'all';
    let selectedAvatar = AppState.userProfile.avatar || 'default';
    let uploadedAvatarData = null; // 上传的头像base64数据

    // 新元素引用（头像上传）
    const uploadPreview = document.getElementById('upload-preview');
    const uploadedAvatarPreview = document.getElementById('uploaded-avatar-preview');
    const previewPlaceholder = uploadPreview.querySelector('.preview-placeholder');
    const avatarUploadInput = document.getElementById('avatar-upload');
    const btnSelectAvatar = document.getElementById('btn-select-avatar');
    const btnClearUpload = document.getElementById('btn-clear-upload');

    // 初始化页面数据
    updateProfileDisplay();
    renderTracksList();
    renderCollectionsList();

    // 编辑资料按钮
    btnEditProfile.addEventListener('click', function() {
        editNameInput.value = AppState.userProfile.name;
        selectedAvatar = AppState.userProfile.avatar || 'default';
        uploadedAvatarData = null; // 重置上传数据

        // 更新头像选项
        avatarOptions.forEach(option => {
            option.classList.remove('active');
            if (option.dataset.avatar === selectedAvatar) {
                option.classList.add('active');
            }
        });

        // 初始化上传预览
        resetUploadPreview();

        // 如果当前头像是data URL（自定义头像），显示预览
        if (selectedAvatar && selectedAvatar.startsWith('data:image/')) {
            showUploadedAvatarPreview(selectedAvatar);
            // 取消所有预设头像的选择状态
            avatarOptions.forEach(option => {
                option.classList.remove('active');
            });
            uploadedAvatarData = selectedAvatar;
        }

        console.log('显示编辑资料模态框');
        editProfileModal.style.display = 'flex';
    });

    // 编辑头像按钮
    btnEditAvatar.addEventListener('click', function() {
        btnEditProfile.click();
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

            updateProfileDisplay();
            renderTracksList();
            renderCollectionsList();

            showToast('缓存已清除');
        }
    });

    // 使用说明
    btnInstruction.addEventListener('click', function(e) {
        e.preventDefault();
        showToast('使用说明页面开发中...');
    });

    // 隐私协议
    btnPrivacy.addEventListener('click', function(e) {
        e.preventDefault();
        showToast('隐私协议页面开发中...');
    });

    // 关于我们
    btnAbout.addEventListener('click', function(e) {
        e.preventDefault();
        showToast('关于我们页面开发中...');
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

    // 查看全部轨迹
    btnViewAllTracks.addEventListener('click', function(e) {
        e.preventDefault();
        renderTracksList(true); // 显示全部
    });

    // 管理离线地图
    btnManageOfflineMaps.addEventListener('click', function(e) {
        e.preventDefault();
        showToast('离线地图管理功能开发中...');
    });

    // 关闭编辑模态框
    closeEditModal.addEventListener('click', function(e) {
        e.preventDefault();
        e.stopPropagation();
        console.log('关闭按钮(×)被点击');
        closeEditProfileModal();
    });

    btnCancelEdit.addEventListener('click', function(e) {
        e.preventDefault();
        e.stopPropagation();
        console.log('取消按钮被点击，隐藏模态框');
        closeEditProfileModal();
    });

    // 点击模态框外部关闭
    window.addEventListener('click', function(event) {
        if (event.target === editProfileModal) {
            console.log('点击模态框外部，隐藏模态框');
            closeEditProfileModal();
        }
    });

    // ESC键关闭模态框
    document.addEventListener('keydown', function(event) {
        if (event.key === 'Escape' && editProfileModal.style.display === 'flex') {
            console.log('ESC键被按下，隐藏模态框');
            closeEditProfileModal();
        }
    });

    // 图片压缩函数
    function compressImage(file, maxWidth = 200, maxHeight = 200, quality = 0.8) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = function(event) {
                const img = new Image();
                img.onload = function() {
                    const canvas = document.createElement('canvas');
                    let width = img.width;
                    let height = img.height;

                    // 计算缩放比例
                    if (width > maxWidth || height > maxHeight) {
                        const ratio = Math.min(maxWidth / width, maxHeight / height);
                        width = width * ratio;
                        height = height * ratio;
                    }

                    canvas.width = width;
                    canvas.height = height;

                    const ctx = canvas.getContext('2d');
                    ctx.drawImage(img, 0, 0, width, height);

                    // 转换为base64
                    const compressedData = canvas.toDataURL('image/jpeg', quality);
                    resolve(compressedData);
                };
                img.onerror = reject;
                img.src = event.target.result;
            };
            reader.onerror = reject;
            reader.readAsDataURL(file);
        });
    }

    // 上传预览辅助函数
    function resetUploadPreview() {
        previewPlaceholder.style.display = 'flex';
        uploadedAvatarPreview.style.display = 'none';
        uploadedAvatarPreview.src = '';
        btnClearUpload.style.display = 'none';
        avatarUploadInput.value = ''; // 清除文件选择
    }

    function showUploadedAvatarPreview(imageData) {
        previewPlaceholder.style.display = 'none';
        uploadedAvatarPreview.src = imageData;
        uploadedAvatarPreview.style.display = 'block';
        btnClearUpload.style.display = 'inline-block';
    }

    // 统一关闭模态框函数
    function closeEditProfileModal() {
        console.log('关闭编辑资料模态框');
        editProfileModal.style.display = 'none';
    }

    // 头像上传相关事件
    // 点击预览区域选择图片
    uploadPreview.addEventListener('click', function() {
        avatarUploadInput.click();
    });

    // 点击选择图片按钮
    btnSelectAvatar.addEventListener('click', function(e) {
        e.stopPropagation(); // 防止触发uploadPreview的点击事件
        avatarUploadInput.click();
    });

    // 文件选择变化
    avatarUploadInput.addEventListener('change', async function(e) {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];

            // 检查文件类型
            if (!file.type.startsWith('image/')) {
                showToast('请选择图片文件');
                return;
            }

            // 检查文件大小（限制2MB）
            if (file.size > 2 * 1024 * 1024) {
                showToast('图片大小不能超过2MB');
                return;
            }

            // 显示加载提示
            showToast('正在处理图片...');

            try {
                // 压缩图片（最大200×200像素，质量0.8）
                const compressedImageData = await compressImage(file, 200, 200, 0.8);

                showUploadedAvatarPreview(compressedImageData);
                uploadedAvatarData = compressedImageData;
                // 取消所有预设头像的选择状态
                avatarOptions.forEach(option => {
                    option.classList.remove('active');
                });
                selectedAvatar = compressedImageData; // 设置为上传的图片

                showToast('图片上传成功');
            } catch (error) {
                console.error('图片处理失败:', error);
                showToast('图片处理失败，请重试');
            }
        }
    });

    // 清除上传的图片
    btnClearUpload.addEventListener('click', function(e) {
        e.stopPropagation();
        resetUploadPreview();
        uploadedAvatarData = null;
        // 恢复默认头像选择
        selectedAvatar = 'default';
        avatarOptions.forEach(option => {
            option.classList.remove('active');
            if (option.dataset.avatar === 'default') {
                option.classList.add('active');
            }
        });
    });

    // 头像选项
    avatarOptions.forEach(option => {
        option.addEventListener('click', function() {
            avatarOptions.forEach(opt => opt.classList.remove('active'));
            this.classList.add('active');
            selectedAvatar = this.dataset.avatar;
            // 清除上传的图片
            resetUploadPreview();
            uploadedAvatarData = null;
        });
    });

    // 保存资料
    btnSaveProfile.addEventListener('click', function(e) {
        e.preventDefault();
        e.stopPropagation();
        console.log('保存按钮被点击');

        const newName = editNameInput.value.trim();
        if (!newName) {
            showToast('请输入用户名');
            return;
        }

        AppState.userProfile.name = newName;
        AppState.userProfile.avatar = selectedAvatar;
        saveProfile();

        updateProfileDisplay();
        closeEditProfileModal();
        showToast('资料已更新');
    });

    // 收藏标签切换
    tabButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            tabButtons.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            currentCollectionType = this.dataset.type;
            renderCollectionsList();
        });
    });

    // 返回按钮
    document.querySelector('.btn-back').addEventListener('click', function() {
        window.location.href = 'index.html';
    });

    // 更新资料显示
    function updateProfileDisplay() {
        document.getElementById('user-name').textContent = AppState.userProfile.name;
        document.getElementById('user-avatar').src = getAvatarUrl(AppState.userProfile.avatar);
        document.getElementById('tracks-count').textContent = AppState.tracks.length;
        document.getElementById('collections-count').textContent = AppState.collections.length;
    }

    // 获取头像URL
    function getAvatarUrl(avatarType) {
        // 如果是data URL（自定义上传的头像），直接返回
        if (avatarType && avatarType.startsWith('data:image/')) {
            return avatarType;
        }

        const avatars = {
            default: 'https://via.placeholder.com/80/2e7d32/FFFFFF?text=户外',
            hiker: 'https://via.placeholder.com/80/2196F3/FFFFFF?text=徒步',
            mountain: 'https://via.placeholder.com/80/795548/FFFFFF?text=山峰',
            plant: 'https://via.placeholder.com/80/4CAF50/FFFFFF?text=植物'
        };
        return avatars[avatarType] || avatars.default;
    }

    // 获取默认收藏图片URL
    function getDefaultCollectionImage(type, name) {
        const baseColor = type === 'plant' ? '4CAF50' : '795548';
        const text = encodeURIComponent(name || (type === 'plant' ? '植物' : '山峰'));
        return `https://via.placeholder.com/200x150/${baseColor}/FFFFFF?text=${text}`;
    }

    // 渲染轨迹列表
    function renderTracksList(showAll = false) {
        const tracksToShow = showAll ? AppState.tracks : AppState.tracks.slice(0, 3);

        if (tracksToShow.length === 0) {
            tracksList.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-route"></i>
                    <p>暂无轨迹记录</p>
                    <a href="track.html" class="empty-action">开始记录轨迹</a>
                </div>
            `;
            return;
        }

        let tracksHtml = '';
        tracksToShow.forEach(track => {
            tracksHtml += `
                <div class="track-item" data-track-id="${track.id}">
                    <div class="track-image" style="background-image: url('${track.imageUrl}')"></div>
                    <div class="track-info">
                        <div class="track-name">${track.name}</div>
                        <div class="track-meta">
                            <span><i class="fas fa-calendar"></i> ${track.date}</span>
                            <span><i class="fas fa-route"></i> ${track.distance} km</span>
                            <span><i class="fas fa-clock"></i> ${track.duration}</span>
                        </div>
                    </div>
                    <div class="track-actions">
                        <button class="track-action-btn btn-view-track" title="查看详情">
                            <i class="fas fa-eye"></i>
                        </button>
                        <button class="track-action-btn btn-delete-track" title="删除">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
            `;
        });

        // 如果有更多轨迹，添加"查看更多"按钮
        if (!showAll && AppState.tracks.length > 3) {
            tracksHtml += `
                <div class="view-more">
                    <a href="#" id="btn-show-more-tracks">查看更多轨迹 (${AppState.tracks.length - 3} 条)</a>
                </div>
            `;
        }

        tracksList.innerHTML = tracksHtml;

        // 添加交互事件
        document.querySelectorAll('.track-item').forEach(item => {
            item.addEventListener('click', function(e) {
                if (!e.target.closest('.track-actions')) {
                    const trackId = parseInt(this.dataset.trackId);
                    viewTrackDetail(trackId);
                }
            });
        });

        document.querySelectorAll('.btn-view-track').forEach(btn => {
            btn.addEventListener('click', function(e) {
                e.stopPropagation();
                const trackId = parseInt(this.closest('.track-item').dataset.trackId);
                viewTrackDetail(trackId);
            });
        });

        document.querySelectorAll('.btn-delete-track').forEach(btn => {
            btn.addEventListener('click', function(e) {
                e.stopPropagation();
                const trackId = parseInt(this.closest('.track-item').dataset.trackId);
                deleteTrack(trackId);
            });
        });

        const btnShowMore = document.getElementById('btn-show-more-tracks');
        if (btnShowMore) {
            btnShowMore.addEventListener('click', function(e) {
                e.preventDefault();
                renderTracksList(true);
            });
        }
    }

    // 渲染收藏列表
    function renderCollectionsList() {
        let filteredCollections = AppState.collections;

        if (currentCollectionType !== 'all') {
            filteredCollections = AppState.collections.filter(item => item.type === currentCollectionType);
        }

        if (filteredCollections.length === 0) {
            collectionsList.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-star"></i>
                    <p>暂无收藏内容</p>
                    <a href="identification.html" class="empty-action">开始识别收藏</a>
                </div>
            `;
            return;
        }

        const collectionsToShow = filteredCollections.slice(0, 6); // 最多显示6个
        let collectionsHtml = '';

        collectionsToShow.forEach(item => {
            // 确保有图片URL，如果没有则使用默认图片
            const imageUrl = item.imageUrl || getDefaultCollectionImage(item.type, item.name);

            collectionsHtml += `
                <div class="collection-item" data-collection-id="${item.id}">
                    <div class="collection-image" style="background-image: url('${imageUrl}')">
                        <div class="collection-image-overlay">
                            <span class="collection-type-badge ${item.type}">
                                <i class="fas ${item.type === 'plant' ? 'fa-leaf' : 'fa-mountain'}"></i>
                                ${item.type === 'plant' ? '植物' : '山峰'}
                            </span>
                        </div>
                    </div>
                    <div class="collection-info">
                        <div class="collection-name">${item.name}</div>
                        ${item.type === 'plant' && item.scientificName ?
                            `<div class="collection-scientific-name">${item.scientificName}</div>` : ''}
                        ${item.type === 'mountain' && item.altitude ?
                            `<div class="collection-altitude"><i class="fas fa-mountain"></i> ${item.altitude}</div>` : ''}
                        <div class="collection-date">
                            <i class="far fa-calendar"></i> ${item.date || '未知日期'}
                        </div>
                    </div>
                </div>
            `;
        });

        // 如果收藏较多，添加提示
        if (filteredCollections.length > 6) {
            collectionsHtml += `
                <div class="collection-item info">
                    <div class="collection-info" style="text-align: center; padding: 30px 15px;">
                        <div class="collection-name">还有 ${filteredCollections.length - 6} 个收藏</div>
                        <div class="collection-type">查看更多</div>
                    </div>
                </div>
            `;
        }

        collectionsList.innerHTML = collectionsHtml;

        // 添加交互事件
        document.querySelectorAll('.collection-item').forEach(item => {
            if (!item.classList.contains('info')) {
                item.addEventListener('click', function() {
                    const collectionId = parseInt(this.dataset.collectionId);
                    viewCollectionDetail(collectionId);
                });
            } else {
                item.addEventListener('click', function() {
                    showToast('查看更多收藏功能开发中...');
                });
            }
        });
    }

    // 查看轨迹详情
    function viewTrackDetail(trackId) {
        const track = AppState.tracks.find(t => t.id === trackId);
        if (track) {
            showToast(`查看轨迹: ${track.name}`);
            // 实际应用中可以跳转到轨迹详情页
            // window.location.href = `track-detail.html?id=${trackId}`;
        }
    }

    // 删除轨迹
    function deleteTrack(trackId) {
        if (confirm('确定要删除这条轨迹吗？此操作不可恢复。')) {
            const index = AppState.tracks.findIndex(t => t.id === trackId);
            if (index !== -1) {
                AppState.tracks.splice(index, 1);
                saveTracks();
                renderTracksList();
                updateProfileDisplay();
                showToast('轨迹已删除');
            }
        }
    }

    // 查看收藏详情
    function viewCollectionDetail(collectionId) {
        const collection = AppState.collections.find(c => c.id === collectionId);
        if (collection) {
            showToast(`查看${collection.type === 'plant' ? '植物' : '山峰'}: ${collection.name}`);
            // 实际应用中可以跳转到收藏详情页
            // window.location.href = `collection-detail.html?id=${collectionId}`;
        }
    }
}