document.addEventListener('DOMContentLoaded', () => {
    
    // Configuração da API
    const apiKey = 'c29506b902bfa0e1e319869c63b5c830'; 
    
    // Elementos do DOM - corrigindo as referências
    const locationInput = document.getElementById('input_local');
    const searchButton = document.getElementById('button-buscar');
    const locationNameEl = document.getElementById('nome_local');
    const weatherIconEl = document.getElementById('icone_clima');
    const temperatureEl = document.getElementById('temperatura');
    const descriptionEl = document.getElementById('descricao');
    const feelsLikeEl = document.getElementById('sensacao');
    const humidityEl = document.getElementById('humidade'); // Corrigido para 'humidade' conforme HTML
    const windSpeedEl = document.getElementById('vento');

    /**
     * Função principal para buscar dados do clima na API.
     * @param {string} location - A cidade para a qual buscar o clima.
     */
    async function getWeatherData(location) {
        // Mostra feedback de carregamento
        showLoadingState();

        const url = `https://api.weatherstack.com/current?access_key=${apiKey}&query=${encodeURIComponent(location )}`;

        try {
            const response = await fetch(url);
            const data = await response.json();

            // Verifica se a API retornou um erro
            if (data.error) {
                throw new Error(data.error.info);
            }

            // Se tudo deu certo, atualiza a tela com os novos dados
            updateWeatherUI(data);
            addWeatherAnimation(data.current.weather_descriptions[0]);

        } catch (error) {
            console.error('Erro ao buscar dados do clima:', error);
            showErrorState(location, error.message);
        }
    }

    /**
     * Mostra o estado de carregamento na interface
     */
    function showLoadingState() {
        locationNameEl.textContent = 'Carregando...';
        temperatureEl.textContent = '';
        descriptionEl.textContent = '';
        if (feelsLikeEl) feelsLikeEl.textContent = '--°C';
        if (humidityEl) humidityEl.textContent = '--%';
        if (windSpeedEl) windSpeedEl.textContent = '-- km/h';
        
        // Adiciona animação de loading
        const card = document.querySelector('.card_clima');
        if (card) {
            card.classList.add('loading');
            setTimeout(() => {
                card.classList.remove('loading');
            }, 1000);
        }
    }

    /**
     * Mostra o estado de erro na interface
     */
    function showErrorState(location, errorMessage) {
        locationNameEl.textContent = 'Cidade não encontrada';
        temperatureEl.textContent = '--°C';
        descriptionEl.textContent = 'Tente novamente';
        if (feelsLikeEl) feelsLikeEl.textContent = '--°C';
        if (humidityEl) humidityEl.textContent = '--%';
        if (windSpeedEl) windSpeedEl.textContent = '-- km/h';
        
        // Mostra notificação de erro
        showNotification(`Não foi possível encontrar "${location}". Verifique a ortografia e tente novamente.`, 'error');
    }

    /**
     * Atualiza a interface do usuário com os dados do clima recebidos.
     * @param {object} data - O objeto JSON retornado pela API.
     */
    function updateWeatherUI(data) {
        const { location, current } = data;

        locationNameEl.textContent = `${location.name}, ${location.country}`;
        temperatureEl.textContent = `${current.temperature}°C`;
        descriptionEl.textContent = translateWeatherDescription(current.weather_descriptions[0]);
        weatherIconEl.className = `wi ${getWeatherIconClass(current.weather_descriptions[0])}`;
        
        // Atualiza detalhes adicionais se os elementos existirem
        if (feelsLikeEl) feelsLikeEl.textContent = `${current.feelslike}°C`;
        if (humidityEl) humidityEl.textContent = `${current.humidity}%`;
        if (windSpeedEl) windSpeedEl.textContent = `${current.wind_speed} km/h`;

        // Adiciona animação de sucesso
        const card = document.querySelector('.card_clima');
        if (card) {
            card.classList.add('success-update');
            setTimeout(() => {
                card.classList.remove('success-update');
            }, 600);
        }
    }

    /**
     * Adiciona animações baseadas no clima atual
     */
    function addWeatherAnimation(weatherDescription) {
        const body = document.body;
        
        // Remove classes anteriores
        body.classList.remove('ensolarado', 'nublado', 'chuvoso', 'nevando');
        
        const description = weatherDescription.toLowerCase();
        
        if (description.includes('sunny') || description.includes('clear') || description.includes('ensolarado') || description.includes('limpo')) {
            body.classList.add('ensolarado');
        } else if (description.includes('cloud') || description.includes('nublado') || description.includes('nuvem')) {
            body.classList.add('nublado');
        } else if (description.includes('rain') || description.includes('drizzle') || description.includes('chuva') || description.includes('chuvoso')) {
            body.classList.add('chuvoso');
            createRainEffect();
        } else if (description.includes('snow') || description.includes('neve') || description.includes('nevando')) {
            body.classList.add('nevando');
            createSnowEffect();
        }
    }

    /**
     * Cria efeito de chuva
     */
    function createRainEffect() {
        const rainContainer = document.createElement('div');
        rainContainer.className = 'chuva-container';
        
        for (let i = 0; i < 50; i++) {
            const drop = document.createElement('div');
            drop.className = 'gota-chuva';
            drop.style.left = Math.random() * 100 + '%';
            drop.style.animationDelay = Math.random() * 2 + 's';
            drop.style.animationDuration = (Math.random() * 1 + 0.5) + 's';
            rainContainer.appendChild(drop);
        }
        
        document.body.appendChild(rainContainer);
        
        // Remove o efeito após 10 segundos
        setTimeout(() => {
            if (rainContainer.parentNode) {
                rainContainer.parentNode.removeChild(rainContainer);
            }
        }, 10000);
    }

    /**
     * Cria efeito de neve
     */
    function createSnowEffect() {
        const snowContainer = document.createElement('div');
        snowContainer.className = 'neve-container';
        
        for (let i = 0; i < 30; i++) {
            const flake = document.createElement('div');
            flake.className = 'floco-neve';
            flake.innerHTML = '❄';
            flake.style.left = Math.random() * 100 + '%';
            flake.style.animationDelay = Math.random() * 3 + 's';
            flake.style.fontSize = (Math.random() * 10 + 10) + 'px';
            snowContainer.appendChild(flake);
        }
        
        document.body.appendChild(snowContainer);
        
        // Remove o efeito após 15 segundos
        setTimeout(() => {
            if (snowContainer.parentNode) {
                snowContainer.parentNode.removeChild(snowContainer);
            }
        }, 15000);
    }

    /**
     * Mostra notificação para o usuário
     */
    function showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
        
        document.body.appendChild(notification);
        
        // Mostra a notificação
        setTimeout(() => {
            notification.classList.add('show');
        }, 100);
        
        // Remove a notificação após 4 segundos
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 4000);
    }

    /**
     * Detecta a localização do usuário (se permitido)
     */
    function detectUserLocation() {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const lat = position.coords.latitude;
                    const lon = position.coords.longitude;
                    getWeatherData(`${lat},${lon}`);
                },
                (error) => {
                    console.log('Geolocalização não disponível:', error);
                    getWeatherData('São Paulo'); // Fallback para São Paulo
                }
            );
        } else {
            getWeatherData('São Paulo'); // Fallback para São Paulo
        }
    }

    // Eventos
    if (searchButton) {
        searchButton.addEventListener('click', () => {
            const location = locationInput.value.trim();
            if (location) {
                getWeatherData(location);
                locationInput.value = ''; // Limpa o campo após a busca
            } else {
                showNotification('Por favor, digite o nome de uma cidade.', 'warning');
            }
        });
    }

    // Busca ao pressionar Enter
    if (locationInput) {
        locationInput.addEventListener('keyup', (event) => {
            if (event.key === 'Enter') {
                if (searchButton) searchButton.click();
            }
        });

        // Adiciona efeito de foco no input
        locationInput.addEventListener('focus', () => {
            locationInput.parentElement.classList.add('focused');
        });

        locationInput.addEventListener('blur', () => {
            locationInput.parentElement.classList.remove('focused');
        });
    }

    /**
     * Traduz descrições do clima do inglês para o português.
     * @param {string} description - A descrição do clima em inglês.
     * @returns {string} A descrição do clima em português.
     */
    function translateWeatherDescription(description) {
        const translations = {
            "clear": "Céu Limpo",
            "sunny": "Ensolarado",
            "partly cloudy": "Parcialmente Nublado",
            "cloudy": "Nublado",
            "overcast": "Nublado",
            "mist": "Névoa",
            "patchy rain nearby": "Chuva Irregular Próxima",
            "patchy snow nearby": "Neve Irregular Próxima",
            "patchy sleet nearby": "Chuva Congelada Irregular Próxima",
            "patchy freezing drizzle nearby": "Garoa Congelante Irregular Próxima",
            "thundery outbreaks in nearby": "Trovoada Próxima",
            "blowing snow": "Neve Ventando",
            "blizzard": "Nevasca",
            "fog": "Nevoeiro",
            "freezing drizzle": "Garoa Congelante",
            "freezing rain": "Chuva Congelante",
            "light drizzle": "Garoa Leve",
            "heavy drizzle": "Garoa Forte",
            "light rain": "Chuva Leve",
            "moderate rain": "Chuva Moderada",
            "heavy rain": "Chuva Forte",
            "heavy rain at times": "Chuva Forte em Períodos",
            "light freezing rain": "Chuva Congelante Leve",
            "moderate or heavy freezing rain": "Chuva Congelante Moderada ou Forte",
            "light sleet": "Chuva Congelada Leve",
            "moderate or heavy sleet": "Chuva Congelada Moderada ou Forte",
            "light snow": "Neve Leve",
            "moderate snow": "Neve Moderada",
            "heavy snow": "Neve Forte",
            "ice pellets": "Granizo",
            "light rain shower": "Pancada de Chuva Leve",
            "moderate or heavy rain shower": "Pancada de Chuva Moderada ou Forte",
            "torrential rain shower": "Pancada de Chuva Torrencial",
            "light sleet showers": "Pancadas de Chuva Congelada Leve",
            "moderate or heavy sleet showers": "Pancadas de Chuva Congelada Moderada ou Forte",
            "light snow showers": "Pancadas de Neve Leve",
            "moderate or heavy snow showers": "Pancadas de Neve Moderada ou Forte",
            "light showers of ice pellets": "Pancadas Leves de Granizo",
            "moderate or heavy showers of ice pellets": "Pancadas Moderadas ou Fortes de Granizo",
            "patchy light rain": "Chuva Leve Irregular",
            "patchy moderate rain": "Chuva Moderada Irregular",
            "patchy heavy rain": "Chuva Forte Irregular",
            "patchy light snow": "Neve Leve Irregular",
            "patchy moderate snow": "Neve Moderada Irregular",
            "patchy heavy snow": "Neve Forte Irregular",
            "patchy light sleet": "Chuva Congelada Leve Irregular",
            "patchy moderate sleet": "Chuva Congelada Moderada Irregular",
            "patchy heavy sleet": "Chuva Congelada Forte Irregular",
            "patchy light freezing rain": "Chuva Congelante Leve Irregular",
            "patchy moderate freezing rain": "Chuva Congelante Moderada Irregular",
            "patchy heavy freezing rain": "Chuva Congelante Forte Irregular",
            "thunderstorm": "Trovoada",
            "thunder": "Trovão",
            "partly cloudy ": "Parcialmente Nublado", // A API pode retornar com espaço no final
            "clear ": "Céu Limpo" // A API pode retornar com espaço no final
        };
        const lowerCaseDescription = description.toLowerCase().trim();
        return translations[lowerCaseDescription] || description; // Retorna a tradução ou a descrição original se não encontrar
    }

    /**
     * Mapeia a descrição do clima para a classe de ícone da biblioteca Weather Icons.
     * @param {string} description - A descrição do clima em inglês (original da API).
     * @returns {string} A classe CSS do ícone do Weather Icons.
     */
    function getWeatherIconClass(description) {
        const lowerCaseDescription = description.toLowerCase();
        let iconClass = 'wi-na'; // Ícone padrão para não disponível

        if (lowerCaseDescription.includes('sunny') || lowerCaseDescription.includes('clear')) {
            iconClass = 'wi-day-sunny';
        } else if (lowerCaseDescription.includes('partly cloudy')) {
            iconClass = 'wi-day-cloudy';
        } else if (lowerCaseDescription.includes('cloudy') || lowerCaseDescription.includes('overcast')) {
            iconClass = 'wi-cloudy';
        } else if (lowerCaseDescription.includes('mist') || lowerCaseDescription.includes('fog')) {
            iconClass = 'wi-fog';
        } else if (lowerCaseDescription.includes('rain') || lowerCaseDescription.includes('drizzle')) {
            iconClass = 'wi-rain';
        } else if (lowerCaseDescription.includes('snow') || lowerCaseDescription.includes('sleet')) {
            iconClass = 'wi-snow';
        } else if (lowerCaseDescription.includes('thunder') || lowerCaseDescription.includes('storm')) {
            iconClass = 'wi-thunderstorm';
        } else if (lowerCaseDescription.includes('wind')) {
            iconClass = 'wi-windy';
        } else if (lowerCaseDescription.includes('hail')) {
            iconClass = 'wi-hail';
        } else if (lowerCaseDescription.includes('showers')) {
            iconClass = 'wi-showers';
        } else if (lowerCaseDescription.includes('blizzard')) {
            iconClass = 'wi-snow-wind';
        }

        return iconClass;
    }

    // Inicialização - tenta detectar localização do usuário
    detectUserLocation();
});
