import './scss/styles.scss';
import axios from 'axios';

const BASE_URL = 'https://date.nager.at/api/v3';

const form = document.getElementById('search-form');
const dateInput = document.getElementById('date');
const loader = document.getElementById('loader');
const resultsList = document.getElementById('results-list');
const loaderText = loader.querySelector('p');

let availableCountries = [];

function getFlagEmoji(countryCode) {
    const codePoints = countryCode
        .toUpperCase()
        .split('')
        .map(char => 127397 + char.charCodeAt());
    return String.fromCodePoint(...codePoints);
}

async function init() {
    try {
        const response = await axios.get(`${BASE_URL}/AvailableCountries`);
        availableCountries = response.data;
    } catch (error) {
        alert("Nie udało się pobrać listy krajów. Odśwież stronę.");
    }
}

init();
dateInput.valueAsDate = new Date();

form.addEventListener('submit', async (event) => {
    event.preventDefault();

    if (availableCountries.length === 0) {
        alert("Lista krajów jeszcze się nie pobrała.");
        return;
    }

    resultsList.innerHTML = '';
    loader.style.display = 'block';
    
    const selectedDateString = dateInput.value; 
    const selectedYear = selectedDateString.split('-')[0];

    loaderText.textContent = `Skanuję ${availableCountries.length} krajów... 🌍`;

    try {
        const requests = availableCountries.map(country => {
            const url = `${BASE_URL}/PublicHolidays/${selectedYear}/${country.countryCode}`;

            return axios.get(url)
                .then(response => {
                    const holidayToday = response.data.find(h => h.date === selectedDateString);
                    return {
                        country: country,
                        foundHoliday: holidayToday || null,
                        error: false
                    };
                })
                .catch(() => ({ country: country, foundHoliday: null, error: true }));
        });

        const results = await Promise.all(requests);

        loader.style.display = 'none';
        loaderText.textContent = "Dzwonię do ambasad... 📞";

        let countFound = 0;

        results.forEach(result => {
            if (result.foundHoliday) {
                countFound++;
                const item = document.createElement('div');
                item.className = 'list-group-item list-group-item-action d-flex justify-content-between align-items-center mb-2 shadow-sm border-0';
                item.title = "Kliknij, aby wyszukać w Google";
                
                item.addEventListener('click', () => {
                    const query = `${result.foundHoliday.localName} ${result.country.name} święto`;
                    window.open(`https://www.google.pl/search?q=${encodeURIComponent(query)}`, '_blank');
                });

                const flag = getFlagEmoji(result.country.countryCode);

                item.innerHTML = `
                    <div class="d-flex align-items-center">
                        <span class="display-6 me-3">${flag}</span>
                        <div>
                            <h5 class="mb-0 fw-bold">${result.country.name}</h5>
                            <small class="text-muted">${result.foundHoliday.name}</small>
                        </div>
                    </div>
                    <span class="badge bg-success rounded-pill px-3 py-2 fs-6">
                        ${result.foundHoliday.localName}
                    </span>
                `;
                resultsList.appendChild(item);
            }
        });

        if (countFound === 0) {
            resultsList.innerHTML = `
                <div class="alert alert-warning text-center mt-3" role="alert">
                   <h4>Nic się nie dzieje... 😴</h4>
                   <p>W ${availableCountries.length} krajach dzisiaj pracują.</p>
                </div>
            `;
        }

    } catch (error) {
        loader.style.display = 'none';
        alert("Błąd aplikacji.");
    }
});