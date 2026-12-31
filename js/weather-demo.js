'use strict';

/* Mô phỏng Weather App bằng dữ liệu mẫu (không phải thời tiết thực) */
(() => {
  const cities = {
    'TP. Hồ Chí Minh': { icon: '⛅', temp: 31, desc: 'Có mây' },
    'Hà Nội': { icon: '🌥️', temp: 22, desc: 'Nhiều mây' },
    'Đà Nẵng': { icon: '🌧️', temp: 25, desc: 'Mưa nhẹ' },
    'Đà Lạt': { icon: '🌫️', temp: 18, desc: 'Sương mù' },
    'Cần Thơ': { icon: '☀️', temp: 32, desc: 'Nắng' }
  };
  const input = $('#cityInput');
  const favButton = $('#favButton');
  const favList = $('#favList');
  let current = 'TP. Hồ Chí Minh';
  let favorites = [];
  try {
    const saved = JSON.parse(storage.get('favorites') || '[]');
    favorites = saved.filter((city) => Object.hasOwn(cities, city));
  } catch { favorites = []; }

  const normalize = (text) => text.trim().toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/g, 'd');

  function render() {
    const { icon, temp, desc } = cities[current];
    $('#weatherIcon').textContent = icon;
    $('#weatherTemp').textContent = `${temp}°C`;
    $('#weatherCity').textContent = current;
    $('#weatherDesc').textContent = desc;
    favButton.textContent = favorites.includes(current) ? '★ Bỏ yêu thích' : '☆ Thêm yêu thích';
    favList.replaceChildren(...favorites.map((city) => {
      const item = document.createElement('li');
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = city;
      button.addEventListener('click', () => { current = city; render(); });
      item.append(button);
      return item;
    }));
  }

  $('#cityList').append(...Object.keys(cities).map((city) => new Option(city)));
  $('#weatherForm').addEventListener('submit', (event) => {
    event.preventDefault();
    const query = normalize(input.value);
    const match = query && Object.keys(cities).find((city) => normalize(city).includes(query));
    if (match) { current = match; render(); }
    else $('#weatherDesc').textContent = 'Không có trong dữ liệu mẫu';
  });
  favButton.addEventListener('click', () => {
    favorites = favorites.includes(current) ? favorites.filter((city) => city !== current) : [...favorites, current];
    storage.set('favorites', JSON.stringify(favorites));
    render();
  });
  render();
})();
