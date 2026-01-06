const API_KEY = '6cf099270b2948e072a80bc358c31bb8';
const API_URL = `https://api.themoviedb.org/3/movie/now_playing?api_key=${API_KEY}&language=ko-KR`;
const TV_POPULAR_URL = `https://api.themoviedb.org/3/tv/popular?api_key=${API_KEY}`;
const TV_SEASON_URL = (seriesId, seasonNumber) => 
    `https://api.themoviedb.org/3/tv/${seriesId}/season/${seasonNumber}?api_key=${API_KEY}&language=ko-KR`;
const IMAGE_BASE_URL = 'https://image.tmdb.org/t/p/w500';

const moviesContainer = document.getElementById('moviesContainer');
const seriesContainer = document.getElementById('seriesContainer');
const dramaContainer = document.getElementById('dramaContainer');
const tabButtons = document.querySelectorAll('.tab-button');
const seasonModal = document.getElementById('seasonModal');
const modalTitle = document.getElementById('modalTitle');
const modalBody = document.getElementById('modalBody');
const modalClose = document.querySelector('.modal-close');

// 영화 데이터 가져오기
async function fetchMovies() {
    try {
        moviesContainer.innerHTML = '<div class="loading">영화를 불러오는 중...</div>';
        
        const response = await fetch(API_URL);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        
        if (data.results && data.results.length > 0) {
            displayMovies(data.results);
        } else {
            moviesContainer.innerHTML = '<div class="error">영화 데이터를 찾을 수 없습니다.</div>';
        }
    } catch (error) {
        console.error('영화 데이터를 가져오는 중 오류 발생:', error);
        moviesContainer.innerHTML = '<div class="error">영화를 불러오는 중 오류가 발생했습니다. 다시 시도해주세요.</div>';
    }
}

// 영화 카드 생성 및 표시
function displayMovies(movies) {
    moviesContainer.innerHTML = '';
    
    movies.forEach(movie => {
        const movieCard = createMovieCard(movie);
        moviesContainer.appendChild(movieCard);
    });
}

// 개별 영화 카드 생성
function createMovieCard(movie) {
    const card = document.createElement('div');
    card.className = 'movie-card';
    
    const posterPath = movie.poster_path 
        ? `${IMAGE_BASE_URL}${movie.poster_path}`
        : 'https://via.placeholder.com/200x300/2a2a2a/ffffff?text=No+Image';
    
    const title = movie.title || '제목 없음';
    const rating = movie.vote_average ? movie.vote_average.toFixed(1) : 'N/A';
    
    // 개봉일자 포맷팅 (YYYY-MM-DD -> YYYY.MM.DD)
    let releaseDate = '개봉일 미정';
    if (movie.release_date) {
        const date = new Date(movie.release_date);
        releaseDate = date.toLocaleDateString('ko-KR', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit'
        }).replace(/\. /g, '.').replace(/\.$/, '');
    }
    
    card.innerHTML = `
        <img src="${posterPath}" alt="${title}" class="movie-poster" loading="lazy">
        <div class="movie-info">
            <h3 class="movie-title">${title}</h3>
            <div class="movie-release-date">${releaseDate}</div>
            <div class="movie-rating">
                <span>⭐</span>
                <span>${rating}</span>
            </div>
        </div>
    `;
    
    // 카드 클릭 시 상세 정보 (선택사항)
    card.addEventListener('click', () => {
        console.log('영화 선택:', title);
        // 여기에 상세 페이지로 이동하는 로직을 추가할 수 있습니다
    });
    
    return card;
}

// 시리즈 데이터 가져오기
async function fetchSeries(type = 'international') {
    try {
        seriesContainer.innerHTML = '<div class="loading">시리즈를 불러오는 중...</div>';
        
        let url;
        if (type === 'korean') {
            // 한국시리즈: 한국어로 된 인기 시리즈
            url = `${TV_POPULAR_URL}&language=ko-KR&region=KR`;
        } else {
            // 해외시리즈: 영어로 된 인기 시리즈
            url = `${TV_POPULAR_URL}&language=en-US`;
        }
        
        const response = await fetch(url);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        
        if (data.results && data.results.length > 0) {
            // 한국시리즈인 경우 한국어로 된 시리즈만 필터링
            let series = data.results;
            if (type === 'korean') {
                series = data.results.filter(show => 
                    show.original_language === 'ko' || 
                    (show.origin_country && show.origin_country.includes('KR'))
                );
            }
            
            if (series.length > 0) {
                displaySeries(series);
            } else {
                seriesContainer.innerHTML = '<div class="error">시리즈 데이터를 찾을 수 없습니다.</div>';
            }
        } else {
            seriesContainer.innerHTML = '<div class="error">시리즈 데이터를 찾을 수 없습니다.</div>';
        }
    } catch (error) {
        console.error('시리즈 데이터를 가져오는 중 오류 발생:', error);
        seriesContainer.innerHTML = '<div class="error">시리즈를 불러오는 중 오류가 발생했습니다. 다시 시도해주세요.</div>';
    }
}

// 시리즈 카드 생성 및 표시
function displaySeries(series) {
    seriesContainer.innerHTML = '';
    
    series.forEach(show => {
        const seriesCard = createSeriesCard(show);
        seriesContainer.appendChild(seriesCard);
    });
}

// 개별 시리즈 카드 생성
function createSeriesCard(show) {
    const card = document.createElement('div');
    card.className = 'movie-card';
    
    const posterPath = show.poster_path 
        ? `${IMAGE_BASE_URL}${show.poster_path}`
        : 'https://via.placeholder.com/200x300/2a2a2a/ffffff?text=No+Image';
    
    const title = show.name || show.title || '제목 없음';
    const rating = show.vote_average ? show.vote_average.toFixed(1) : 'N/A';
    
    // 첫 방영일 포맷팅
    let airDate = '방영일 미정';
    if (show.first_air_date) {
        const date = new Date(show.first_air_date);
        airDate = date.toLocaleDateString('ko-KR', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit'
        }).replace(/\. /g, '.').replace(/\.$/, '');
    }
    
    card.innerHTML = `
        <img src="${posterPath}" alt="${title}" class="movie-poster" loading="lazy">
        <div class="movie-info">
            <h3 class="movie-title">${title}</h3>
            <div class="movie-release-date">${airDate}</div>
            <div class="movie-rating">
                <span>⭐</span>
                <span>${rating}</span>
            </div>
        </div>
    `;
    
    // 카드 클릭 시 상세 정보 (선택사항)
    card.addEventListener('click', () => {
        console.log('시리즈 선택:', title);
    });
    
    return card;
}

// 탭 버튼 이벤트 리스너
tabButtons.forEach(button => {
    button.addEventListener('click', () => {
        // 모든 탭 버튼에서 active 클래스 제거
        tabButtons.forEach(btn => btn.classList.remove('active'));
        // 클릭한 버튼에 active 클래스 추가
        button.classList.add('active');
        
        // 선택된 탭에 따라 시리즈 데이터 가져오기
        const tabType = button.getAttribute('data-tab');
        fetchSeries(tabType);
    });
});

// TV 드라마 데이터 가져오기
async function fetchDramas() {
    try {
        dramaContainer.innerHTML = '<div class="loading">드라마를 불러오는 중...</div>';
        
        const url = `${TV_POPULAR_URL}&language=ko-KR`;
        const response = await fetch(url);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        
        if (data.results && data.results.length > 0) {
            displayDramas(data.results);
        } else {
            dramaContainer.innerHTML = '<div class="error">드라마 데이터를 찾을 수 없습니다.</div>';
        }
    } catch (error) {
        console.error('드라마 데이터를 가져오는 중 오류 발생:', error);
        dramaContainer.innerHTML = '<div class="error">드라마를 불러오는 중 오류가 발생했습니다. 다시 시도해주세요.</div>';
    }
}

// 드라마 카드 생성 및 표시
function displayDramas(dramas) {
    dramaContainer.innerHTML = '';
    
    dramas.forEach(drama => {
        const dramaCard = createDramaCard(drama);
        dramaContainer.appendChild(dramaCard);
    });
}

// 개별 드라마 카드 생성
function createDramaCard(drama) {
    const card = document.createElement('div');
    card.className = 'movie-card';
    
    const posterPath = drama.poster_path 
        ? `${IMAGE_BASE_URL}${drama.poster_path}`
        : 'https://via.placeholder.com/200x300/2a2a2a/ffffff?text=No+Image';
    
    const title = drama.name || drama.title || '제목 없음';
    const rating = drama.vote_average ? drama.vote_average.toFixed(1) : 'N/A';
    const seriesId = drama.id;
    const numberOfSeasons = drama.number_of_seasons || 0;
    
    // 첫 방영일 포맷팅
    let airDate = '방영일 미정';
    if (drama.first_air_date) {
        const date = new Date(drama.first_air_date);
        airDate = date.toLocaleDateString('ko-KR', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit'
        }).replace(/\. /g, '.').replace(/\.$/, '');
    }
    
    card.innerHTML = `
        <img src="${posterPath}" alt="${title}" class="movie-poster" loading="lazy">
        <div class="movie-info">
            <h3 class="movie-title">${title}</h3>
            <div class="movie-release-date">${airDate}</div>
            <div class="drama-seasons">시즌 ${numberOfSeasons}개</div>
            <div class="movie-rating">
                <span>⭐</span>
                <span>${rating}</span>
            </div>
        </div>
    `;
    
    // 카드 클릭 시 시즌 정보 표시
    card.addEventListener('click', () => {
        if (seriesId && numberOfSeasons > 0) {
            showSeasonModal(title, seriesId, numberOfSeasons);
        }
    });
    
    return card;
}

// 시즌 정보 모달 표시
async function showSeasonModal(title, seriesId, numberOfSeasons) {
    seasonModal.style.display = 'block';
    modalTitle.textContent = `${title} - 시즌 정보`;
    modalBody.innerHTML = '<div class="loading">시즌 정보를 불러오는 중...</div>';
    
    try {
        // 첫 번째 시즌 정보 가져오기 (예시)
        const seasonNumber = 1;
        const response = await fetch(TV_SEASON_URL(seriesId, seasonNumber));
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const seasonData = await response.json();
        displaySeasonInfo(seasonData, numberOfSeasons, seriesId);
    } catch (error) {
        console.error('시즌 정보를 가져오는 중 오류 발생:', error);
        modalBody.innerHTML = '<div class="error">시즌 정보를 불러오는 중 오류가 발생했습니다.</div>';
    }
}

// 시즌 정보 표시
function displaySeasonInfo(seasonData, totalSeasons, seriesId) {
    const seasonName = seasonData.name || `시즌 ${seasonData.season_number}`;
    const episodeCount = seasonData.episodes ? seasonData.episodes.length : 0;
    const airDate = seasonData.air_date || '미정';
    const overview = seasonData.overview || '설명 없음';
    
    let episodesList = '';
    if (seasonData.episodes && seasonData.episodes.length > 0) {
        episodesList = '<div class="episodes-list"><h4>에피소드 목록</h4><ul>';
        seasonData.episodes.slice(0, 10).forEach(episode => {
            episodesList += `<li>에피소드 ${episode.episode_number}: ${episode.name || '제목 없음'}</li>`;
        });
        if (seasonData.episodes.length > 10) {
            episodesList += `<li>... 외 ${seasonData.episodes.length - 10}개 에피소드</li>`;
        }
        episodesList += '</ul></div>';
    }
    
    modalBody.innerHTML = `
        <div class="season-info">
            <div class="season-header">
                <h3>${seasonName}</h3>
                <p class="season-meta">총 ${totalSeasons}개 시즌 | ${episodeCount}개 에피소드 | 방영일: ${airDate}</p>
            </div>
            <div class="season-overview">
                <p>${overview}</p>
            </div>
            ${episodesList}
            <div class="season-selector">
                <p>다른 시즌 보기:</p>
                <div class="season-buttons">
                    ${Array.from({ length: totalSeasons }, (_, i) => i + 1)
                        .map(num => `<button class="season-btn" data-season="${num}" data-series="${seriesId}">시즌 ${num}</button>`)
                        .join('')}
                </div>
            </div>
        </div>
    `;
    
    // 시즌 버튼 이벤트 리스너
    document.querySelectorAll('.season-btn').forEach(btn => {
        btn.addEventListener('click', async () => {
            const seasonNum = parseInt(btn.getAttribute('data-season'));
            const seriesId = parseInt(btn.getAttribute('data-series'));
            
            try {
                modalBody.innerHTML = '<div class="loading">시즌 정보를 불러오는 중...</div>';
                const response = await fetch(TV_SEASON_URL(seriesId, seasonNum));
                
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                
                const seasonData = await response.json();
                displaySeasonInfo(seasonData, totalSeasons, seriesId);
            } catch (error) {
                console.error('시즌 정보를 가져오는 중 오류 발생:', error);
                modalBody.innerHTML = '<div class="error">시즌 정보를 불러오는 중 오류가 발생했습니다.</div>';
            }
        });
    });
}

// 모달 닫기
modalClose.addEventListener('click', () => {
    seasonModal.style.display = 'none';
});

// 모달 외부 클릭 시 닫기
window.addEventListener('click', (event) => {
    if (event.target === seasonModal) {
        seasonModal.style.display = 'none';
    }
});

// 페이지 로드 시 영화 데이터 가져오기
document.addEventListener('DOMContentLoaded', () => {
    fetchMovies();
    fetchSeries('international'); // 기본으로 해외시리즈 표시
    fetchDramas(); // TV 드라마 데이터 가져오기
});
