const API_URL = 'https://api-v2.pandavideo.com.br/videos';

function showAlert(message, type) {
    const alert = document.getElementById('alert');
    alert.textContent = message;
    alert.className = `alert show alert-${type}`;

    if (type !== 'error') {
        setTimeout(() => {
            alert.classList.remove('show');
        }, 5000);
    }
}

function toggleApiKeyVisibility() {
    const input = document.getElementById('apiKey');
    input.type = input.type === 'password' ? 'text' : 'password';
}

async function fetchVideos() {
    const apiKey = document.getElementById('apiKey').value.trim();

    if (!apiKey) {
        showAlert('❌ Por favor, insira sua API Key', 'error');
        return;
    }

    const loading = document.getElementById('loading');
    const videosList = document.getElementById('videosList');
    const stats = document.getElementById('stats');
    const emptyState = document.getElementById('emptyState');

    loading.style.display = 'block';
    videosList.classList.remove('show');
    stats.classList.remove('show');
    emptyState.style.display = 'none';

    try {
        let allVideos = [];
        let page = 1;
        let hasMore = true;

        while (hasMore) {
            const url = `${API_URL}?page=${page}&limit=100`;

            const response = await fetch(url, {
                method: 'GET',
                headers: {
                    'Accept': 'application/json',
                    'Authorization': apiKey
                }
            });

            if (response.status === 401) {
                throw new Error('API Key inválida ou expirada');
            }

            if (!response.ok) {
                throw new Error(`Erro ${response.status}: ${response.statusText}`);
            }

            const data = await response.json();

            if (!data.videos || !Array.isArray(data.videos)) {
                throw new Error('Resposta inválida da API');
            }

            allVideos = allVideos.concat(data.videos);

            if (data.videos.length < 100) {
                hasMore = false;
            } else {
                page++;
            }
        }

        displayVideos(allVideos);
        showAlert(`✅ ${allVideos.length} vídeo${allVideos.length !== 1 ? 's' : ''} carregado${allVideos.length !== 1 ? 's' : ''} com sucesso!`, 'success');

    } catch (error) {
        console.error('Erro:', error);
        showAlert(`❌ ${error.message}`, 'error');
        emptyState.style.display = 'block';
    } finally {
        loading.style.display = 'none';
    }
}

function displayVideos(videos) {
    const videosList = document.getElementById('videosList');
    const stats = document.getElementById('stats');
    const emptyState = document.getElementById('emptyState');

    if (videos.length === 0) {
        emptyState.style.display = 'block';
        return;
    }

    emptyState.style.display = 'none';

    let totalBytes = 0;
    videos.forEach(video => {
        if (video.storage_size) {
            totalBytes += video.storage_size;
        }
    });

    const totalGB = (totalBytes / (1024 * 1024 * 1024)).toFixed(2);

    const statsText = document.getElementById('statsText');
    const statsBytes = document.getElementById('statsBytes');
    statsText.textContent = `📊 ${videos.length} vídeo${videos.length !== 1 ? 's' : ''} encontrado${videos.length !== 1 ? 's' : ''}`;
    statsBytes.textContent = `💾 ${totalBytes.toLocaleString('pt-BR')} bytes`;
    stats.classList.add('show');

    videosList.innerHTML = videos.map((video, index) => `
        <div class="video-card">
            <div class="video-title">${index + 1}. ${video.title || 'Sem título'}</div>
            <div class="video-storage">
                <div class="storage-item">
                    <span class="storage-label">Storage (bytes):</span>
                    <span class="storage-value">${video.storage_size || '0'}</span>
                </div>
            </div>
        </div>
    `).join('');

    videosList.innerHTML += `
        <div class="total-storage">
            <h3>📦 Armazenamento Total</h3>
            <div class="total-storage-bytes">
                ${totalBytes.toLocaleString('pt-BR')} bytes
            </div>
            <div class="total-storage-gb">
                ${totalGB} GB
            </div>
        </div>
    `;

    videosList.classList.add('show');
}

function formatStatus(status) {
    const statusMap = {
        'ready': '✅ Pronto',
        'processing': '⏳ Processando',
        'failed': '❌ Falho',
        'pending': '⏳ Pendente'
    };
    return statusMap[status] || status || 'N/A';
}

function formatDuration(seconds) {
    if (!seconds) return 'N/A';

    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    const parts = [];
    if (hours > 0) parts.push(`${hours}h`);
    if (minutes > 0) parts.push(`${minutes}m`);
    if (secs > 0 || parts.length === 0) parts.push(`${Math.floor(secs)}s`);

    return parts.join(' ');
}

function formatDate(dateString) {
    if (!dateString) return 'N/A';

    try {
        const date = new Date(dateString);
        return date.toLocaleDateString('pt-BR', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit'
        });
    } catch {
        return dateString;
    }
}

function copyToClipboard(text) {
    navigator.clipboard.writeText(text).then(() => {
        showAlert('✅ URL copiada para a área de transferência!', 'success');
    }).catch(() => {
        showAlert('❌ Erro ao copiar URL', 'error');
    });
}

document.getElementById('apiKey').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        fetchVideos();
    }
});
