// -------------------- AHP Part --------------------
let numCrit = 0;
let criteriaWeights = [];

/* --- Fungsi bantu konversi input jadi angka desimal --- */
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

/* --- Generate tabel matriks pairwise untuk kriteria --- */
function genCriteriaMatrix() {
	numCrit = parseInt(document.getElementById("numCrit").value);
	if (numCrit <= 0) {
		alert("Jumlah kriteria harus > 0");
		return;
	}

	let html = '<h3>Matriks Perbandingan Kriteria (AHP)</h3><table><tr><th></th>';
	for (let j = 0; j < numCrit; j++) html += `<th>K${j + 1}</th>`;
	html += "</tr>";

	for (let i = 0; i < numCrit; i++) {
		html += `<tr><th>K${i + 1}</th>`;
		for (let j = 0; j < numCrit; j++) {
			if (i === j) html += `<td><input id="crit_${i}_${j}" value="1/1"></td>`;
			else html += `<td><input id="crit_${i}_${j}" placeholder="e.g. 3/1"></td>`;
		}
		html += "</tr>";
	}
	html += "</table>";

	html += `
		<button class="btn" style="margin-top:8px" onclick="convertCriteriaMatrix()">
			Hitung Bobot Kriteria
		</button>
	`;

	document.getElementById("step1").innerHTML = html;
	document.getElementById("critResult").innerHTML = "";
	document.getElementById("step2").innerHTML = "";
	document.getElementById("result").innerHTML = "";
}

/* --- Bangun matriks desimal dari input --- */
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

/* --- Perkalian matriks umum --- */
function matMult(A, B) {
	const n = A.length,
		m = B[0].length,
		p = B.length;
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

/* --- Hitung eigenvector via perkalian matriks --- */
function computeEigenByMultiply(A) {
	const C = matMult(A, A);
	const rowSums = C.map((r) => r.reduce((a, b) => a + b, 0));
	const total = rowSums.reduce((a, b) => a + b, 0);
	return rowSums.map((x) => x / total);
}

/* --- Konversi ke desimal dan hitung bobot kriteria (eigenvector) --- */
function convertCriteriaMatrix() {
	const A = buildDecimalMatrix(numCrit);
	criteriaWeights = computeEigenByMultiply(A);

	let html = '<h3>Bobot Kriteria (Eigenvector AHP)</h3><table><tr><th>Kriteria</th><th>Bobot</th></tr>';
	for (let i = 0; i < numCrit; i++) {
		html += `<tr><td>K${i + 1}</td><td>${criteriaWeights[i].toFixed(6)}</td></tr>`;
	}
	html += "</table>";

	document.getElementById("critResult").innerHTML = html;

	// Setelah bobot AHP muncul, lanjut ke input alternatif
	showAltInput();
}

// -------------------- WP Part --------------------
let numAlt = 0;
let criteriaTypes = [];

/* --- Munculkan input jumlah alternatif setelah AHP selesai --- */
function showAltInput() {
	let html = `
		<label>Jumlah Alternatif: 
			<input id="numAlt" type="number" min="1" value="3">
		</label>
		<button class="btn" onclick="genAltTable()">Buat Tabel Alternatif</button>
	`;

	document.getElementById("altContainer").style.display = "block";
	document.getElementById("altContainer").innerHTML = html;
	document.getElementById("step2").innerHTML = ""; // reset
}

/* --- Generate tabel nilai alternatif untuk WP --- */
function genAltTable() {
	numAlt = parseInt(document.getElementById("numAlt").value);
	if (isNaN(numAlt) || numAlt <= 0) {
		alert("Isi jumlah alternatif!");
		return;
	}

	let html = "<h3>Masukkan Nilai Alternatif</h3>";

	// Pilih tipe kriteria
	html += `
		<h4>Pilih Tipe Kriteria</h4>
		<table>
			<tr><th>Kriteria</th><th>Tipe</th><th>Bobot (AHP)</th></tr>
	`;

	criteriaTypes = [];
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
				<td>${criteriaWeights[j].toFixed(4)}</td>
			</tr>
		`;
		criteriaTypes.push("benefit");
	}
	html += "</table>";

	// Tabel nilai alternatif
	html += '<h4>Nilai Alternatif</h4><table><tr><th>Alternatif</th>';
	for (let j = 0; j < numCrit; j++) html += `<th>K${j + 1}</th>`;
	html += "</tr>";

	for (let i = 0; i < numAlt; i++) {
		html += `<tr><td>A${i + 1}</td>`;
		for (let j = 0; j < numCrit; j++) {
			html += `<td><input type="number" id="a_${i}_${j}" value="1" step="any"></td>`;
		}
		html += "</tr>";
	}
	html += "</table>";

	html += `
		<button class="btn" style="margin-top:8px" onclick="calculateWP()">
			Hitung WP
		</button>
	`;

	document.getElementById("step2").innerHTML = html;
}

/* --- Hitung Weighted Product --- */
function calculateWP() {
	// Ambil tipe kriteria
	for (let j = 0; j < numCrit; j++) {
		const sel = document.getElementById(`type_${j}`);
		criteriaTypes[j] = sel.value;
	}

	let S = [],
		totalS = 0;

	for (let i = 0; i < numAlt; i++) {
		let prod = 1;
		for (let j = 0; j < numCrit; j++) {
			let val = parseFloat(document.getElementById(`a_${i}_${j}`).value);
			if (isNaN(val) || val <= 0) val = 1e-9;
			let exp = criteriaTypes[j] === "cost" ? -criteriaWeights[j] : criteriaWeights[j];
			prod *= Math.pow(val, exp);
		}
		S.push(prod);
		totalS += prod;
	}

	let results = [];
	for (let i = 0; i < numAlt; i++) {
		let v = S[i] / totalS;
		results.push({ alt: `A${i + 1}`, value: v });
	}

	results.sort((a, b) => b.value - a.value);

	let html = '<h3>Hasil Ranking WP</h3><table><tr><th>Peringkat</th><th>Alternatif</th><th>Nilai</th></tr>';
	results.forEach((r, idx) => {
		html += `<tr><td>${idx + 1}</td><td>${r.alt}</td><td>${r.value.toFixed(4)}</td></tr>`;
	});
	html += "</table>";

	document.getElementById("result").innerHTML = html;
}
