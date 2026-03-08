const priceChart = new Chart(document.getElementById('priceChart'), {
  type: 'line',
  data: {
    labels: [],
    datasets: [{
      data: [],
      borderWidth: 2,
      tension: 0.2,
      pointRadius: 0
    }]
  },
  options: {
    animation: false,
    plugins: { legend: { display: false } },
    scales: {
      x: { ticks: { display: false }, grid: { display: false } },
      y: { ticks: { color: '#9fb0e0' }, grid: { color: 'rgba(159,176,224,.08)' } }
    }
  }
});

const scoreChart = new Chart(document.getElementById('scoreChart'), {
  type: 'line',
  data: {
    labels: [],
    datasets: [{
      data: [],
      borderWidth: 2,
      tension: 0.2,
      pointRadius: 0
    }]
  },
  options: {
    animation: false,
    plugins: { legend: { display: false } },
    scales: {
      x: { ticks: { display: false }, grid: { display: false } },
      y: {
        min: 0,
        max: 100,
        ticks: { color: '#9fb0e0' },
        grid: { color: 'rgba(159,176,224,.08)' }
      }
    }
  }
});
