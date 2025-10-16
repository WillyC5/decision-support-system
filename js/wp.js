let numAlt = 0, numCrit = 0;
let criteria = [];
let alternatives = [];

// === STEP 1: Input Kriteria ===
function setAltCrit() {
  numAlt = parseInt(document.getElementById('numAlt').value);
  numCrit = parseInt(document.getElementById('numCrit').value);

  let html = `
    <h3>Masukkan Kriteria</h3>
    <table>
      <tr>
        <th>Kriteria</th>
        <th>Tipe</th>
        <th>Bobot</th>
      </tr>`;

  for (let j = 0; j < numCrit; j++) {
    html += `
      <tr>
        <td>K${j + 1}</td>
        <td>
          <select id="type_${j}">
            <option value="benefit">Benefit</option>
            <option value="cost">Cost</option>
          </select>
        </td>
        <td>
          <input type="number" id="w_${j}" min="1" value="1">
        </td>
      </tr>`;
  }

  html += `
    </table>
    <button onclick="step2_normalizeWeights()">Lanjutkan</button>
  `;

  document.getElementById('step1').innerHTML = html;
}

// === STEP 2: Normalisasi Bobot ===
function step2_normalizeWeights() {
  criteria = [];
  let sum = 0;

  for (let j = 0; j < numCrit; j++) {
    const type = document.getElementById(`type_${j}`).value;
    const val = parseFloat(document.getElementById(`w_${j}`).value);
    const weight = isNaN(val) ? 0 : val;
    criteria.push({ type, weight, wnorm: 0 });
    sum += weight;
  }

  // Normalisasi bobot
  for (let j = 0; j < numCrit; j++) {
    const raw = criteria[j].weight / sum;
    criteria[j].wnorm = (criteria[j].type === 'cost')
      ? -parseFloat(raw.toFixed(2))
      : parseFloat(raw.toFixed(2));
  }

  // Tampilkan hasil bobot ternormalisasi
  let html = `
    <h3>Bobot Ternormalisasi</h3>
    <table>
      <tr>
        <th>Kriteria</th>
        <th>Tipe</th>
        <th>Bobot Asli</th>
        <th>W Normalisasi</th>
      </tr>`;

  for (let j = 0; j < numCrit; j++) {
    html += `
      <tr>
        <td>K${j + 1}</td>
        <td>${criteria[j].type}</td>
        <td>${criteria[j].weight}</td>
        <td>${criteria[j].wnorm.toFixed(2)}</td>
      </tr>`;
  }

  html += `</table>`;

  // Form input nilai alternatif
  html += `
    <h3>Input Nilai Alternatif</h3>
    <table>
      <tr>
        <th>Alternatif</th>`;

  for (let j = 0; j < numCrit; j++) {
    html += `<th>K${j + 1}</th>`;
  }

  html += `</tr>`;

  for (let i = 0; i < numAlt; i++) {
    html += `
      <tr>
        <td>A${i + 1}</td>`;

    for (let j = 0; j < numCrit; j++) {
      html += `
        <td>
          <input type="number" id="a_${i}_${j}" value="1">
        </td>`;
    }

    html += `
      </tr>`;
  }

  html += `
    </table>
    <button onclick="calculate()">Hitung WP</button>
  `;

  document.getElementById('step2').innerHTML = html;
}

// === STEP 3: Perhitungan WP ===
function calculate() {
  alternatives = [];
  let S = [], totalS = 0;

  for (let i = 0; i < numAlt; i++) {
    let product = 1;

    for (let j = 0; j < numCrit; j++) {
      let val = parseFloat(document.getElementById(`a_${i}_${j}`).value);
      if (isNaN(val)) val = 1;

      const exp = (criteria[j].type === 'cost')
        ? -criteria[j].wnorm
        : criteria[j].wnorm;

      product *= Math.pow(val, exp);
    }

    S.push(product);
    totalS += product;
  }

  // Hitung nilai preferensi
  let results = [];
  for (let i = 0; i < numAlt; i++) {
    const v = S[i] / totalS;
    results.push({ alt: `A${i + 1}`, value: v });
  }

  // Urutkan hasil
  results.sort((a, b) => b.value - a.value);

  // Tampilkan hasil ranking
  let html = `
    <h3>Hasil Ranking</h3>
    <table>
      <tr>
        <th>Peringkat</th>
        <th>Alternatif</th>
        <th>Nilai</th>
      </tr>`;

  for (let r = 0; r < results.length; r++) {
    html += `
      <tr>
        <td>${r + 1}</td>
        <td>${results[r].alt}</td>
        <td>${results[r].value.toFixed(4)}</td>
      </tr>`;
  }

  html += `</table>`;
  document.getElementById('result').innerHTML = html;
}