// -------------------- AHP Part --------------------
let numCrit = 0;
let criteriaWeights = [];

// Fungsi parsing input fraction (misal "3/2" → 1.5)
function parseCellToNumber(text) {
  if (!text) return null;
  text = String(text).trim();
  
  if (text.includes("/")) {
    let [a, b] = text.split("/");
    a = parseFloat(a);
    b = parseFloat(b);
    if (!isNaN(a) && !isNaN(b) && b !== 0) return a / b;
    return null;
  }

  let v = parseFloat(text);
  return isNaN(v) ? null : v;
}

// Generate tabel matriks perbandingan kriteria
function genCriteriaMatrix() {
  numCrit = parseInt(document.getElementById('numCrit').value);
  if (numCrit <= 0) {
    alert("Jumlah kriteria harus > 0");
    return;
  }

  let html = '<h3>Matriks Perbandingan Kriteria (AHP)</h3>';
  html += '<table><tr><th></th>';
  for (let j = 0; j < numCrit; j++) html += `<th>K${j + 1}</th>`;
  html += '</tr>';

  for (let i = 0; i < numCrit; i++) {
    html += `<tr><th>K${i + 1}</th>`;
    for (let j = 0; j < numCrit; j++) {
      if (i === j) html += `<td><input id="crit_${i}_${j}" value="1/1"></td>`;
      else html += `<td><input id="crit_${i}_${j}" placeholder="e.g. 3/1"></td>`;
    }
    html += '</tr>';
  }

  html += '</table>';
  html += '<button class="btn" style="margin-top:8px" onclick="convertCriteriaMatrix()">Hitung Bobot Kriteria</button>';
  
  document.getElementById('step1').innerHTML = html;
  document.getElementById('critResult').innerHTML = "";
  document.getElementById('altContainer').style.display = "none";
}

// Bangun matriks numerik dari input user
function buildDecimalMatrix(n) {
  const M = Array.from({ length: n }, () => Array(n).fill(1));

  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      if (i === j) {
        M[i][j] = 1;
        continue;
      }

      const el = document.getElementById(`crit_${i}_${j}`);
      const other = document.getElementById(`crit_${j}_${i}`);
      const v = el ? parseCellToNumber(el.value) : null;
      const v2 = other ? parseCellToNumber(other.value) : null;

      if (v !== null) {
        M[i][j] = v;
        M[j][i] = 1 / v;
      } else if (v2 !== null) {
        M[j][i] = v2;
        M[i][j] = 1 / v2;
      } else {
        M[i][j] = 1;
        M[j][i] = 1;
      }
    }
  }

  return M;
}

// Perkalian matriks
function matMult(A, B) {
  const n = A.length, m = B[0].length, p = B.length;
  const C = Array.from({ length: n }, () => Array(m).fill(0));

  for (let i = 0; i < n; i++) {
    for (let j = 0; j < m; j++) {
      let s = 0;
      for (let k = 0; k < p; k++) s += A[i][k] * B[k][j];
      C[i][j] = s;
    }
  }

  return C;
}

// Menghitung eigenvector dengan pendekatan perkalian matriks
function computeEigenByMultiply(A) {
  const C = matMult(A, A);
  const rowSums = C.map(r => r.reduce((a, b) => a + b, 0));
  const total = rowSums.reduce((a, b) => a + b, 0);
  return rowSums.map(x => x / total);
}

// Konversi matriks AHP jadi bobot
function convertCriteriaMatrix() {
  const A = buildDecimalMatrix(numCrit);
  criteriaWeights = computeEigenByMultiply(A);

  let html = '<h3>Bobot Kriteria (Eigenvector AHP)</h3>';
  html += '<table><tr><th>Kriteria</th><th>Bobot</th></tr>';

  for (let i = 0; i < numCrit; i++) {
    html += `<tr><td>K${i + 1}</td><td>${criteriaWeights[i].toFixed(6)}</td></tr>`;
  }

  html += '</table>';
  document.getElementById('critResult').innerHTML = html;

  // tampilkan input alternatif setelah bobot dihitung
  document.getElementById('altContainer').style.display = "block";
}


// -------------------- SAW Part --------------------
let numAlt;
let criteria = [];
let values = [];

// Input nilai alternatif setelah bobot didapat
function step2_inputValues() {
  numAlt = parseInt(document.getElementById('numAlt').value);
  if (numAlt <= 0) {
    alert("Jumlah alternatif harus > 0");
    return;
  }

  criteria = [];
  for (let j = 0; j < numCrit; j++) {
    criteria.push({ type: 'benefit', weight: criteriaWeights[j] });
  }

  let html = '<h3>Masukkan Nilai Alternatif</h3>';
  html += '<table><tr><th>Alternatif</th>';
  for (let j = 0; j < numCrit; j++) html += `<th>K${j + 1}</th>`;
  html += '</tr>';

  for (let i = 0; i < numAlt; i++) {
    html += `<tr><td>A${i + 1}</td>`;
    for (let j = 0; j < numCrit; j++) {
      html += `<td><input type="number" id="val_${i}_${j}" value="1"></td>`;
    }
    html += '</tr>';
  }

  html += '</table>';
  html += '<button class="btn" style="margin-top:8px" onclick="step3_calculate()">Normalisasi & Hitung (SAW)</button>';
  document.getElementById('step2').innerHTML = html;
}

// Normalisasi & perhitungan SAW
function step3_calculate() {
  values = [];
  for (let i = 0; i < numAlt; i++) {
    let row = [];
    for (let j = 0; j < numCrit; j++) {
      row.push(parseFloat(document.getElementById(`val_${i}_${j}`).value));
    }
    values.push(row);
  }

  // cari max tiap kriteria
  let critMax = [];
  for (let j = 0; j < numCrit; j++) {
    let col = values.map(r => r[j]);
    critMax.push(Math.max(...col));
  }

  // normalisasi (semua benefit)
  let norm = [];
  for (let i = 0; i < numAlt; i++) {
    let row = [];
    for (let j = 0; j < numCrit; j++) {
      row.push(values[i][j] / critMax[j]);
    }
    norm.push(row);
  }

  // tampilkan tabel normalisasi
  let htmlNorm = '<h3>Tabel Normalisasi</h3>';
  htmlNorm += '<table><tr><th>Alternatif</th>';
  for (let j = 0; j < numCrit; j++) htmlNorm += `<th>K${j + 1}</th>`;
  htmlNorm += '</tr>';

  for (let i = 0; i < numAlt; i++) {
    htmlNorm += `<tr><td>A${i + 1}</td>`;
    for (let j = 0; j < numCrit; j++) {
      htmlNorm += `<td>${norm[i][j].toFixed(4)}</td>`;
    }
    htmlNorm += '</tr>';
  }
  htmlNorm += '</table>';

  // hitung skor SAW
  let scores = [];
  let htmlScore = '<h3>Perhitungan Skor</h3>';
  htmlScore += '<table><tr><th>Alternatif</th>';
  for (let j = 0; j < numCrit; j++) htmlScore += `<th>K${j + 1} × w</th>`;
  htmlScore += '<th>Total</th></tr>';

  for (let i = 0; i < numAlt; i++) {
    let sum = 0;
    htmlScore += `<tr><td>A${i + 1}</td>`;
    for (let j = 0; j < numCrit; j++) {
      let val = norm[i][j] * criteria[j].weight;
      sum += val;
      htmlScore += `<td>${val.toFixed(4)}</td>`;
    }
    htmlScore += `<td>${sum.toFixed(4)}</td></tr>`;
    scores.push({ alt: `A${i + 1}`, score: sum });
  }
  htmlScore += '</table>';

  // hasil ranking
  scores.sort((a, b) => b.score - a.score);
  let htmlRank = '<h3>Hasil Ranking</h3>';
  htmlRank += '<table><tr><th>Ranking</th><th>Alternatif</th><th>Nilai</th></tr>';
  scores.forEach((s, idx) => {
    htmlRank += `<tr><td>${idx + 1}</td><td>${s.alt}</td><td>${s.score.toFixed(4)}</td></tr>`;
  });
  htmlRank += '</table>';

  document.getElementById('result').innerHTML = htmlNorm + "<br>" + htmlScore + "<br>" + htmlRank;
}