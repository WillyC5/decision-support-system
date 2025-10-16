let numAlt, numCrit;
let criteria = [];
let values = [];

// --- STEP 1: Input jumlah kriteria & alternatif ---
function setAltCrit() {
  numAlt = parseInt(document.getElementById('numAlt').value);
  numCrit = parseInt(document.getElementById('numCrit').value);

  let html = `
    <h3>Masukkan Kriteria</h3>
    <table>
      <tr>
        <th>Kriteria</th>
        <th>Tipe</th>
        <th>Bobot (desimal)</th>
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
          <input type="number" id="w_${j}" step="0.01" min="0" value="0.1">
        </td>
      </tr>`;
  }

  html += `
    </table>
    <br>
    <button class="btn" onclick="step2_inputValues()">Lanjut Input Nilai Alternatif</button>
  `;

  document.getElementById('step1').innerHTML = html;
}

// --- STEP 2: Input nilai alternatif ---
function step2_inputValues() {
  criteria = [];
  for (let j = 0; j < numCrit; j++) {
    let type = document.getElementById(`type_${j}`).value;
    let weight = parseFloat(document.getElementById(`w_${j}`).value);
    criteria.push({ type, weight });
  }

  let html = `
    <h3>Masukkan Nilai Alternatif</h3>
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
          <input type="number" id="val_${i}_${j}" value="1">
        </td>`;
    }
    html += `
      </tr>`;
  }

  html += `
    </table>
    <br>
    <button class="btn" onclick="step3_calculate()">Normalisasi & Hitung</button>
  `;

  document.getElementById('step2').innerHTML = html;
}

// --- STEP 3: Normalisasi & Perhitungan ---
function step3_calculate() {
  // Ambil matriks nilai
  values = [];
  for (let i = 0; i < numAlt; i++) {
    let row = [];
    for (let j = 0; j < numCrit; j++) {
      row.push(parseFloat(document.getElementById(`val_${i}_${j}`).value));
    }
    values.push(row);
  }

  // Cari max/min tiap kriteria
  let critMaxMin = [];
  for (let j = 0; j < numCrit; j++) {
    let col = values.map(r => r[j]);
    critMaxMin.push(criteria[j].type === 'benefit'
      ? Math.max(...col)
      : Math.min(...col)
    );
  }

  // Normalisasi nilai
  let norm = [];
  for (let i = 0; i < numAlt; i++) {
    let row = [];
    for (let j = 0; j < numCrit; j++) {
      if (criteria[j].type === 'benefit') {
        row.push(values[i][j] / critMaxMin[j]);
      } else {
        row.push(critMaxMin[j] / values[i][j]);
      }
    }
    norm.push(row);
  }

  // --- Tabel Normalisasi ---
  let htmlNorm = `
    <h3>Tabel Normalisasi</h3>
    <table>
      <tr>
        <th>Alternatif</th>`;
  for (let j = 0; j < numCrit; j++) {
    htmlNorm += `<th>K${j + 1}</th>`;
  }
  htmlNorm += `</tr>`;

  for (let i = 0; i < numAlt; i++) {
    htmlNorm += `
      <tr>
        <td>A${i + 1}</td>`;
    for (let j = 0; j < numCrit; j++) {
      htmlNorm += `
        <td>${norm[i][j].toFixed(4)}</td>`;
    }
    htmlNorm += `
      </tr>`;
  }

  htmlNorm += `</table>`;

  // --- Hitung skor total ---
  let scores = [];
  let htmlScore = `
    <h3>Perhitungan Skor</h3>
    <table>
      <tr>
        <th>Alternatif</th>`;
  for (let j = 0; j < numCrit; j++) {
    htmlScore += `<th>K${j + 1} × w</th>`;
  }
  htmlScore += `<th>Total</th></tr>`;

  for (let i = 0; i < numAlt; i++) {
    let sum = 0;
    htmlScore += `
      <tr>
        <td>A${i + 1}</td>`;
    for (let j = 0; j < numCrit; j++) {
      let val = norm[i][j] * criteria[j].weight;
      sum += val;
      htmlScore += `
        <td>${val.toFixed(4)}</td>`;
    }
    htmlScore += `
        <td>${sum.toFixed(4)}</td>
      </tr>`;
    scores.push({ alt: `A${i + 1}`, score: sum });
  }

  htmlScore += `</table>`;

  // --- Ranking ---
  scores.sort((a, b) => b.score - a.score);

  let htmlRank = `
    <h3>Hasil Ranking</h3>
    <table>
      <tr>
        <th>Ranking</th>
        <th>Alternatif</th>
        <th>Nilai</th>
      </tr>`;

  scores.forEach((s, idx) => {
    htmlRank += `
      <tr>
        <td>${idx + 1}</td>
        <td>${s.alt}</td>
        <td>${s.score.toFixed(4)}</td>
      </tr>`;
  });

  htmlRank += `</table>`;

  document.getElementById('result').innerHTML =
    htmlNorm + "<br>" + htmlScore + "<br>" + htmlRank;
}
