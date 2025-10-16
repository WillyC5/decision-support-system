let numCrit = 0;
let criteriaDecimalMatrix = [];
let criteriaWeights = [];
let numAlt = 0;
let altMatrices = [];
let altWeightsPerCrit = [];

function parseCellToNumber(text) {
	if (text === null || text === undefined) return null;
	text = String(text).trim();
	if (text === "") return null;

	if (text.includes("/")) {
		const parts = text.split("/");
		const a = parseFloat(parts[0]);
		const b = parseFloat(parts[1] || "1");
		if (isNaN(a) || isNaN(b) || b === 0) return null;
		return a / b;
	}

	const v = parseFloat(text);
	return isNaN(v) ? null : v;
}

function genCriteriaMatrix() {
	numCrit = parseInt(document.getElementById('numCrit').value) || 0;
	if (numCrit <= 0) {
		alert('Isi jumlah kriteria > 0');
		return;
	}

	let html = '<h3>Matriks Perbandingan Kriteria (isi angka atau pecahan seperti 4/1)</h3>';
	html += '<table><thead><tr><th></th>';
	for (let j = 0; j < numCrit; j++) html += `<th>K${j + 1}</th>`;
	html += '</tr></thead><tbody>';

	for (let i = 0; i < numCrit; i++) {
		html += `<tr><th>K${i + 1}</th>`;
		for (let j = 0; j < numCrit; j++) {
			if (i === j) html += `<td><input id="crit_${i}_${j}" value="1/1"></td>`;
			else html += `<td><input id="crit_${i}_${j}" placeholder="e.g. 4/1"></td>`;
		}
		html += '</tr>';
	}

	html += '</tbody></table>';
	html += `<div style="margin-top:8px"><button class="btn" onclick="convertCriteriaMatrix()">Convert ke Desimal & Hitung Bobot Kriteria</button></div>`;

	document.getElementById('step1').innerHTML = html;
	document.getElementById('critResult').innerHTML = '';
}

function buildDecimalMatrix(prefix, n) {
	const M = Array.from({ length: n }, () => Array(n).fill(1));

	for (let i = 0; i < n; i++) {
		for (let j = 0; j < n; j++) {
			if (i === j) {
				M[i][j] = 1;
				continue;
			}

			const el = document.getElementById(`${prefix}_${i}_${j}`);
			const other = document.getElementById(`${prefix}_${j}_${i}`);
			const v = el ? parseCellToNumber(el.value) : null;
			const v2 = other ? parseCellToNumber(other.value) : null;

			if (v !== null) {
				M[i][j] = v;
				M[j][i] = v !== 0 ? 1 / v : 1e9;
			} else if (v2 !== null) {
				M[j][i] = v2;
				M[i][j] = v2 !== 0 ? 1 / v2 : 1e-9;
			} else {
				M[i][j] = 1;
				M[j][i] = 1;
			}
		}
	}
	return M;
}

function matMult(A, B) {
	const n = A.length;
	const m = B[0].length;
	const p = B.length;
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

function computeEigenByMultiply(A) {
	const C = matMult(A, A);
	const rowSums = C.map(row => row.reduce((a, b) => a + b, 0));
	const total = rowSums.reduce((a, b) => a + b, 0);
	if (total === 0) return rowSums.map(_ => 0);
	return rowSums.map(x => x / total);
}

function convertCriteriaMatrix() {
	if (numCrit <= 0) return;

	const A = buildDecimalMatrix('crit', numCrit);
	criteriaDecimalMatrix = A;
	criteriaWeights = computeEigenByMultiply(A);

	let html = '<h3>Matriks Kriteria (Desimal)</h3><table><tr><th></th>';
	for (let j = 0; j < numCrit; j++) html += `<th>K${j + 1}</th>`;
	html += '</tr>';

	for (let i = 0; i < numCrit; i++) {
		html += `<tr><th>K${i + 1}</th>`;
		for (let j = 0; j < numCrit; j++) html += `<td>${A[i][j].toFixed(4)}</td>`;
		html += '</tr>';
	}
	html += '</table>';

	const C = matMult(A, A);
	html += '<h3>Hasil Perkalian (A × A) & Row Sums</h3>';
	html += '<table><tr><th>Baris</th>';
	for (let j = 0; j < numCrit; j++) html += `<th>Col${j + 1}</th>`;
	html += '<th>RowSum</th></tr>';

	const rowSums = C.map(r => r.reduce((a, b) => a + b, 0));
	for (let i = 0; i < numCrit; i++) {
		html += `<tr><td>K${i + 1}</td>`;
		for (let j = 0; j < numCrit; j++) html += `<td>${C[i][j].toFixed(4)}</td>`;
		html += `<td>${rowSums[i].toFixed(4)}</td></tr>`;
	}
	html += '</table>';

	const total = rowSums.reduce((a, b) => a + b, 0);
	html += `<h3>Eigenvector (hasil normalisasi row sums)</h3><table><tr><th>Kriteria</th><th>Value</th></tr>`;
	for (let i = 0; i < numCrit; i++) {
		html += `<tr><td>K${i + 1}</td><td>${criteriaWeights[i].toFixed(6)}</td></tr>`;
	}
	html += `<tr><td><strong>Total</strong></td><td>${total.toFixed(6)}</td></tr>`;
	html += '</table>';

	document.getElementById('critResult').innerHTML = html;
}

function genAllAltMatrices() {
	numAlt = parseInt(document.getElementById('numAlt').value) || 0;
	if (numAlt <= 0) { alert('Isi jumlah alternatif > 0'); return; }
	if (numCrit <= 0) { alert('Buat matriks kriteria dulu'); return; }

	altMatrices = [];
	altWeightsPerCrit = [];

	let html = '<h3>Matriks Pairwise untuk setiap Kriteria (Alternatif)</h3>';
	for (let c = 0; c < numCrit; c++) {
		html += `<div class="card" style="margin-bottom:12px"><h4>K${c + 1}</h4>`;
		html += '<table><thead><tr><th></th>';
		for (let j = 0; j < numAlt; j++) html += `<th>A${j + 1}</th>`;
		html += '</tr></thead><tbody>';

		for (let i = 0; i < numAlt; i++) {
			html += `<tr><th>A${i + 1}</th>`;
			for (let j = 0; j < numAlt; j++) {
				const id = `alt_${c}_${i}_${j}`;
				if (i === j) html += `<td><input id="${id}" value="1/1"></td>`;
				else html += `<td><input id="${id}" placeholder="e.g. 3/1"></td>`;
			}
			html += '</tr>';
		}

		html += `</tbody></table><div style="margin-top:8px"><button class="btn" onclick="convertAltMatrix(${c})">Convert & Hitung (K${c + 1})</button></div></div>`;
	}

	document.getElementById('altMatrices').innerHTML = html;
	document.getElementById('finalArea').innerHTML = '';
}

function convertAltMatrix(c) {
	const M = Array.from({ length: numAlt }, () => Array(numAlt).fill(1));

	for (let i = 0; i < numAlt; i++) {
		for (let j = 0; j < numAlt; j++) {
			if (i === j) { M[i][j] = 1; continue; }

			const el = document.getElementById(`alt_${c}_${i}_${j}`);
			const other = document.getElementById(`alt_${c}_${j}_${i}`);
			const v = el ? parseCellToNumber(el.value) : null;
			const v2 = other ? parseCellToNumber(other.value) : null;

			if (v !== null) {
				M[i][j] = v;
				M[j][i] = v !== 0 ? 1 / v : 1e9;
			} else if (v2 !== null) {
				M[j][i] = v2;
				M[i][j] = v2 !== 0 ? 1 / v2 : 1e-9;
			} else {
				M[i][j] = 1;
				M[j][i] = 1;
			}
		}
	}

	altMatrices[c] = M;
	const eig = computeEigenByMultiply(M);
	altWeightsPerCrit[c] = eig;

	let html = `<h4>Hasil K${c + 1} (Desimal & Perhitungan)</h4>`;
	html += '<div style="overflow:auto"><table><tr><th></th>';
	for (let j = 0; j < numAlt; j++) html += `<th>A${j + 1}</th>`;
	html += '</tr>';

	for (let i = 0; i < numAlt; i++) {
		html += `<tr><th>A${i + 1}</th>`;
		for (let j = 0; j < numAlt; j++) html += `<td>${M[i][j].toFixed(4)}</td>`;
		html += '</tr>';
	}
	html += '</table></div>';

	const C = matMult(M, M);
	const rowSums = C.map(r => r.reduce((a, b) => a + b, 0));

	html += '<h5>Perkalian (M × M) & Row Sums</h5>';
	html += '<table><tr><th>Baris</th>';
	for (let j = 0; j < numAlt; j++) html += `<th>Col${j + 1}</th>`;
	html += '<th>RowSum</th></tr>';

	for (let i = 0; i < numAlt; i++) {
		html += `<tr><td>A${i + 1}</td>`;
		for (let j = 0; j < numAlt; j++) html += `<td>${C[i][j].toFixed(4)}</td>`;
		html += `<td>${rowSums[i].toFixed(4)}</td></tr>`;
	}
	html += '</table>';

	const total = rowSums.reduce((a, b) => a + b, 0);
	html += '<h5>Eigenvector (row sums / total)</h5><table><tr><th>Alternatif</th><th>Value</th></tr>';
	for (let i = 0; i < numAlt; i++) {
		html += `<tr><td>A${i + 1}</td><td>${eig[i].toFixed(6)}</td></tr>`;
	}
	html += `<tr><td><strong>Total</strong></td><td>${total.toFixed(6)}</td></tr></table>`;

	let fa = document.getElementById('finalArea');
	fa.innerHTML = (fa.innerHTML || '') + `<div style="margin-bottom:14px">${html}</div>`;

	if (altWeightsPerCrit.filter(x => x).length === numCrit && criteriaWeights && criteriaWeights.length === numCrit)
		showFinalSynthesisButton();
}

function showFinalSynthesisButton() {
	const fa = document.getElementById('finalArea');
	fa.innerHTML += `<div style="margin-top:12px"><button class="btn" onclick="computeFinalScores()">Hitung Final (Synthesize)</button></div>`;
}

function computeFinalScores() {
	for (let c = 0; c < numCrit; c++) {
		if (!altWeightsPerCrit[c] || altWeightsPerCrit[c].length !== numAlt) {
			alert(`Alternatif untuk K${c + 1} belum dihitung atau panjang tidak cocok`);
			return;
		}
	}

	if (!criteriaWeights || criteriaWeights.length !== numCrit) {
		alert('Bobot kriteria belum dihitung');
		return;
	}

	const finalScores = Array.from({ length: numAlt }, () => 0);
	for (let i = 0; i < numAlt; i++) {
		let s = 0;
		for (let c = 0; c < numCrit; c++) s += altWeightsPerCrit[c][i] * criteriaWeights[c];
		finalScores[i] = s;
	}

	const arr = finalScores.map((v, i) => ({ alt: `A${i + 1}`, value: v }));
	arr.sort((a, b) => b.value - a.value);

	let html = '<h3>Hasil Akhir (Ranking Alternatif)</h3>';
	html += '<table><tr><th>Ranking</th><th>Alternatif</th><th>Nilai</th></tr>';
	arr.forEach((r, idx) => html += `<tr><td>${idx + 1}</td><td>${r.alt}</td><td>${r.value.toFixed(6)}</td></tr>`);
	html += '</table>';

	document.getElementById('finalArea').innerHTML += `<div style="margin-top:12px">${html}</div>`;
}