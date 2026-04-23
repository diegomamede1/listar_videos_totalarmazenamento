// Configuração da API
const API_KEY = 'panda-289d6e06c16b72e7lf3245f115d65a44d';
const API_URL = 'https://api-v2.pandavideo.com.br/videos';

/**
 * Lista todos os vídeos da conta Panda Video
 * @param {Object} options - Opções de filtro (opcional)
 * @param {number} options.root_folder - 1 para apenas vídeos da pasta raiz
 * @param {number} options.page - Número da página
 * @param {number} options.limit - Limite de vídeos por página
 * @param {string} options.title - Filtrar por título
 * @param {string} options.status - Filtrar por status
 * @param {string} options.folder_id - Filtrar por ID da pasta
 */
async function listAllVideos(options = {}) {
  try {
    // Construir query params
    const params = new URLSearchParams();
    
    if (options.root_folder) params.append('root_folder', options.root_folder);
    if (options.page) params.append('page', options.page);
    if (options.limit) params.append('limit', options.limit);
    if (options.title) params.append('title', options.title);
    if (options.status) params.append('status', options.status);
    if (options.folder_id) params.append('folder_id', options.folder_id);

    const url = params.toString() ? `${API_URL}?${params.toString()}` : API_URL;

    console.log('📹 Consultando vídeos...\n');

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        'X-API-Key': API_KEY
      }
    });

    if (!response.ok) {
      throw new Error(`Erro ${response.status}: ${response.statusText}`);
    }

    const data = await response.json();

    // Exibir resultados
    if (data.videos && Array.isArray(data.videos)) {
      console.log(`✅ Total de vídeos encontrados: ${data.videos.length}\n`);
      
      data.videos.forEach((video, index) => {
        console.log(`${index + 1}. ${video.title || 'Sem título'}`);
        console.log(`   ID: ${video.id}`);
        console.log(`   URL: ${video.url || 'N/A'}`);
        console.log(`   Status: ${video.status || 'N/A'}`);
        console.log(`   Duração: ${video.duration ? formatDuration(video.duration) : 'N/A'}`);
        console.log('');
      });

      // Mostrar informações de paginação se disponíveis
      if (data.pagination) {
        console.log(`\n📄 Paginação:`);
        console.log(`   Página atual: ${data.pagination.page || 1}`);
        console.log(`   Total de páginas: ${data.pagination.pages || 'N/A'}`);
      }
    } else {
      console.log('Resposta da API:', data);
    }

    return data;
  } catch (error) {
    console.error('❌ Erro ao consultar vídeos:');
    console.error(error.message);
    process.exit(1);
  }
}

/**
 * Formata duração em segundos para formato legível
 */
function formatDuration(seconds) {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;

  const parts = [];
  if (hours > 0) parts.push(`${hours}h`);
  if (minutes > 0) parts.push(`${minutes}m`);
  if (secs > 0 || parts.length === 0) parts.push(`${secs}s`);

  return parts.join(' ');
}

// Executar
listAllVideos({ limit: 20 });
